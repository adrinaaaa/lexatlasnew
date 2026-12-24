'use client';
import type { ReactNode } from 'react';
import { useApp, useItems } from '@/lib/services'; import { daysLeft } from '@/lib/deadlines'; import { parseDay } from '@/lib/i18n';
import { CountryPicker, Empty, Ext, PageHead, SearchBar, Band } from '@/components/ui'; import { MODULES } from '@/lib/routes'; import type { SavedItem } from '@/lib/types';
const Panel = ({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) => <section className={`panel ${className}`}><h2>{title}</h2>{children}</section>;
export function Dashboard() {
  const { tr, nav, juris, setJuris, handoff } = useApp(); const { Link } = nav;
  const search = useItems('search'), docs = useItems('doc'), answers = useItems('answer'), reports = useItems('report'), dl = useItems('deadline');
  const rows = (k: { items: SavedItem[] | null; remove(id: string): void }, empty: string, open: (i: SavedItem) => ReactNode) => !k.items ? <Empty>…</Empty> : !k.items.length ? <Empty>{tr.t(empty)}</Empty> : <ul className="lines">{k.items.slice(0, 6).map((i) => <li key={i.id}><div>{open(i)}<small>{tr.date(new Date(i.created))}</small></div><button className="x" aria-label={`${tr.t('remove')}: ${i.title}`} title={tr.t('remove')} onClick={() => k.remove(i.id)}>×</button></li>)}</ul>;
  const to = (path: string, q: string) => () => { handoff.q = q; nav.go(path); };
  const next = (dl.items ?? []).map((i) => ({ i, d: parseDay(String(i.data.due)) })).filter((x) => x.d && daysLeft(x.d) >= 0).sort((a, b) => +a.d! - +b.d!).slice(0, 4);
  return <><PageHead title={tr.t('nav_dashboard')}><SearchBar big /></PageHead><Band className="dash">
    <Panel title={tr.t('nav_assistant')} className="as"><p>{tr.t('as_d')}</p><div className="exs">{['ex1', 'ex2', 'ex3'].map((k) => <button key={k} onClick={to('assistant', tr.t(k))}>{tr.t(k)}</button>)}</div></Panel>
    <Panel title={tr.t('myjuris')}><CountryPicker value={juris} onChange={(c) => c.length && setJuris(c)} /></Panel>
    <Panel title={tr.t('answers')}>{rows(answers, 'e_saved', (i) => <button className="lk" onClick={to(String(i.data.path ?? 'assistant'), i.title)}>{i.title}</button>)}</Panel>
    <Panel title={tr.t('savedh')}>{rows(docs, 'e_saved', (i) => <Ext href={String(i.data.url)}>{i.title}</Ext>)}</Panel>
    <Panel title={tr.t('recent')}>{rows(search, 'e_recent', (i) => <button className="lk" onClick={to('research', i.title)}>{i.title}</button>)}</Panel>
    <Panel title={tr.t('reports')}>{rows(reports, 'e_reports', (i) => <details><summary>{i.title}</summary><p>{String(i.data.summary ?? '')}</p><p className="note">{tr.t('risksh')}: {String(i.data.risks ?? 0)}</p></details>)}</Panel>
    <Panel title={tr.t('nexth')}>{next.length ? <ul className="lines">{next.map(({ i, d }) => <li key={i.id}><div><Link to="deadlines">{i.title}</Link><small>{tr.date(d!)}</small></div><strong>{tr.span([daysLeft(d!)], 'day')}</strong></li>)}</ul> : <Empty>{tr.t('dl_none')}</Empty>}</Panel>
    <Panel title={tr.t('quick')}><div className="quick">{[['compare', 'cmp_h'], ['contract-analysis', 'contract'], ...MODULES].map(([p, k]) => <Link key={p} to={p}>{tr.t(k)}</Link>)}</div></Panel></Band></>;
}
