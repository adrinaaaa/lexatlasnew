'use client';
import { useState, type ReactNode } from 'react';
import { COUNTRIES, RULES, SOURCES, isChecked } from '@/lib/data';
import { range } from '@/lib/i18n';
import { useApp, useItems } from '@/lib/services';
import type { Country, RuleValue, Source } from '@/lib/types';
import type { Entry } from '@/lib/retrieve';

export const Band = ({ tone = '', className = '', children, id }: { tone?: '' | 'navy' | 'grey'; className?: string; children: ReactNode; id?: string }) => <section id={id} className={`band ${tone} ${className}`}>{children}</section>;
export const PageHead = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => <Band tone="navy" className="head"><h1>{title}</h1>{text && <p className="lead">{text}</p>}{children}</Band>;
export function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) { return <label className={`field ${className}`}><span>{label}</span>{children}{error && <em role="alert">{error}</em>}</label>; }
export function CountrySelect({ id, value, onChange }: { id: string; value: Country; onChange(c: Country): void }) { const { tr } = useApp(); return <select id={id} value={value} onChange={(e) => onChange(e.target.value as Country)}>{COUNTRIES.map((c) => <option key={c} value={c}>{tr.country(c)}</option>)}</select>; }
export function CountryPicker({ value, onChange, legend }: { value: Country[]; onChange(c: Country[]): void; legend?: string }) {
  const { tr } = useApp();
  return <fieldset className="picker"><legend>{legend ?? tr.t('incountries')}</legend><div>{COUNTRIES.map((c) => <label key={c}><input type="checkbox" checked={value.includes(c)} onChange={(e) => onChange(COUNTRIES.filter((x) => (x === c ? e.target.checked : value.includes(x))))} /><span>{tr.country(c)}</span></label>)}</div></fieldset>;
}
export const Ext = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
export const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
export function RuleSource({ v }: { v: RuleValue }) { const s = SOURCES[v.s]; return <Ext href={s[1]}>{s[0]}{v.a ? `, ${v.a}` : ''}</Ext>; }
export function Checked({ rule, c }: { rule: string; c: Country }) { const { tr } = useApp(), ok = isChecked(rule, c); return <span className={ok ? 'mark ok' : 'mark'}>{tr.t(ok ? 'checkedon' : 'unchecked')}</span>; }
export function Cite({ norm, url }: { norm: string; url: string }) { const { tr } = useApp(); return <aside className="cite">{norm && <span>{norm}</span>}{url ? <Ext href={url}>{host(url)}</Ext> : <span className="warn">{tr.t('nosource')}</span>}</aside>; }
export function SourceList({ items }: { items: Source[] }) { const { tr } = useApp(); const ok = items.filter((s) => s.url.startsWith('https://')); if (!ok.length) return null; return <details className="srcs"><summary>{tr.t('sources')} ({ok.length})</summary><ul>{ok.slice(0, 20).map((s) => <li key={s.url}><Ext href={s.url}>{s.title || host(s.url)}</Ext></li>)}</ul></details>; }
export function Working({ stop }: { stop(): void }) { const { tr } = useApp(); return <div className="working" role="status"><i /><span>{tr.t('working')}</span><button className="btn2" onClick={stop}>{tr.t('stop')}</button></div>; }
export const Fail = ({ text }: { text: string }) => <p className="fail" role="alert">{text}</p>;
export function AiNote() { const { tr } = useApp(); return <p className="note">{tr.t('ailabel')} {tr.t('gen')}</p>; }
export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;

export function Bars({ rows, max: top }: { max?: number; rows: { name: string; range: [number, number] | null; label: string; note?: ReactNode }[] }) {
  const max = top ?? (Math.max(...rows.map((r) => r.range?.[1] ?? 0)) || 1), plain = rows.every((r) => !r.range);
  return <div className={`bars ${plain ? 'plain' : ''}`}>{rows.map((r) => <div key={r.name}><b>{r.name}</b><div className="track">{!plain && <span className={r.range ? '' : 'none'}>{r.range && <i style={{ left: `${(r.range[0] / max) * 100}%`, width: `${((r.range[1] - r.range[0]) / max) * 100}%` }} />}</span>}<strong>{r.label}</strong></div>{r.note && <small>{r.note}</small>}</div>)}</div>;
}
export function RuleBars({ rule, notes = true }: { rule: string; notes?: boolean }) { const { tr } = useApp(); return <Bars rows={COUNTRIES.map((c) => { const v = RULES[rule][c]; return { name: tr.country(c), range: range(v), label: tr.value(v), note: notes ? <>{v.n ? tr.t(v.n) + ' ' : ''}<RuleSource v={v} /> <Checked rule={rule} c={c} /></> : undefined }; })} />; }

export function SaveButton({ entry }: { entry: { key: string; title: string; data: Record<string, unknown> } }) {
  const { tr } = useApp(), { items, add, remove } = useItems('doc'); const hit = items?.find((i) => i.data.key === entry.key);
  return <button className="btn2" aria-pressed={!!hit} onClick={() => (hit ? remove(hit.id) : add(entry.title, { ...entry.data, key: entry.key }))}>{tr.t(hit ? 'savedb' : 'saveb')}</button>;
}
export function EntryRow({ e }: { e: Entry }) {
  const { tr } = useApp(); const type = e.type === 'rule' ? 't_rule' : e.type === 'act' ? 't_act' : 't_case';
  return <article className="entry"><div className="meta"><span>{tr.country(e.juris)}</span><span>{tr.t(type)}</span>{e.court && <span>{tr.t(e.court)}</span>}{e.type === 'rule' ? <Checked rule={e.id.split('-')[0]} c={e.juris as Country} /> : <span>{tr.date(e.date)}</span>}{e.type === 'act' && <span className="ok">{tr.t('inforce')}. {tr.t('checked')}</span>}</div>
    <div><h3>{e.title}</h3><p>{e.text}</p><p className="refline">{e.ref}</p></div>
    <div className="acts"><Ext href={e.url}>{tr.t('osrc')}</Ext><SaveButton entry={{ key: e.id, title: e.title, data: { url: e.url, ref: e.ref, juris: e.juris } }} /></div></article>;
}
export function SearchBar({ big, initial = '' }: { big?: boolean; initial?: string }) {
  const { tr, nav, handoff } = useApp(); const [q, set] = useState(initial);
  return <form className={`search ${big ? 'big' : ''}`} role="search" onSubmit={(e) => { e.preventDefault(); handoff.q = q.trim(); nav.go('research'); }}><label className="sr" htmlFor={big ? 'q-big' : 'q-bar'}>{tr.t('askany')}</label><input id={big ? 'q-big' : 'q-bar'} type="search" value={q} onChange={(e) => set(e.target.value)} placeholder={tr.t('askany')} maxLength={2000} /><button className="btn">{tr.t('searchb')}</button></form>;
}
