import 'server-only';
const e = process.env;
export const env = {
  aiKey: e.ANTHROPIC_API_KEY, aiModel: e.ANTHROPIC_MODEL || 'claude-sonnet-5-6',
  supabaseUrl: e.NEXT_PUBLIC_SUPABASE_URL, serviceKey: e.SUPABASE_SERVICE_ROLE_KEY,
  voyageKey: e.VOYAGE_API_KEY, voyageModel: e.VOYAGE_MODEL || 'voyage-4',
};
