import { COUNTRIES, SLUGS } from './data';
export const NAV: [string, string][] = [['dashboard', 'nav_dashboard'], ['research', 'nav_research'], ['compare', 'nav_compare'], ['assistant', 'nav_assistant'], ['contract-analysis', 'nav_contracts'], ['modules', 'nav_modules'], ['account', 'nav_account']];
/** path, title key, description key */
export const MODULES: [string, string, string][] = [
  ['business', 'business', 'business_d'], ['real-estate', 'property', 'property_d'], ['consumer-contracts', 'contracts', 'contracts_d'], ['migration', 'living', 'living_d'],
  ['eu-law', 'eulaw', 'eulaw_d'], ['countries', 'nav_countries', 'country_p'], ['documents', 'documents', 'documents_d'], ['deadlines', 'deadlines', 'deadlines_d'], ['legal-twin', 'twin', 'twin_d'], ['checklist', 'checklist', 'checklist_d'],
];
export const PATHS = ['', ...NAV.map((n) => n[0]), ...MODULES.map((m) => m[0]), 'about', 'method', ...COUNTRIES.map((c) => SLUGS[c])];
