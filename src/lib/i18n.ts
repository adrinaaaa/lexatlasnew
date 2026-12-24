import en from './data/messages.en.json'; import fr from './data/messages.fr.json'; import de from './data/messages.de.json';
import it from './data/messages.it.json'; import es from './data/messages.es.json'; import nl from './data/messages.nl.json'; import pl from './data/messages.pl.json';
import ru from './data/messages.ru.json';
import type { Lang, RuleValue } from './types';

export const LANGS: Lang[] = ['en', 'fr', 'de', 'it', 'es', 'nl', 'pl', 'ru'];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', fr: 'Français', de: 'Deutsch', it: 'Italiano', es: 'Español', nl: 'Nederlands', pl: 'Polski', ru: 'Русский' };
const MESSAGES = { en, fr, de, it, es, nl, pl, ru } as Record<Lang, Record<string, string>>;

/** Everything that depends on the interface language: texts, country names, numbers, dates and rule values. */
export function translator(lang: Lang) {
  const loc = lang === 'en' ? 'en-IE' : lang;
  const t = (key: string, vars: Record<string, string | number> = {}) =>
    (MESSAGES[lang][key] ?? MESSAGES.en[key] ?? key).replace(/\{(\w)\}/g, (m, k) => String(vars[k] ?? m));
  const regions = new Intl.DisplayNames([lang], { type: 'region' });
  const country = (c: string) => { const n = c === 'eu' ? t('eulaw') : regions.of(c.toUpperCase()) ?? c; return n[0].toUpperCase() + n.slice(1); };
  const num = (n: number, o?: Intl.NumberFormatOptions) => new Intl.NumberFormat(loc, o).format(n);
  const money = (m: number, currency = 'EUR') => num(m, { style: 'currency', currency, currencyDisplay: currency === 'EUR' ? 'symbol' : 'code', minimumFractionDigits: m < 1 && m > 0 ? 2 : 0, maximumFractionDigits: m < 1 && m > 0 ? 2 : 0 });
  const span = (r: number[], unit: string) => (r.length > 1 ? num(r[0]) + '–' : '') + num(r.at(-1)!, { style: 'unit', unit, unitDisplay: 'long' });
  const date = (d: Date | string) => new Intl.DateTimeFormat(loc, { dateStyle: 'long' }).format(typeof d === 'string' ? parseDay(d) ?? new Date(NaN) : d);
  const value = (v: RuleValue) => v.raw ?? (v.t ? t(v.t) : v.m != null ? money(v.m, v.c) : v.p ? (v.p.length > 1 ? num(v.p[0]) + '–' : '') + num(v.p.at(-1)! / 100, { style: 'percent', maximumFractionDigits: 2 }) : v.d ? span(v.d, 'day') : v.mo ? span(v.mo, 'month') : span(v.y!, 'year'));
  return { lang, t, country, num, money, span, date, value };
}
export type Tr = ReturnType<typeof translator>;

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function parseDay(s: string): Date | null {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m || +m[1] < 1900) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(+d) ? null : d;
}
/** Numeric range of a rule value, for bars. Null when the answer is not a number. */
export const range = (v: RuleValue): [number, number] | null =>
  v.m != null ? [0, v.eur ?? v.m] : v.p ? (v.p.length > 1 ? [v.p[0], v.p[1]] : [0, v.p[0]]) : v.d ? [v.d.length > 1 ? v.d[0] : 0, v.d.at(-1)!] : v.mo ? [v.mo.length > 1 ? v.mo[0] * 30 : 0, v.mo.at(-1)! * 30] : v.y ? [0, v.y[0]] : null;
