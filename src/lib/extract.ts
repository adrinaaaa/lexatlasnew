'use client';
/** Reads the text of a PDF, DOCX or TXT file in the browser. The file itself never leaves the device. */
export const MAX_FILE = 15 * 1024 * 1024;
export async function extractText(file: File): Promise<string> {
  const ext = file.name.toLowerCase().split('.').pop();
  if (file.size > MAX_FILE || !['pdf', 'docx', 'txt'].includes(ext ?? '')) throw new Error('unsupported');
  if (ext === 'txt') return (await file.text()).trim();
  const buf = await file.arrayBuffer();
  if (ext === 'docx') { const m = await import('mammoth/mammoth.browser.js'); return (await (m.default ?? m).extractRawText({ arrayBuffer: buf })).value.trim(); }
  const pdf = await import('pdfjs-dist'); pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  return pdfText(await pdf.getDocument({ data: buf }).promise);
}
interface Doc { numPages: number; getPage(n: number): Promise<{ getTextContent(): Promise<{ items: unknown[] }> }> }
export async function pdfText(doc: Doc): Promise<string> {
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 200); i++) { const c = await (await doc.getPage(i)).getTextContent(); pages.push((c.items as { str?: string; hasEOL?: boolean }[]).map((x) => (x.str ?? '') + (x.hasEOL ? '\n' : '')).join('')); }
  return pages.join('\n\n').trim();
}
