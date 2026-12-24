'use client';
import { useState } from 'react';
import { useApp } from '@/lib/services'; import { ALL_RULES, AREAS, AREA_KEYS, COUNTRIES, LIBRARY, RULES, SLUGS } from '@/lib/data'; import { entries } from '@/lib/retrieve'; import { isoDay, parseDay } from '@/lib/i18n'; import { dueDate } from '@/lib/deadlines';
import type { Area, Country } from '@/lib/types'; import { Band, Bars, EntryRow, Field, PageHead, Checked, RuleBars, RuleSource } from '@/components/ui'; import { CountryShape } from '@/components/Colonnade';
const RELATED: Record<Area, [string, string][]> = { business: [['compare', 'cmp_h'], ['contract-analysis', 'contract'], ['documents', 'documents']], property: [['compare', 'cmp_h'], ['contract-analysis', 'contract'], ['documents', 'documents']], contracts: [['contract-analysis', 'contract'], ['documents', 'documents'], ['deadlines', 'deadlines']], living: [['checklist', 'checklist'], ['legal-twin', 'twin'], ['compare', 'cmp_h']] };
export function Module({ area }: { area: Area }) {
  const { tr, lang, nav } = useApp(); const { Link } = nav;
  return <><PageHead title={tr.t(area)} text={tr.t(area + '_d')}><div className="related">{RELATED[area].map(([p, k]) => <Link key={p} to={p} className="btn2">{tr.t(k)}</Link>)}</div></PageHead>
    <Calculator area={area} /><Band><h2>{tr.t('eight')}</h2>{AREAS[area].map((k) => <section className="rule" key={k}><div><h3>{tr.t(k)}</h3><p>{tr.t(k + 'x')}</p></div><RuleBars rule={k} /></section>)}<p className="note">{tr.t('disc')}</p></Band>
    <Band tone="grey"><h2>{tr.t('euacts')}</h2>{entries(lang).filter((e) => e.juris === 'eu' && e.area === area).map((e) => <EntryRow key={e.id} e={e} />)}</Band></>;
}
const RATES: Record<Country, (n: number, home: boolean) => [number, number]> = { fr: (n) => [n * 0.0509, n * 0.0631], de: (n) => [n * 0.035, n * 0.065], it: (n, h) => [n * (h ? 0.02 : 0.09), n * (h ? 0.02 : 0.09)], es: (n) => [n * 0.06, n * 0.11], nl: (n, h) => [n * (h ? 0.02 : 0.08), n * (h ? 0.02 : 0.08)], be: (n, h) => [n * (h ? 0.02 : 0.12), n * 0.125], at: (n) => [n * 0.035, n * 0.035], pl: (n, h) => [h ? 0 : n * 0.02, n * 0.02], am: () => [0, 0] };
const CITIZEN: Record<Country, number> = { fr: 5, de: 5, it: 4, es: 10, nl: 5, be: 5, at: 6, pl: 8, am: 3 };
const years = (d: Date, y: number) => { const r = new Date(d); r.setFullYear(r.getFullYear() + y); return r; };
function Calculator({ area }: { area: Area }) {
  const { tr } = useApp(); const [n, setN] = useState('300000'), [home, setHome] = useState(true), [day, setDay] = useState(isoDay(new Date()));
  const amount = Math.min(1e12, Math.max(0, Number(n) || 0)), d = parseDay(day), name = tr.country, m = (x: number) => tr.money(Math.round(x));
  const rows = area === 'business' ? COUNTRIES.map((c) => { const t = c === 'nl' ? Math.min(amount, 2e5) * 0.19 + Math.max(0, amount - 2e5) * 0.258 : (amount * RULES.b5[c].p![0]) / 100; return { name: name(c), range: [0, t] as [number, number], label: m(t) }; })
    : area === 'property' ? COUNTRIES.map((c) => { const [a, b] = RATES[c](amount, home); return { name: name(c), range: (a === b ? [0, b] : [a, b]) as [number, number], label: a === b ? m(b) : `${tr.num(Math.round(a))}–${m(b)}` }; })
    : !d ? [] : area === 'contracts' ? COUNTRIES.map((c) => { const x = dueDate('c2', c, d); return { name: name(c), range: x ? ([0, RULES.c2[c].y![0]] as [number, number]) : null, label: x ? tr.date(x) : tr.t('nofixed') }; })
    : COUNTRIES.map((c) => ({ name: name(c), range: [0, CITIZEN[c]] as [number, number], label: tr.date(years(d, CITIZEN[c])) }));
  const back = d && dueDate('c1', 'fr', d);
  return <Band tone="grey" className="calc"><div><h2>{tr.t('calc_' + area)}</h2>{area === 'business' || area === 'property' ? <Field label={tr.t('in_' + area)}><input type="number" min={0} step={1000} inputMode="numeric" value={n} onChange={(e) => setN(e.target.value)} /></Field> : <Field label={tr.t('in_' + area)}><input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></Field>}
    {area === 'property' && <fieldset className="radios">{[true, false].map((h) => <label className="chk" key={String(h)}><input type="radio" name="home" checked={home === h} onChange={() => setHome(h)} />{tr.t(h ? 'home1' : 'home0')}</label>)}</fieldset>}<p className="note">{tr.t('fn_' + area, { d: back ? tr.date(back) : '' })}</p></div><Bars rows={rows} /></Band>;
}
export function Countries() { const { tr, nav } = useApp(); const { Link } = nav; return <><PageHead title={tr.t('juris_h')} text={tr.t('country_p')} /><Band><div className="juris">{COUNTRIES.map((c) => <Link key={c} to={SLUGS[c]}><CountryShape c={c} /><b>{tr.country(c)}</b></Link>)}<Link to="eu-law" className="eu"><b>{tr.t('eulaw')}</b><span>{tr.t('euacts')}</span></Link></div></Band></>; }
export function CountryPage({ c }: { c: Country }) {
  const { tr, setJuris, nav } = useApp(); const o = COUNTRIES.filter((x) => x !== c), [w, setW] = useState(o[0]);
  return <><Band tone="navy" className="head chead"><div><h1>{tr.country(c)}</h1><p className="lead">{tr.t('country_p')}</p><form className="inlineform" onSubmit={(e) => { e.preventDefault(); setJuris(COUNTRIES.filter((x) => x === c || x === w)); nav.go('compare'); }}><Field label={tr.t('comparewith')}><select value={w} onChange={(e) => setW(e.target.value as Country)}>{o.map((x) => <option key={x} value={x}>{tr.country(x)}</option>)}</select></Field><button className="btn">{tr.t('go')}</button></form></div><CountryShape c={c} /></Band>
    <Band>{AREA_KEYS.map((a) => <section className="cg" key={a}><h2>{tr.t(a)}</h2><div>{AREAS[a].map((k) => { const v = RULES[k][c]; return <div key={k}><h3>{tr.t(k)}</h3><b>{tr.value(v)}</b>{v.n && <p>{tr.t(v.n)}</p>}<RuleSource v={v} /><Checked rule={k} c={c} /></div>; })}</div></section>)}<p className="note">{tr.t('disc')}</p></Band></>;
}
export function EuLaw() { const { tr, lang } = useApp(); const all = entries(lang).filter((e) => e.juris === 'eu'); return <><PageHead title={tr.t('eulaw')} text={tr.t('eulaw_d')} /><Band>{(['act', 'case'] as const).map((t) => <section key={t} className="block"><h2>{tr.t(t === 'act' ? 't_act' : 't_case')}</h2>{all.filter((e) => e.type === t).map((e) => <EntryRow key={e.id} e={e} />)}</section>)}<p className="note">{tr.t('libnote', { n: LIBRARY.length + ALL_RULES.length * COUNTRIES.length })}</p></Band></>; }
