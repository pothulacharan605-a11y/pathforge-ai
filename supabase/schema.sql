-- Run this SQL in your Supabase Project -> SQL Editor to enable PathForge AI cloud persistence

create table if not exists public.student_workspaces (
  email text primary key,
  full_name text,
  edu_level text,
  age integer,
  target_role text,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.career_assessments (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  edu_level text not null,
  age integer,
  answers jsonb not null,
  top_recommendation text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (using service_role key on Express backend bypasses RLS safely;
-- if you connect from browser with anon key during prototyping, these policies allow workspace sync)
alter table public.student_workspaces enable row level security;
alter table public.career_assessments enable row level security;

create policy "Allow workspace read/write for PathForge"
  on public.student_workspaces
  for all
  using (true)
  with check (true);

create policy "Allow assessment inserts for PathForge"
  on public.career_assessments
  for all
  using (true)
  with check (true);
