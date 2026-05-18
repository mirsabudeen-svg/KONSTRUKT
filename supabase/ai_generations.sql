-- Run in Supabase SQL Editor
create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  student_clerk_id text not null,
  prompt text not null,
  model_url text,
  status text not null default 'pending' check (status in ('pending', 'ready', 'failed')),
  tokens_used integer not null default 10,
  created_at timestamptz not null default now()
);

create index if not exists ai_generations_student_clerk_id_idx
  on public.ai_generations (student_clerk_id, created_at desc);
