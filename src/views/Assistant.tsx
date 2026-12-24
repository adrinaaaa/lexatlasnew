'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp, useAsk, useItems } from '@/lib/services'; import type { Output } from '@/lib/ai'; import type { Source } from '@/lib/types';
import { AiNote, Band, CountryPicker, Ext, Fail, PageHead, SourceList, Working, host } from '@/components/ui';
interface Msg { role: 'user' | 'assistant'; content: string; out?: Output<'assistant'>; sources?: Source[] }
export function Assistant() {
  const { tr, juris, setJuris, handoff } = useApp(); const ai = useAsk('assistant'), saved = useItems('answer'); const start = useRef(handoff.q); useEffect(() => { handoff.q = undefined; }, [handoff]);
  const [msgs, setMsgs] = useState<Msg[]>([]), [text, setText] = useState(''); const end = useRef<HTMLDivElement>(null), auto = useRef(false);
  const send = async (q: string) => { q = q.trim(); if (!q || ai.busy) return; const next: Msg[] = [...msgs, { role: 'user', content: q }]; setMsgs(next); setText('');
    const r = await ai.run({ messages: next.slice(-20).map(({ role, content }) => ({ role, content: content.slice(0, 12000) })), countries: juris });
    if (r) { setMsgs([...next, { role: 'assistant', content: r.data.answer, out: r.data, sources: r.sources }]); if (next.length === 1) void saved.add(q.slice(0, 160), { path: 'assistant', summary: r.data.answer.slice(0, 400) }); } };
  useEffect(() => { if (start.current && !auto.current) { auto.current = true; void send(start.current); } }); // sends the question typed on another page, once
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ block: 'nearest' }); }, [msgs, ai.busy]);
  return <><PageHead title={tr.t('nav_assistant')} text={tr.t('as_d')} /><Band className="chatwrap"><aside><CountryPicker value={juris} onChange={(c) => c.length && setJuris(c)} /><button className="btn2" onClick={() => { ai.stop(); setMsgs([]); }} disabled={!msgs.length}>{tr.t('newc')}</button><p className="note">{tr.t('gen')}</p></aside>
    <div className="chat"><div aria-live="polite">{!msgs.length && <div className="exs col">{['ex1', 'ex2', 'ex3'].map((k) => <button key={k} onClick={() => send(tr.t(k))}>{tr.t(k)}</button>)}</div>}
      {msgs.map((m, i) => <article key={i} className={m.role}><h3>{m.role === 'user' ? tr.t('you') : 'LexAtlas'}</h3>{m.content.split(/\n\s*\n/).map((p, j) => <p key={j}>{p}</p>)}
        {m.out && <>{m.out.citations.length > 0 && <ul className="cites">{m.out.citations.map((c, j) => <li key={j}><div><b>{c.title}</b><span>{c.juris}</span></div><span className={c.status === 'in force' ? 'ok' : 'warn'}>{c.status === 'in force' ? tr.t('inforce') : c.status === 'repealed' ? tr.t('notforce') : tr.t('unver')}</span>{c.url ? <Ext href={c.url}>{host(c.url)}</Ext> : <span className="warn">{tr.t('nosource')}</span>}</li>)}</ul>}{m.out.unverified.length > 0 && <div className="unver"><b>{tr.t('unver')}</b><ul>{m.out.unverified.map((u) => <li key={u}>{u}</li>)}</ul></div>}<SourceList items={m.sources ?? []} /><AiNote /></>}</article>)}
      {ai.busy && <Working stop={ai.stop} />}{ai.error && <Fail text={ai.error} />}<div ref={end} /></div>
      <form onSubmit={(e) => { e.preventDefault(); void send(text); }}><label className="sr" htmlFor="as">{tr.t('ask_ph')}</label><textarea id="as" rows={3} value={text} placeholder={tr.t('ask_ph')} maxLength={4000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(text); } }} /><button className="btn" disabled={ai.busy || !text.trim()}>{tr.t('send')}</button></form></div></Band></>;
}
