# MatchForge

AI-powered job ↔ candidate matching using structured PostgreSQL filters, PostgreSQL full-text search, and pgvector semantic similarity.

## Stack
- `apps/web`: Next.js App Router, React, TypeScript, Tailwind
- `apps/api`: Express, TypeScript, Zod, Supabase
- Supabase PostgreSQL + pgvector
- Hugging Face Inference Providers with `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions)
- Docker Compose

## Setup
1. Copy `.env.example` to `.env`; fill in Supabase values and a Hugging Face token with Inference Providers permission.
2. Run migrations in order in Supabase SQL Editor: `0001_initial_schema.sql`, then `0002_embedding_pipeline.sql`.
3. Run `npm install` at repository root.
4. Run `npm run dev`.

Web: http://localhost:3000 · API: http://localhost:4000/health

## Embedding pipeline
Authenticated profile and recruiter job writes enqueue text for embedding. The API worker polls the durable `embedding_tasks` table, calls Hugging Face feature extraction, validates 384 dimensions, and writes vectors to pgvector. Tasks retry with exponential backoff and become failed after five attempts.

## API
- `GET /api/jobs` — list active jobs
- `PUT /api/profiles/me` — create/update the authenticated user's profile and queue its embedding
- `POST /api/jobs` — create a job as an authenticated recruiter and queue its embedding
- `POST /api/matches/jobs-for-candidate` — get hybrid-ranked jobs for the authenticated candidate

All protected routes require `Authorization: Bearer <Supabase access token>`. The service-role key is server-only; never expose or commit it.

## Matching
The SQL function applies experience and location filters, then ranks by 55% embedding similarity, 20% PostgreSQL keyword relevance, and 25% required-skill overlap.

## Notes
Hugging Face Inference Providers require a fine-grained token with Inference Providers permission. Usage may consume free-tier credits or incur provider charges; check current pricing and limits. The worker is a simple single-process poller suitable for the MVP, not yet a horizontally scaled queue. Add monitoring, stale-task recovery, and integration tests before production.
