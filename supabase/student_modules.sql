-- Optional curriculum tables for per-module progress tracking.
-- Until migrated, the student dashboard derives modules from trainingModules + students.progress_pct.

create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  name varchar not null,
  email varchar not null unique,
  created_at timestamptz default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  title varchar not null,
  description text,
  icon varchar not null,
  sequence integer not null,
  created_at timestamptz default now()
);

create table if not exists public.student_modules (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  status varchar not null default 'locked'
    check (status in ('locked', 'in_progress', 'completed')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  started_at timestamptz,
  completed_at timestamptz,
  sequence integer not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (student_id, module_id)
);

create index if not exists student_modules_student_id_idx
  on public.student_modules (student_id);

create index if not exists student_modules_sequence_idx
  on public.student_modules (student_id, sequence);
