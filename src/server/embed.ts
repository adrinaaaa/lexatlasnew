/** Voyage embeddings, 1024 dimensions. Keys issued by MongoDB Atlas ("al-") use a different host from Voyage keys. */
export async function embed(input: string[], type: 'query' | 'document', key: string, model: string): Promise<number[][]> {
  const base = key.startsWith('al-') ? 'https://ai.mongodb.com/v1' : 'https://api.voyageai.com/v1';
  const r = await fetch(`${base}/embeddings`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ input, model, input_type: type, output_dimension: 1024 }), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`embeddings ${r.status}`);
  return ((await r.json()) as { data: { index: number; embedding: number[] }[] }).data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}
