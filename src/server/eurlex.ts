// Live search in the public SPARQL service of the EU Publications Office, the data behind EUR-Lex. No key is needed.
import type { Lang, LiveDoc } from '@/lib/types';
const LANG3: Record<Lang, string> = { en: 'ENG', fr: 'FRA', de: 'DEU', it: 'ITA', es: 'SPA', nl: 'NLD', pl: 'POL', ru: 'ENG' }; // the EU has no Russian texts;
export interface EuQuery { q: string; type: 'act' | 'case'; from?: string; to?: string; lang: Lang }
export function buildQuery({ q, type, from, to, lang }: EuQuery): string {
  const terms = [...new Set(q.normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3))].slice(0, 6); // letters and digits only, so nothing can break out of the string
  if (!terms.length) return '';
  const text = terms.map((w) => `"${w}*"`).join(' and '), day = (d?: string) => (d && /^\d{4}-\d\d-\d\d$/.test(d) ? d : '');
  const dates = [day(from) && `?date >= "${from}"^^xsd:date`, day(to) && `?date <= "${to}"^^xsd:date`].filter(Boolean).map((f) => `filter(${f})`).join(' ');
  return `prefix cdm: <http://publications.europa.eu/ontology/cdm#> prefix xsd: <http://www.w3.org/2001/XMLSchema#>
select distinct (str(?c) as ?celex) (str(?t) as ?title) (str(?date) as ?day) (str(?f) as ?force) where { ?w cdm:resource_legal_id_celex ?c ; cdm:work_date_document ?date . optional { ?w cdm:resource_legal_in-force ?f } ?e cdm:expression_belongs_to_work ?w ; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/${LANG3[lang]}> ; cdm:expression_title ?t . ?t bif:contains '${text}' . filter(regex(str(?c), "${type === 'case' ? '^6[0-9]{4}CJ[0-9]{4}$' : '^3[0-9]{4}[RL][0-9]{4}$'}")) ${dates} } order by desc(?date) limit 20`;
}
export async function searchEu(query: EuQuery, signal: AbortSignal): Promise<LiveDoc[]> {
  const sparql = buildQuery(query); if (!sparql) return [];
  const r = await fetch(`https://publications.europa.eu/webapi/rdf/sparql?${new URLSearchParams({ query: sparql, format: 'application/sparql-results+json' })}`, { signal, headers: { accept: 'application/sparql-results+json' } });
  if (!r.ok) throw new Error(`eu ${r.status}`);
  return parse(await r.json(), query.type, query.lang);
}
interface Row { [k: string]: { value: string } | undefined }
export function parse(j: { results: { bindings: Row[] } }, type: 'act' | 'case', lang: Lang): LiveDoc[] {
  const seen = new Set<string>();
  return j.results.bindings.flatMap((b) => { const id = b.celex?.value ?? ''; if (!id || seen.has(id)) return []; seen.add(id); const f = b.force?.value;
    return [{ id, type, title: (b.title?.value ?? id).split('#').map((s) => s.trim()).filter(Boolean).slice(0, 2).join(' '), date: b.day?.value ?? '', inForce: f === '1' || f === 'true' ? true : f === '0' || f === 'false' ? false : null, url: `https://eur-lex.europa.eu/legal-content/${lang === 'ru' ? 'EN' : lang.toUpperCase()}/TXT/?uri=CELEX:${id}` }]; });
}
