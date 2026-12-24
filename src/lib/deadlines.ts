import { RULES } from './data'; import type { Country } from './types';
export const DEADLINE_RULES = ['c1', 'c2', 'c4', 'p4', 'l1'];
/** Adds the rule's period to a start date. Month ends are clamped: 31 January plus one month is the last day of February. */
export function dueDate(rule: string, country: Country, start: Date): Date | null {
  if (rule === 'own') return start;
  const v = RULES[rule][country], r = new Date(start);
  if (v.d) { r.setDate(r.getDate() + v.d.at(-1)!); return r; }
  const months = v.mo ? v.mo.at(-1)! : v.y ? v.y[0] * 12 : 0; if (!months) return null;
  const day = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + months);
  r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate())); return r;
}
export const daysLeft = (due: Date) => { const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((+due - +n) / 864e5); };
