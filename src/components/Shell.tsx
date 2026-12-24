'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { LANGS, LANG_NAMES } from '@/lib/i18n';
import { useApp } from '@/lib/services';
import type { Lang } from '@/lib/types';
import { MODULES, NAV } from '@/lib/routes';

export const Logo = () => <span className="logo"><svg viewBox="0 0 28 28" aria-hidden="true"><path fill="url(#gilt)" d="M3 2h22v4H3zM5.500 6.800h17l-2.500 3h-12zM3 22h22v4H3z" /><path fill="currentColor" d="M8.500 11h2.800v10H8.500zM12.600 11h2.800v10h-2.800zM16.700 11h2.800v10h-2.800z" /></svg>LexAtlas</span>;
export function Shell({ children }: { children: ReactNode }) {
  const { tr, lang, setLang, dark, setDark, nav } = useApp(); const { Link } = nav; const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [nav.path]);
  const cur = (p: string) => nav.path === p || (p === 'modules' && MODULES.some((m) => m[0] === nav.path));
  return <><svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><linearGradient id="gilt" x2="0" y2="1"><stop stopColor="#f8d37c" /><stop offset="1" stopColor="#d3962a" /></linearGradient></svg><a className="skip" href="#main">{tr.t('askany')}</a><header className="top"><Link to=""><Logo /></Link>
    <button className="menu btn2" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{tr.t('menu')}</button>
    <nav id="nav" className={open ? 'open' : ''}>{NAV.map(([p, k]) => <Link key={p} to={p} aria-current={cur(p) ? 'page' : undefined}>{tr.t(k)}</Link>)}<button className="theme" aria-label={tr.t(dark ? 'th_light' : 'th_dark')} title={tr.t(dark ? 'th_light' : 'th_dark')} onClick={() => setDark(!dark)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dark ? <><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500" /></> : <path d="M20.500 14.200A8.600 8.600 0 0 1 9.800 3.500a8.600 8.600 0 1 0 10.700 10.700z" />}</svg><span>{tr.t(dark ? 'th_light' : 'th_dark')}</span></button></nav>
    <label className="lang"><span className="sr">{tr.t('language')}</span><select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>{LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select></label></header>
    <main id="main">{children}</main>
    <footer className="foot"><div><Logo /><p className="slogan">{tr.t('title')}</p><p>{tr.t('disc')}</p></div><div>{NAV.map(([p, k]) => <Link key={p} to={p}>{tr.t(k)}</Link>)}</div><div>{MODULES.map(([p, k]) => <Link key={p} to={p}>{tr.t(k)}</Link>)}<Link to="method">{tr.t('mk_h')}</Link><Link to="about">{tr.t('nav_about')}</Link></div></footer></>;
}
