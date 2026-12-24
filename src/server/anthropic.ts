import 'server-only';
import type { Source } from '@/lib/types'; import { env } from './env';
interface Block { type: string; text?: string; content?: unknown }
export class AiHttpError extends Error { constructor(public status: number) { super(`ai ${status}`); } }
/** One answer from the Claude API, with web search when asked. Returns the text and every page the search returned. */
export async function complete(prompt: string, web: boolean, signal: AbortSignal): Promise<{ text: string; sources: Source[] }> {
  const messages: { role: string; content: unknown }[] = [{ role: 'user', content: prompt }]; const sources: Source[] = []; let text = '';
  for (let turn = 0; turn < 5; turn++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'x-api-key': env.aiKey!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: env.aiModel, max_tokens: 8000, messages, ...(web ? { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 6 }] } : {}) }) });
    if (!r.ok) { console.error('Claude API', r.status, (await r.text()).slice(0, 500)); throw new AiHttpError(r.status); }
    const j = (await r.json()) as { content: Block[]; stop_reason: string };
    for (const b of j.content) { if (b.type === 'text') text += b.text ?? ''; if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) for (const x of b.content as { url?: string; title?: string }[]) if (x.url?.startsWith('https://') && !sources.some((s) => s.url === x.url)) sources.push({ url: x.url, title: x.title ?? x.url }); }
    if (j.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: j.content });
  }
  return { text, sources };
}
