-- Durable asynchronous embedding queue and status tracking.
alter table public.jobs add column if not exists embedding_status text not null default 'pending'
  check (embedding_status in ('pending','processing','ready','failed'));
alter table public.profiles add column if not exists embedding_status text not null default 'pending'
  check (embedding_status in ('pending','processing','ready','failed'));

create table if not exists public.embedding_tasks (
  id uuid primary key default gen_random_uuid(),
  record_type text not null check (record_type in ('job','profile')),
  record_id uuid not null,
  text text not null,
  status text not null default 'queued' check (status in ('queued','processing','completed','failed')),
  attempts integer not null default 0,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
create index if not exists embedding_tasks_ready_idx on public.embedding_tasks(status, run_after, created_at);
alter table public.embedding_tasks enable row level security;
-- Queue access is restricted to the service-role API worker; no client policies are created.
