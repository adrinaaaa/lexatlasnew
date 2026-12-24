# LexAtlas
European law, finally understandable. A free legal research and comparison platform for France, Germany, Italy, Spain, the Netherlands, Belgium, Austria, Poland, Armenia and EU law, in eight languages (English, French, German, Italian, Spanish, Dutch, Polish, Russian).

## Run it
Node 20.9 or newer.
```
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000. No key is needed to start.

## What works without keys, and what each key adds
| Part | Needs |
|---|---|
| Comparison, library, country pages, calculators, deadlines, PDF and DOCX reading, saving in the browser | nothing |
| Live search in EU legislation and Court of Justice judgments (EU Publications Office, the data behind EUR-Lex) | an internet connection |
| Assistant, AI research, AI comparison, contract analysis, letters, Legal Twin, checklist | `ANTHROPIC_API_KEY` (paid per use) |
| Accounts and data saved across devices | Supabase URL and anon key |
| Semantic search in the vector database | Supabase service key and `VOYAGE_API_KEY` |

`/api/status` shows which services are connected. A part that is not connected says so on the page.

## Connect Supabase
1. Create a project on supabase.com and copy the URL and keys into `.env.local`.
2. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. In Authentication, URL configuration, add your site address.
4. Run `npm run ingest` to load the library into the vector index.

## Structure
```
app/                 pages, API routes, design system (globals.css)
src/views/           one file per screen
src/components/      header, map, bars, forms and other shared parts
src/lib/             data, languages, search, prompts, storage. No server code
src/server/          Claude API, EU database, vector search, rate limit
src/lib/data/        generated from scripts/*.txt with `npm run data`
supabase/migrations/ tables, row level security, hybrid search
preview/             the same pages built as one static page
tests/               npm test
```

## How an answer is made
1. The question is checked and turned into a search over the library, and over the vector index if it is connected.
2. The passages go to Claude with the question. For questions about the law it also searches the web, official sources first. Contracts, letters and personal situations are never sent to web search.
3. The answer must match a fixed format. Every link that came neither from the passages nor from the search results is removed, and the page marks that point as having no source.

This stops made-up links. It does not prove that a real source says what the answer claims, so the pages ask readers to open it.

## Known limits
- The library is a selection: 160 national rules, 18 EU acts and 17 judgments. EU acts and Court of Justice judgments were matched against the EU database in December 2026. National rules need a review by a lawyer from each country before public launch.
- There is no live connection to national law databases or HUDOC. The site links to them.
- The translations were not reviewed by native legal translators.
- The rate limit is held in memory. Use a shared store if you run several server instances.
