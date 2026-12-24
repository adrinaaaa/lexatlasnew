'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { COUNTRIES, isCountry } from './data';
import { LANGS, translator, type Tr } from './i18n';
import type { Input, Output } from './ai';
import type { AiTask, Country, ItemKind, Lang, LiveDoc, SavedItem, Source } from './types';

export type Failure = 'no_ai' | 'limited' | 'failed';
export class ServiceError extends Error { constructor(public code: Failure) { super(code); } }
export interface Store { list(kind?: ItemKind): Promise<SavedItem[]>; add(kind: ItemKind, title: string, data?: Record<string, unknown>): Promise<SavedItem>; remove(id: string): Promise<void>; clear(): Promise<void> }
export interface Auth { email: string | null; signIn(e: string, p: string): Promise<string | null>; signUp(e: string, p: string): Promise<string | null>; signOut(): Promise<void> }
export interface LiveQuery { q: string; type: 'act' | 'case'; from: string; to: string; lang: Lang }
/** What the host provides. The Next.js app and the online preview each pass their own version. */
export interface Services {
  noAiKey: 'noai' | 'noai_app';
  ask<T extends AiTask>(task: T, input: Input<T>, lang: Lang, signal: AbortSignal): Promise<{ data: Output<T>; sources: Source[] }>;
  live: ((q: LiveQuery) => Promise<LiveDoc[]>) | null;
  readFile(f: File): Promise<string>;
  saveFile(name: string, data: string): Promise<boolean>;
  store: Store; auth: Auth | null;
}
export interface Nav { path: string; href(path: string): string; go(path: string): void; Link: (p: { to: string; className?: string; children: ReactNode; 'aria-current'?: 'page' }) => ReactNode }

const KEY = 'lexatlas.items';
export const browserStore: Store = {
  async list(kind) { const all = read(); return kind ? all.filter((i) => i.kind === kind) : all; },
  async add(kind, title, data = {}) {
    let all = read(); if (kind === 'search') all = all.filter((i) => !(i.kind === 'search' && i.title === title));
    const item: SavedItem = { id: Math.random().toString(36).slice(2) + Date.now().toString(36), kind, title, data, created: new Date().toISOString() };
    write([item, ...all].slice(0, 300)); return item;
  },
  async remove(id) { write(read().filter((i) => i.id !== id)); }, async clear() { write([]); },
};
let memory: SavedItem[] = [];
function read(): SavedItem[] { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return memory; } }
function write(v: SavedItem[]) { memory = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked: kept in memory */ } }

interface App { tr: Tr; lang: Lang; setLang(l: Lang): void; dark: boolean; setDark(d: boolean): void; juris: Country[]; setJuris(c: Country[]): void; svc: Services; nav: Nav; toast(m: string): void; version: number; bump(): void; handoff: { q?: string } }
const Ctx = createContext<App | null>(null);
export const useApp = () => { const c = useContext(Ctx); if (!c) throw new Error('AppProvider missing'); return c; };
const handoff: { q?: string } = {};

export function AppProvider({ svc, nav, children }: { svc: Services; nav: Nav; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en'), [juris, setJurisState] = useState<Country[]>(['fr', 'de']);
  const [dark, setDarkState] = useState(false); const [msg, setMsg] = useState(''), [version, setVersion] = useState(0);
  useEffect(() => {
    let l: string | null = null; try { l = localStorage.getItem('lexatlas.lang'); const j = JSON.parse(localStorage.getItem('lexatlas.juris') ?? 'null'); if (Array.isArray(j) && j.some(isCountry)) setJurisState(COUNTRIES.filter((c) => j.includes(c))); } catch { /* defaults */ }
    try { setDarkState(localStorage.getItem('lexatlas.theme') === 'dark'); } catch { /* light */ }
    const pick = (LANGS as string[]).includes(l ?? '') ? l : (navigator.languages ?? []).map((x) => x.slice(0, 2)).find((x) => (LANGS as string[]).includes(x));
    if (pick) setLangState(pick as Lang);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { if (!msg) return; const h = setTimeout(() => setMsg(''), 2800); return () => clearTimeout(h); }, [msg]);
  const setLang = useCallback((l: Lang) => { setLangState(l); try { localStorage.setItem('lexatlas.lang', l); } catch { /* not saved */ } }, []);
  const setDark = useCallback((d: boolean) => { setDarkState(d); document.documentElement.dataset.lex = d ? 'dark' : 'light'; try { localStorage.setItem('lexatlas.theme', d ? 'dark' : 'light'); } catch { /* not saved */ } }, []);
  const setJuris = useCallback((c: Country[]) => { setJurisState(c); try { localStorage.setItem('lexatlas.juris', JSON.stringify(c)); } catch { /* not saved */ } }, []);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const tr = useMemo(() => translator(lang), [lang]);
  const value = useMemo<App>(() => ({ tr, lang, setLang, dark, setDark, juris, setJuris, svc, nav, toast: setMsg, version, bump, handoff }), [tr, lang, setLang, dark, setDark, juris, setJuris, svc, nav, version, bump]);
  return <Ctx.Provider value={value}>{children}<div className={`toast ${msg ? 'on' : ''}`} role="status">{msg}</div></Ctx.Provider>;
}
/** Saved items of one kind, refreshed whenever something is saved or removed. */
export function useItems(kind: ItemKind) {
  const { svc, version, bump } = useApp(); const [items, set] = useState<SavedItem[] | null>(null);
  useEffect(() => { let on = true; svc.store.list(kind).then((v) => on && set(v), () => on && set([])); return () => { on = false; }; }, [svc, kind, version]);
  return { items, add: async (title: string, data?: Record<string, unknown>) => { await svc.store.add(kind, title, data); bump(); }, remove: async (id: string) => { await svc.store.remove(id); bump(); } };
}
/** Runs one AI task at a time, with cancel and a readable error state. */
export function useAsk<T extends AiTask>(task: T) {
  const { svc, lang, tr } = useApp(); const [state, set] = useState<{ busy: boolean; error?: string; data?: Output<T>; sources: Source[] }>({ busy: false, sources: [] });
  const [ctl, setCtl] = useState<AbortController | null>(null);
  useEffect(() => () => ctl?.abort(), [ctl]);
  const run = async (input: Input<T>) => {
    const c = new AbortController(); setCtl(c); set({ busy: true, sources: [] });
    try { const r = await svc.ask(task, input, lang, c.signal); if (c.signal.aborted) return null; set({ busy: false, ...r }); return r; }
    catch (e) { if (c.signal.aborted) return null; const code = e instanceof ServiceError ? e.code : 'failed'; set({ busy: false, sources: [], error: tr.t(code === 'no_ai' ? svc.noAiKey : code === 'limited' ? 'limited' : 'err') }); return null; }
  };
  return { ...state, run, stop: () => { ctl?.abort(); set({ busy: false, sources: [] }); } };
}
