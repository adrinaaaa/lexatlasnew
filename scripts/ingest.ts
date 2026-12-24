// Loads the curated library into Supabase with embeddings. Add your own legal texts to `docs` below, then run: npm run ingest
import { createClient } from '@supabase/supabase-js'; import { entries } from '../src/lib/retrieve'; import { embed } from '../src/server/embed';
const need = (k: string) => { const v = process.env[k]; if (!v) { console.error(`Set ${k} in .env.local`); process.exit(1); } return v; };
async function main() {
  const db = createClient(need('NEXT_PUBLIC_SUPABASE_URL'), need('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } }), key = need('VOYAGE_API_KEY'), model = process.env.VOYAGE_MODEL || 'voyage-4';
  const docs = entries('en').map((e) => ({ id: e.id, jurisdiction: e.juris, kind: e.type, area: e.area, title: e.title, content: e.text, reference: e.ref, url: e.url, document_date: e.type === 'rule' ? null : e.date, in_force: e.type === 'case' ? null : true }));
  for (let i = 0; i < docs.length; i += 64) { const part = docs.slice(i, i + 64), v = await embed(part.map((d) => `${d.title}. ${d.content} ${d.reference}`), 'document', key, model); const { error } = await db.from('legal_chunks').upsert(part.map((d, j) => ({ ...d, embedding: JSON.stringify(v[j]) }))); if (error) throw error; console.log(`${Math.min(i + 64, docs.length)} of ${docs.length}`); }
}
main().catch((e) => { console.error(e); process.exit(1); });
