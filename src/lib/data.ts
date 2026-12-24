import rulesJson from './data/rules.json';
import sourcesJson from './data/sources.json';
import libraryJson from './data/library.json';
import checksJson from './data/checks.json';
import type { Area, Country, LibraryItem, RuleValue } from './types';

export const COUNTRIES: Country[] = ['fr', 'de', 'it', 'es', 'nl', 'be', 'at', 'pl', 'am'];
export const SLUGS: Record<Country, string> = { fr: 'france', de: 'germany', it: 'italy', es: 'spain', nl: 'netherlands', be: 'belgium', at: 'austria', pl: 'poland', am: 'armenia' };
export const AREAS: Record<Area, string[]> = {
  business: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], property: ['p1', 'p2', 'p3', 'p4'],
  contracts: ['c1', 'c2', 'c3', 'c4'], living: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'],
};
export const AREA_KEYS = Object.keys(AREAS) as Area[];
export const ALL_RULES = AREA_KEYS.flatMap((a) => AREAS[a]);
export const areaOf = (rule: string) => AREA_KEYS.find((a) => AREAS[a].includes(rule))!;
export const RULES = rulesJson as unknown as Record<string, Record<Country, RuleValue>>;
export const SOURCES = sourcesJson as unknown as Record<string, [string, string]>;
export const LIBRARY = libraryJson as unknown as LibraryItem[];
/** Answers compared with the text of the law or an official page on 25 December 2026. Add a key such as "p4-it" to data/checks.json after checking. */
const CHECKED = new Set(checksJson as string[]);
export const isChecked = (rule: string, c: Country) => CHECKED.has(`${rule}-${c}`);
export const checkedCount = (c?: Country) => ALL_RULES.flatMap((r) => (c ? [c] : COUNTRIES).filter((x) => isChecked(r, x))).length;
export const isCountry = (v: unknown): v is Country => COUNTRIES.includes(v as Country);
