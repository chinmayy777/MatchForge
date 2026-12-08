# MatchForge

AI-powered job ↔ candidate matching using structured PostgreSQL filters, PostgreSQL full-text search, and pgvector semantic similarity.

## Stack
- `apps/web`: Next.js App Router, React, TypeScript, Tailwind
- `apps/api`: Express, TypeScript, Zod, Supabase
- Supabase PostgreSQL + pgvector
- Transformers.js + ONNX Runtime with `all-MiniLM-L6-v2` (384-dimensional local embeddings)
- Docker Compose

## Local setup
1. Copy the root `.env.example` to root `.env`.
2. Fill in the Supabase project URL, anon key, and service-role key. Keep the service-role key server-only.
3. Ensure migrations `0001_initial_schema.sql` and `0002_embedding_pipeline.sql` have run in Supabase SQL Editor.
4. From repository root run `npm install`.
5. Test local embedding generation: `npm run test:embedding -w @matchforge/api`.
6. Start both apps: `npm run dev`.

Web: http://localhost:3000 · API: http://localhost:4000/health

The first embedding test downloads the ONNX model and tokenizer from Hugging Face Hub and caches them locally. This download is free; embeddings are then generated on your machine. No Hugging Face token, paid Inference Provider credits, or subscription is required. The first run needs an internet connection; subsequent runs use the local cache.

## Embedding pipeline
Authenticated profile and recruiter job writes enqueue text for embedding. The API worker polls `embedding_tasks`, generates embeddings locally with Transformers.js, validates 384 dimensions, and writes vectors to pgvector. Tasks retry with exponential backoff and become failed after five attempts.

## API
- `GET /api/jobs` — list active jobs
- `PUT /api/profiles/me` — create/update the authenticated user's profile and queue its embedding
- `POST /api/jobs` — create a job as an authenticated recruiter and queue its embedding
- `POST /api/matches/jobs-for-candidate` — get hybrid-ranked jobs for the authenticated candidate

Protected routes require `Authorization: Bearer <Supabase access token>`. The service-role key is server-only; never expose or commit it.

## Matching
The SQL function applies experience and location filters, then ranks by 55% embedding similarity, 20% PostgreSQL keyword relevance, and 25% required-skill overlap.

## Deployment notes
The local embedding model is suitable for development and small workloads. For deployment, use a persistent Node.js host with sufficient memory/CPU for ONNX inference and the long-running embedding worker. Vercel can host the Next.js frontend; do not deploy the polling worker as a short-lived Vercel function. Configure Supabase credentials and `EMBEDDING_MODEL` on the API host.

The worker is a single-process MVP queue; production hardening should add atomic task claiming, stale-task recovery, monitoring, and integration tests.
