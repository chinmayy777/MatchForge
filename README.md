# MatchForge

AI-powered job ↔ candidate matching using structured PostgreSQL filters, PostgreSQL full-text search, and pgvector semantic similarity.

## Stack
- `apps/web`: Next.js App Router, React, TypeScript, Tailwind
- `apps/api`: Express, TypeScript, Zod, Supabase
- Supabase PostgreSQL + pgvector
- Hugging Face Inference Providers with `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions)
- Docker Compose

## Local setup
1. Copy the root `.env.example` to root `.env`.
2. Fill in the Supabase project URL, anon key, service-role key, and Hugging Face token.
3. Ensure migrations `0001_initial_schema.sql` and `0002_embedding_pipeline.sql` have run in Supabase SQL Editor.
4. From repository root run `npm install`.
5. Test Hugging Face before starting the API: `npm run test:embedding -w @matchforge/api`.
6. Start both apps: `npm run dev`.

Web: http://localhost:3000 · API: http://localhost:4000/health

## Embedding pipeline
Authenticated profile and recruiter job writes enqueue text for embedding. The API worker polls `embedding_tasks`, calls Hugging Face feature extraction, validates 384 dimensions, and writes vectors to pgvector. Tasks retry with exponential backoff and become failed after five attempts.

## API
- `GET /api/jobs` — list active jobs
- `PUT /api/profiles/me` — create/update the authenticated user's profile and queue its embedding
- `POST /api/jobs` — create a job as an authenticated recruiter and queue its embedding
- `POST /api/matches/jobs-for-candidate` — get hybrid-ranked jobs for the authenticated candidate

Protected routes require `Authorization: Bearer <Supabase access token>`. The service-role key is server-only; never expose or commit it.

## Matching
The SQL function applies experience and location filters, then ranks by 55% embedding similarity, 20% PostgreSQL keyword relevance, and 25% required-skill overlap.

## Deployment notes
For Vercel, configure only the Next.js frontend environment variables. Deploy the Express API and its long-running embedding worker to a Node.js host that supports persistent processes; configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `HF_TOKEN`, `HF_EMBEDDING_MODEL`, `WEB_ORIGIN`, and `API_PORT` there. Do not deploy the polling worker as a short-lived Vercel function.

Hugging Face Inference Providers require a fine-grained token with Inference Providers permission. Usage is subject to provider availability, credits, and pricing. Check Hugging Face's current pricing and model/provider support before production. The worker is a single-process MVP queue; production hardening should add atomic task claiming, stale-task recovery, monitoring, and integration tests.
