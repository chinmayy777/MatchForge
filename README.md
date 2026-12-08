# MatchForge

AI-powered job ↔ candidate matching using structured PostgreSQL filters, PostgreSQL full-text search, and pgvector semantic similarity.

## Stack
- apps/web: Next.js App Router, React, TypeScript, Tailwind
- apps/api: Express, TypeScript, Zod, Supabase
- Supabase PostgreSQL + pgvector
- Docker Compose

## Quick start
1. Copy .env.example to .env and fill in Supabase settings.
2. Run supabase/migrations/0001_initial_schema.sql in the Supabase SQL editor.
3. Run npm install.
4. Run npm run dev.

Web: http://localhost:3000 · API: http://localhost:4000/health

## Matching
The initial matching function combines hard filters, pgvector cosine similarity, PostgreSQL full-text relevance, and skill overlap. Weights are 55% semantic, 20% keyword, and 25% skill overlap.

## Security and status
Never commit secrets. Supabase service-role keys must remain server-side. This is an MVP scaffold; production embedding generation, robust authorization, resume parsing, durable background processing, tests, and deployment verification remain follow-up work.
