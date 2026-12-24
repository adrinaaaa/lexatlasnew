import { z } from 'zod';
import { INPUT, USES_WEB, buildPrompt, queryOf, readAnswer } from '@/lib/ai'; import { LANGS } from '@/lib/i18n'; import type { AiTask, Lang } from '@/lib/types';
import { AiHttpError, complete } from '@/server/anthropic'; import { env } from '@/server/env'; import { allow } from '@/server/limit'; import { retrieve } from '@/server/rag';
export const runtime = 'nodejs'; export const maxDuration = 120;
const Body = z.object({ task: z.enum(Object.keys(INPUT) as [AiTask, ...AiTask[]]), lang: z.enum(LANGS as [Lang, ...Lang[]]), input: z.unknown() });
const fail = (error: string, status: number) => Response.json({ error }, { status });
export async function POST(req: Request) {
  if (Number(req.headers.get('content-length') ?? 0) > 400_000) return fail('too_large', 413);
  const body = Body.safeParse(await req.json().catch(() => null)); if (!body.success) return fail('bad_request', 400);
  const { task, lang } = body.data, input = INPUT[task].safeParse(body.data.input); if (!input.success) return fail('bad_request', 400);
  if (!env.aiKey) return fail('no_ai', 503);
  if (!allow(req, 'ai', 15, 10 * 60_000)) return fail('limited', 429);
  try {
    const { q, countries } = queryOf(task, input.data), context = await retrieve(q, countries, lang), prompt = buildPrompt(task, input.data, lang, context);
    const { text, sources } = await complete(prompt, USES_WEB[task], AbortSignal.any([req.signal, AbortSignal.timeout(110_000)]));
    return Response.json({ data: readAnswer(task, text, context, sources), sources });
  } catch (e) { if (e instanceof AiHttpError && e.status === 429) return fail('limited', 429); if (e instanceof AiHttpError && [401, 403].includes(e.status)) return fail('no_ai', 503); console.error('ai route', e); return fail('failed', 502); }
}
