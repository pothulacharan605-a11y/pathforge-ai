-- PathForge AI Production PostgreSQL Schema (Supabase)

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  password_hash text,
  auth_provider text not null default 'email',
  email_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.pending_otps (
  email text primary key,
  code text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_workspaces (
  email text primary key references public.users(email) on delete cascade,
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
