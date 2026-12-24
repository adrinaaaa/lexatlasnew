import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { formatContext, localContext } from '@/lib/retrieve'; import type { Country, Lang } from '@/lib/types'; import { embed } from './embed'; import { env } from './env';
interface Hit { title: string; content: string; reference: string; url: string; jurisdiction: string }
/** Passages for the AI: the vector database when it is configured, always completed with the curated library. */
export async function retrieve(q: string, countries: Country[], lang: Lang): Promise<string> {
  const local = formatContext(localContext(q, countries, lang));
  if (!env.supabaseUrl || !env.serviceKey || !env.voyageKey) return local;
  try {
    const [v] = await embed([q.slice(0, 8000)], 'query', env.voyageKey, env.voyageModel);
    const db = createClient(env.supabaseUrl, env.serviceKey, { auth: { persistSession: false } });
    const { data, error } = await db.rpc('match_legal_chunks', { query_embedding: v, query_text: q.slice(0, 500), jurisdictions: ['eu', ...countries], match_count: 14 });
    if (error) throw error;
    return [...((data ?? []) as Hit[]).map((h) => `[${h.jurisdiction.toUpperCase()}] ${h.title}. ${h.content} (${h.reference}) ${h.url}`), local].join('\n');
  } catch (e) { console.error('vector search failed, using the local library', e); return local; }
}
