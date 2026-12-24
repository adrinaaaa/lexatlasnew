/** Small per-address limit held in memory. With several server instances, replace it with a shared store such as Upstash or Postgres. */
const hits = new Map<string, number[]>();
export function allow(req: Request, name: string, max: number, windowMs: number): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local', k = `${name}:${ip}`, now = Date.now(), list = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) return false; list.push(now); hits.set(k, list); if (hits.size > 5000) for (const [a, b] of hits) if (now - b.at(-1)! > windowMs) hits.delete(a); return true;
}
