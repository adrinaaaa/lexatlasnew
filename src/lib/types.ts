export type Lang = 'en' | 'fr' | 'de' | 'it' | 'es' | 'nl' | 'pl' | 'ru';
export type Country = 'fr' | 'de' | 'it' | 'es' | 'nl' | 'be' | 'at' | 'pl' | 'am';
export type Area = 'business' | 'property' | 'contracts' | 'living';
export interface RuleValue {
  raw?: string; t?: string; m?: number; c?: string; eur?: number;
  p?: number[]; d?: number[]; mo?: number[]; y?: number[];
  s: string; a?: string; n?: string;
}
export interface LibraryItem {
  id: string; type: 'act' | 'case'; date: string; area: Area; ref: string; url: string;
  court?: 'CJEU' | 'ECtHR'; name?: Record<Lang, string>; text: Record<Lang, string>;
}
export interface Source { url: string; title: string }
export interface LiveDoc { id: string; title: string; date: string; type: 'act' | 'case'; inForce: boolean | null; url: string }
export interface SavedItem { id: string; kind: ItemKind; title: string; data: Record<string, unknown>; created: string }
export type ItemKind = 'search' | 'doc' | 'answer' | 'report' | 'deadline';
export type AiTask = 'research' | 'compare' | 'assistant' | 'contract' | 'document' | 'twin' | 'checklist';
