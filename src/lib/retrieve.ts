// Local retrieval over the curated library. Used in the browser, and on the server when no vector database is configured.
import { ALL_RULES, COUNTRIES, LIBRARY, RULES, SOURCES, areaOf } from './data';
import { LANGS, translator } from './i18n';
import type { Area, Country, Lang } from './types';

export interface Entry { id: string; type: 'rule' | 'act' | 'case'; juris: Country | 'eu'; area: Area; date: string; court?: string; title: string; text: string; ref: string; url: string }

export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/ß/g, 'ss');
const cache = new Map<Lang, Entry[]>();
export function entries(lang: Lang): Entry[] {
  const hit = cache.get(lang); if (hit) return hit;
  const tr = translator(lang);
  const rules: Entry[] = ALL_RULES.flatMap((k) => COUNTRIES.map((c) => {
    const v = RULES[k][c], s = SOURCES[v.s];
    return { id: `${k}-${c}`, type: 'rule' as const, juris: c, area: areaOf(k), date: '2026-12-01', title: `${tr.t(k)}: ${tr.value(v)}`, text: [v.n && tr.t(v.n), tr.t(k + 'x')].filter(Boolean).join(' '), ref: s[0] + (v.a ? ', ' + v.a : ''), url: s[1] };
  }));
  const docs: Entry[] = LIBRARY.map((d) => ({ id: d.id, type: d.type, juris: 'eu' as const, area: d.area, date: d.date, court: d.court, title: d.name ? d.name[lang] : d.ref, text: d.text[lang], ref: d.ref, url: d.url }));
  const all = [...docs, ...rules]; cache.set(lang, all); return all;
}
const STOP = new Set('the and for with what can une les des der die das und con per los las het een van que qui dans est son ses who how does are is le la de du un en zu il di el oraz jak czy для при или что как это если когда может ли есть какие какой мне'.split(' '));
export const words = (q: string) => fold(q).split(/[^a-z0-9а-я]+/).filter((w) => w.length > 2 && !STOP.has(w));
const stem = (w: string) => (w.length > 6 ? w.slice(0, w.length - 2) : w.length > 4 ? w.slice(0, w.length - 1) : w);

/** Ranked keyword search with light stemming. Rare words count more than common ones. */
export function searchEntries(list: Entry[], q: string, needAll = true, lang: Lang = 'en'): Entry[] {
  const ws = words(q).map(stem); if (!ws.length) return q.trim() ? list.filter((e) => fold(`${e.title} ${e.ref} ${e.text}`).includes(fold(q.trim()))) : list;
  const hay = list.map((e) => { const c = e.juris === 'eu' ? 'european union eu' : [...new Set(['en', lang])].map((l) => new Intl.DisplayNames([l], { type: 'region' }).of(e.juris.toUpperCase())).join(' '); return [fold(`${e.title} ${e.ref} ${c}`), fold(e.text)]; });
  const idf = ws.map((w) => Math.log(1 + list.length / (1 + hay.filter((h) => h[0].includes(w) || h[1].includes(w)).length)));
  const scored = list.map((e, i) => { let s = 0, n = 0; ws.forEach((w, j) => { const a = hay[i][0].includes(w), b = hay[i][1].includes(w); if (a || b) { n++; s += idf[j] * (a ? 2.2 : 1); } }); return { e, s, n }; }).filter((x) => x.n);
  const full = needAll ? scored.filter((x) => x.n === ws.length) : [];
  return (full.length ? full : scored.filter((x) => x.n >= Math.ceil(ws.length / 2))).sort((a, b) => b.s - a.s).map((x) => x.e);
}
/** Passages handed to the AI. English rules for the chosen countries first, then EU acts and judgments that match the question. */
export function localContext(query: string, countries: Country[], lang: Lang): Entry[] {
  const en = entries('en'), pool = en.filter((e) => e.juris === 'eu' || countries.includes(e.juris as Country));
  const own = LANGS.includes(lang) ? searchEntries(entries(lang), query, false, lang).map((e) => e.id) : [];
  const ranked = [...new Set([...own, ...searchEntries(pool, query, false).map((e) => e.id)])].map((id) => pool.find((e) => e.id === id)).filter((e): e is Entry => !!e).slice(0, 40);
  const rest = pool.filter((e) => !ranked.includes(e)).slice(0, 120);
  return [...ranked, ...rest];
}
export const formatContext = (list: Entry[]) => list.map((e) => `[${e.juris.toUpperCase()}] ${e.title}. ${e.text} (${e.ref}) ${e.url}`).join('\n');
