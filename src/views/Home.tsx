'use client';
import { useApp } from '@/lib/services'; import { ALL_RULES, AREAS, COUNTRIES, LIBRARY, SLUGS, checkedCount } from '@/lib/data'; import { MODULES } from '@/lib/routes';
import { Band, Bars, SearchBar } from '@/components/ui'; import { Colonnade, CountryShape } from '@/components/Colonnade';
export function Home() {
  const { tr, nav, handoff } = useApp(); const { Link } = nav;
  return <><section className="hero"><div className="intro"><h1>{tr.t('title')}</h1><p>{tr.t('lead')}</p><SearchBar big /><div className="exs">{['ex1', 'ex2', 'ex3'].map((k) => <button key={k} onClick={() => { handoff.q = tr.t(k); nav.go('assistant'); }}>{tr.t(k)}</button>)}</div></div></section>
    <Band><div className="orders"><div className="say"><h2>{tr.t('cmp_h')}</h2><p>{tr.t('cmp_d')}</p></div><Colonnade /><div><Link to="compare" className="btn">{tr.t('cmp_h')}</Link></div></div></Band>
    <Band tone="grey"><h2>{tr.t('modules_h')}</h2><div className="feature"><div><h3>{tr.t('nav_research')}</h3><p>{tr.t('research_d')}</p><Link to="research" className="btn">{tr.t('nav_research')}</Link></div><ul className="mini">{LIBRARY.filter((l) => ['32011L0083', '62011CJ0415', '32004L0038', '32019L0771'].includes(l.id)).map((l) => <li key={l.id}><b>{l.name?.[tr.lang] ?? l.ref}</b><span>{l.name ? l.ref : tr.t(l.court!)}</span></li>)}</ul></div>
      <div className="rows">{[['assistant', 'nav_assistant', 'as_d'], ['contract-analysis', 'contract', 'contract_d'], ...MODULES.slice(0, 5), ...MODULES.slice(6)].map(([p, k, d]) => <Link key={p} to={p}><h3>{tr.t(k)}</h3><p>{tr.t(d)}</p></Link>)}</div></Band>
    <Band tone="grey"><h2>{tr.t('juris_h')}</h2><div className="juris">{COUNTRIES.map((c) => <Link key={c} to={SLUGS[c]}><CountryShape c={c} /><b>{tr.country(c)}</b></Link>)}<Link to="eu-law" className="eu"><b>{tr.t('eulaw')}</b><span>{tr.t('euacts')}</span></Link></div></Band>
    <Band><h2>{tr.t('how_h')}</h2><ol className="how">{[1, 2, 3, 4].map((i) => <li key={i}>{tr.t('how' + i)}</li>)}</ol></Band>
    <Band tone="navy" className="cta"><h2>{tr.t('cta_h')}</h2><p>{tr.t('free')}</p><Link to="dashboard" className="btn">{tr.t('cta_b')}</Link></Band></>;
}
export function Modules() { const { tr, nav } = useApp(); const { Link } = nav; return <><Band tone="navy" className="head"><h1>{tr.t('nav_modules')}</h1></Band><Band><div className="rows">{MODULES.map(([p, k, d]) => <Link key={p} to={p}><h3>{tr.t(k)}</h3><p>{tr.t(d)}</p></Link>)}</div><p className="note">{tr.t('areas_h')}: {Object.keys(AREAS).map((a) => tr.t(a)).join(', ')}.</p></Band></>; }
export function About() { const { tr, nav } = useApp(); const { Link } = nav; return <><Band tone="navy" className="head"><h1>{tr.t('about_h')}</h1><p className="lead">{tr.t('about_1')}</p><div className="related"><Link to="method" className="btn">{tr.t('mk_h')}</Link></div></Band><Band className="cols2"><div><h2>{tr.t('m_h')}</h2><ul className="list">{[1, 2, 3].map((i) => <li key={i}>{tr.t('m_' + i)}</li>)}</ul></div><div><h2>{tr.t('lim_h')}</h2><p>{tr.t('disc')}</p><p>{tr.t('libnote', { n: LIBRARY.length + COUNTRIES.length * ALL_RULES.length })}</p></div><div><h2>{tr.t('who_h')}</h2><ul className="list">{[1, 2, 3, 4].map((i) => <li key={i}>{tr.t('who' + i)}</li>)}</ul></div><div><h2>{tr.t('how_h')}</h2><ol className="list">{[1, 2, 3, 4].map((i) => <li key={i}>{tr.t('how' + i)}</li>)}</ol></div></Band></>; }
export function Method() {
  const { tr } = useApp(), t = ALL_RULES.length * COUNTRIES.length, n = checkedCount();
  return <><Band tone="navy" className="head"><h1>{tr.t('mk_h')}</h1><p className="lead">{tr.t('mk_lead')}</p></Band>
    <Band className="cols2"><div><h2>{tr.t('mk_dh')}</h2><p>{tr.t('mk_d1', { t })}</p><p>{tr.t('mk_d2')}</p></div><div><h2>{tr.t('mk_ah')}</h2><p>{tr.t('mk_a1')}</p><p>{tr.t('mk_a2')}</p></div></Band>
    <Band tone="grey" className="cols2"><div><h2>{tr.t('mk_ch')}</h2><p>{tr.t('mk_c1', { n, t, d: tr.t('unchecked') })}</p></div><Bars max={ALL_RULES.length} rows={COUNTRIES.map((c) => ({ name: tr.country(c), range: [0, checkedCount(c)], label: `${checkedCount(c)} / ${ALL_RULES.length}` }))} /></Band>
    <Band><h2>{tr.t('lim_h')}</h2><p>{tr.t('disc')}</p><p>{tr.t('libnote', { n: LIBRARY.length + t })}</p></Band></>;
}
