'use client';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Auth, Store } from './services'; import type { ItemKind, SavedItem } from './types';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
interface Row { id: string; kind: ItemKind; title: string; data: Record<string, unknown>; created_at: string }
const item = (r: Row): SavedItem => ({ id: r.id, kind: r.kind, title: r.title, data: r.data, created: r.created_at });
const must = <T,>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };
/** Items of the signed-in user. Row level security in the database keeps every user to their own rows. */
export const cloudStore = (db: SupabaseClient): Store => ({
  async list(kind) { let q = db.from('items').select('id,kind,title,data,created_at').order('created_at', { ascending: false }).limit(300); if (kind) q = q.eq('kind', kind); return (must(await q) as Row[]).map(item); },
  async add(kind, title, data = {}) { if (kind === 'search') await db.from('items').delete().eq('kind', kind).eq('title', title); return item(must(await db.from('items').insert({ kind, title, data }).select('id,kind,title,data,created_at').single()) as Row); },
  async remove(id) { must(await db.from('items').delete().eq('id', id).select('id')); },
  async clear() { const { data } = await db.auth.getUser(); if (data.user) must(await db.from('items').delete().eq('user_id', data.user.id).select('id')); },
});
export const cloudAuth = (db: SupabaseClient, email: string | null): Auth => ({
  email,
  signIn: async (e, p) => (await db.auth.signInWithPassword({ email: e, password: p })).error?.message ?? null,
  signUp: async (e, p) => (await db.auth.signUp({ email: e, password: p, options: { emailRedirectTo: window.location.origin + '/account' } })).error?.message ?? null,
  signOut: async () => { await db.auth.signOut(); },
});
