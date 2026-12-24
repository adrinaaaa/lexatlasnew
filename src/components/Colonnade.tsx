'use client';
import { useState } from 'react';
import geo from '@/lib/data/geo.json';
import { COUNTRIES, RULES, SLUGS } from '@/lib/data';
import { range } from '@/lib/i18n';
import { useApp } from '@/lib/services';
import type { Country } from '@/lib/types';

const SHAPES = geo.c as Record<Country, string>, BOX = geo.box as unknown as Record<Country, number[]>;
export const METRICS = ['p3', 'b5', 'l5', 'l2', 'p1'];

/** One figure for every country, drawn as columns. A column opens its country. Countries without a figure get no column. */
export function Colonnade() {
  const { tr, nav } = useApp(); const { Link } = nav; const [metric, setMetric] = useState(METRICS[0]);
  const r = (c: Country) => range(RULES[metric][c]), max = Math.max(...COUNTRIES.map((c) => r(c)?.[1] ?? 0)) || 1;
  return <div className="orders"><div className="tabs" role="group" aria-label={tr.t('show')}>{METRICS.map((k) => <button key={k} aria-pressed={metric === k} onClick={() => setMetric(k)}>{tr.t(k)}</button>)}</div>
    <div className="scrollx"><div><div className="colonnade">{COUNTRIES.map((c) => { const v = r(c); return <Link key={c} to={SLUGS[c]} className="pillar" aria-label={`${tr.country(c)}: ${tr.value(RULES[metric][c])}`}><strong>{tr.value(RULES[metric][c])}</strong>{v && <><i className="cap" /><i className="shaft" style={{ height: 14 + 250 * (v[1] / max) }} /><i className="base" /></>}</Link>; })}</div>
      <div className="names" aria-hidden="true">{COUNTRIES.map((c) => <span key={c}>{tr.country(c)}</span>)}</div></div></div></div>;
}
export const CountryShape = ({ c }: { c: Country }) => { const [x, y, w, bh] = BOX[c], m = Math.max(w, bh) * 1.06; return <svg className="shape" viewBox={`${x + w / 2 - m / 2} ${y + bh / 2 - m / 2} ${m} ${m}`} aria-hidden="true"><path d={SHAPES[c]} /></svg>; };
