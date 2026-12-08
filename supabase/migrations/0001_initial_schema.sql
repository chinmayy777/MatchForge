create extension if not exists vector;
create extension if not exists pgcrypto;
create type public.account_role as enum ('candidate','recruiter');
create type public.employment_type as enum ('full_time','part_time','contract','internship');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 role public.account_role not null,
 full_name text not null,
 headline text,
 location text,
 years_experience numeric(4,1) not null default 0 check(years_experience >= 0),
 skills text[] not null default '{}',
 bio text,
 resume_text text,
 embedding vector(384),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.jobs (
 id uuid primary key default gen_random_uuid(),
 recruiter_id uuid not null references public.profiles(id) on delete cascade,
 title text not null,
 company text not null,
 description text not null,
 location text,
 employment_type public.employment_type not null default 'full_time',
 min_experience numeric(4,1) not null default 0,
 max_experience numeric(4,1),
 required_skills text[] not null default '{}',
 embedding vector(384),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(max_experience is null or max_experience >= min_experience)
);
create index jobs_active_idx on public.jobs(is_active);
create index jobs_skills_idx on public.jobs using gin(required_skills);
create index profiles_skills_idx on public.profiles using gin(skills);
create index jobs_search_idx on public.jobs using gin(to_tsvector('english',title || ' ' || company || ' ' || description));
create index profiles_search_idx on public.profiles using gin(to_tsvector('english',coalesce(headline,'') || ' ' || coalesce(bio,'') || ' ' || coalesce(resume_text,'')));
create index jobs_embedding_idx on public.jobs using ivfflat (embedding vector_cosine_ops) with (lists=100);
create index profiles_embedding_idx on public.profiles using ivfflat (embedding vector_cosine_ops) with (lists=100);

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
create policy "Users read own profile" on public.profiles for select using(auth.uid()=id);
create policy "Users update own profile" on public.profiles for update using(auth.uid()=id);
create policy "Active jobs visible" on public.jobs for select using(is_active);
create policy "Recruiters manage own jobs" on public.jobs for all using(auth.uid()=recruiter_id) with check(auth.uid()=recruiter_id);

create or replace function public.match_jobs_for_candidate(
 query_embedding vector(384), candidate_skills text[], candidate_experience numeric,
 candidate_location text default null, result_limit int default 20
) returns table(job_id uuid,title text,company text,location text,employment_type public.employment_type,
 semantic_score float,keyword_score float,skill_score float,final_score float)
language sql stable as $$
 with ranked as (
  select j.*,
   case when j.embedding is null then 0 else 1-(j.embedding <=> query_embedding) end semantic,
   ts_rank(to_tsvector('english',j.title || ' ' || j.description),
    plainto_tsquery('english',array_to_string(candidate_skills,' '))) keyword,
   case when cardinality(j.required_skills)=0 then 0 else
    (select count(*)::float from unnest(j.required_skills) s
     where lower(s)=any(select lower(x) from unnest(candidate_skills) x))/cardinality(j.required_skills) end skills
  from public.jobs j where j.is_active and candidate_experience >= j.min_experience
   and (j.max_experience is null or candidate_experience <= j.max_experience+2)
   and (candidate_location is null or j.location is null or lower(j.location)=lower(candidate_location))
 )
 select id,ranked.title,ranked.company,ranked.location,ranked.employment_type,
 semantic,keyword,skills,(0.55*semantic+0.20*least(keyword,1.0)+0.25*skills)
 from ranked order by (0.55*semantic+0.20*least(keyword,1.0)+0.25*skills) desc
 limit greatest(1,least(result_limit,100));
$$;
