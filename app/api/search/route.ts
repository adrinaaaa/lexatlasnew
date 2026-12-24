import { z } from 'zod'; import { LANGS } from '@/lib/i18n'; import type { Lang } from '@/lib/types'; import { searchEu } from '@/server/eurlex'; import { allow } from '@/server/limit';
const day = z.string().regex(/^(\d{4}-\d\d-\d\d)?$/).default('');
const Query = z.object({ q: z.string().trim().min(1).max(500), type: z.enum(['act', 'case']).default('act'), from: day, to: day, lang: z.enum(LANGS as [Lang, ...Lang[]]).default('en') });
export async function GET(req: Request) {
  const p = Query.safeParse(Object.fromEntries(new URL(req.url).searchParams)); if (!p.success) return Response.json({ error: 'bad_request' }, { status: 400 });
  if (!allow(req, 'search', 40, 10 * 60_000)) return Response.json({ error: 'limited' }, { status: 429 });
  try { return Response.json({ docs: await searchEu(p.data, AbortSignal.timeout(25_000)) }, { headers: { 'cache-control': 'public, max-age=3600' } }); } catch (e) { console.error('eu search', e); return Response.json({ error: 'failed' }, { status: 502 }); }
}
