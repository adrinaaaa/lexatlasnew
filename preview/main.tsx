// Online preview: the same pages, hosted as one page with hash links. AI runs through Claude in the page; there is no server.
import { useEffect, useMemo, useState } from 'react'; import { createRoot } from 'react-dom/client';
import { AppProvider, ServiceError, browserStore, type Nav, type Services } from '@/lib/services'; import { USES_WEB, buildPrompt, queryOf, readAnswer } from '@/lib/ai'; import { formatContext, localContext } from '@/lib/retrieve'; import { pdfText } from '@/lib/extract'; import type { Source } from '@/lib/types'; import { Views } from '@/views/App';
type Sample = ((p: string, o: object) => Promise<{ text: string; sources?: Source[] }>) & { limits(): Promise<{ webSearch?: boolean }> };
interface Host { use?(n: string): Promise<unknown>; hot?: { snapshot?(f: () => unknown): void; ready?(f: (d: { h?: string; f?: [string, string][] }) => void): void } }
const claude = (window as unknown as { claude?: Host }).claude;
const use = <T,>(n: string) => Promise.race([Promise.resolve(claude?.use?.(n) ?? null), new Promise((r) => setTimeout(() => r(null), 20000))]) as Promise<T | null>;
const script = (src: string) => new Promise<void>((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = no; document.head.append(s); });
const PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', DOCX = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js';
const svc: Services = {
  noAiKey: claude ? 'noai' : 'noai_app', live: null, auth: null, store: browserStore,
  async ask(task, input, lang, signal) {
    const s = await use<Sample>('sample'); if (!s) throw new ServiceError('no_ai');
    const { q, countries } = queryOf(task, input), context = formatContext(localContext(q, countries, lang)); let web = false; if (USES_WEB[task]) try { web = !!(await s.limits()).webSearch; } catch { /* answers without search */ }
    try { const r = await s(buildPrompt(task, input, lang, context), { signal, cache: false, ...(web ? { webSearch: true } : {}) }); return { data: readAnswer(task, r.text, context, r.sources ?? []), sources: r.sources ?? [] }; }
    catch (e) { const c = (e as { code?: string }).code; throw new ServiceError(c === 'not_granted' ? 'no_ai' : c === 'rate_limited' ? 'limited' : 'failed'); }
  },
  async readFile(f) {
    const ext = f.name.toLowerCase().split('.').pop(); if (f.size > 15 * 1024 * 1024 || !['pdf', 'docx', 'txt'].includes(ext ?? '')) throw new Error('unsupported'); if (ext === 'txt') return (await f.text()).trim();
    const data = await f.arrayBuffer(), w = window as unknown as { mammoth: { extractRawText(o: object): Promise<{ value: string }> }; pdfjsLib: { GlobalWorkerOptions: { workerSrc: string }; getDocument(o: object): { promise: Promise<Parameters<typeof pdfText>[0]> } } };
    if (ext === 'docx') { await script(DOCX); return (await w.mammoth.extractRawText({ arrayBuffer: data })).value.trim(); }
    await script(PDF + 'pdf.min.js'); await script(PDF + 'pdf.worker.min.js'); w.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF + 'pdf.worker.min.js'; return pdfText(await w.pdfjsLib.getDocument({ data }).promise);
  },
  async saveFile(filename, data) { const d = await use<{ save(o: object): Promise<void> }>('downloads'); if (!d && !claude) { const u = URL.createObjectURL(new Blob([data])), k = document.createElement('a'); k.href = u; k.download = filename; k.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4); return true; } if (!d) { try { await navigator.clipboard.writeText(data); } catch { /* nothing else to try */ } return false; } try { await d.save({ filename, data }); return true; } catch { return false; } },
};
const at = () => location.hash.slice(1);
function Preview() {
  const [path, set] = useState(at); useEffect(() => { const f = () => { set(at()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const nav = useMemo<Nav>(() => ({ path, href: (p) => '#' + p, go: (p) => { location.hash = p; }, Link: ({ to, ...p }) => <a href={to ? '#' + to : '#home'} {...p} /> }), [path]);
  return <AppProvider svc={svc} nav={{ ...nav, path: path === 'home' ? '' : path }}><Views /></AppProvider>;
}
createRoot(document.getElementById('root')!).render(<Preview />);
