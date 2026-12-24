import { env } from '@/server/env';
export const dynamic = 'force-dynamic';
export const GET = () => Response.json({ ai: !!env.aiKey, accounts: !!env.supabaseUrl, vectorSearch: !!(env.supabaseUrl && env.serviceKey && env.voyageKey), euSearch: true });
