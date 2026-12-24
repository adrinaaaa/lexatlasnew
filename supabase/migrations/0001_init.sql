-- LexAtlas database: user data with row level security, and the legal text index used for semantic search.
create extension if not exists vector with schema extensions;

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('search', 'doc', 'answer', 'report', 'deadline')),
  title text not null check (char_length(title) between 1 and 2000),
  data jsonb not null default '{}' check (pg_column_size(data) < 200000),
  created_at timestamptz not null default now()
);
create index items_user_kind on public.items (user_id, kind, created_at desc);
alter table public.items enable row level security;
create policy "own items: read" on public.items for select to authenticated using (user_id = (select auth.uid()));
create policy "own items: add" on public.items for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own items: delete" on public.items for delete to authenticated using (user_id = (select auth.uid()));

create table public.legal_chunks (
  id text primary key,
  jurisdiction text not null check (jurisdiction in ('eu', 'fr', 'de', 'it', 'es', 'nl', 'be', 'at', 'pl', 'am')),
  kind text not null check (kind in ('rule', 'act', 'case')),
  area text, title text not null, content text not null, reference text not null default '', url text not null,
  document_date date, in_force boolean, checked_at timestamptz not null default now(),
  embedding extensions.vector(1024) not null,
  fts tsvector generated always as (to_tsvector('simple', title || ' ' || content || ' ' || reference)) stored
);
create index legal_chunks_embedding on public.legal_chunks using hnsw (embedding extensions.vector_cosine_ops);
create index legal_chunks_fts on public.legal_chunks using gin (fts);
create index legal_chunks_jurisdiction on public.legal_chunks (jurisdiction);
alter table public.legal_chunks enable row level security; -- no policy: only the server key can read or write it

-- Hybrid search: ranks from meaning and from words are merged (reciprocal rank fusion). Repealed texts are left out.
create or replace function public.match_legal_chunks(query_embedding extensions.vector(1024), query_text text, jurisdictions text[], match_count int default 12)
returns table (id text, jurisdiction text, title text, content text, reference text, url text, score double precision)
language sql stable set search_path = public, extensions as $$
  with pool as (select * from legal_chunks c where c.jurisdiction = any (jurisdictions) and c.in_force is distinct from false),
  v as (select p.id, row_number() over (order by p.embedding <=> query_embedding) as r from pool p order by p.embedding <=> query_embedding limit match_count * 3),
  k as (select p.id, row_number() over (order by ts_rank(p.fts, q) desc) as r from pool p, websearch_to_tsquery('simple', query_text) q where p.fts @@ q limit match_count * 3)
  select p.id, p.jurisdiction, p.title, p.content, p.reference, p.url, coalesce(1.0 / (60 + v.r), 0) + coalesce(1.0 / (60 + k.r), 0) as score
  from pool p left join v on v.id = p.id left join k on k.id = p.id where v.id is not null or k.id is not null order by score desc limit match_count;
$$;
revoke execute on function public.match_legal_chunks from public, anon, authenticated;
grant execute on function public.match_legal_chunks to service_role;
