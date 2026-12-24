'use client';
import { useEffect, useMemo, useState } from 'react'; import Link from 'next/link'; import { usePathname, useRouter } from 'next/navigation';
import { AppProvider, ServiceError, browserStore, type Nav, type Services } from '@/lib/services'; import { extractText } from '@/lib/extract'; import { cloudAuth, cloudStore, supabase } from '@/lib/supabase'; import { Views } from '@/views/App';
export function AppHost() {
  const router = useRouter(), path = (usePathname() ?? '/').replace(/^\/|\/$/g, ''); const [email, setEmail] = useState<string | null>(null);
  useEffect(() => { if (!supabase) return; const { data } = supabase.auth.onAuthStateChange((_, s) => setEmail(s?.user.email ?? null)); return () => data.subscription.unsubscribe(); }, []);
  const svc = useMemo<Services>(() => ({
    noAiKey: 'noai_app',
    async ask(task, input, lang, signal) { const r = await fetch('/api/ai', { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task, input, lang }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new ServiceError(j.error === 'no_ai' || j.error === 'limited' ? j.error : 'failed'); return j; },
    async live(q) { const r = await fetch(`/api/search?${new URLSearchParams({ ...q })}`); if (!r.ok) throw new ServiceError(r.status === 429 ? 'limited' : 'failed'); return (await r.json()).docs; },
    readFile: extractText,
    async saveFile(name, data) { const u = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); return true; },
    store: supabase && email ? cloudStore(supabase) : browserStore, auth: supabase ? cloudAuth(supabase, email) : null,
  }), [email]);
  const nav = useMemo<Nav>(() => ({ path, href: (p) => '/' + p, go: (p) => router.push('/' + p), Link: ({ to, ...p }) => <Link href={'/' + to} {...p} /> }), [path, router]);
  return <AppProvider svc={svc} nav={nav}><Views /></AppProvider>;
}
