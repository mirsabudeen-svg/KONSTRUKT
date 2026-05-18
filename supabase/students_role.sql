-- Adds a role column to the students table.
-- Run in Supabase SQL Editor.

alter table public.students
  add column if not exists role text not null default 'student';

alter table public.students
  drop constraint if exists students_role_check;

alter table public.students
  add constraint students_role_check
  check (role in ('student', 'trainer', 'admin'));

create index if not exists students_role_idx on public.students (role);

-- Promote your account to admin (replace email if needed):
update public.students
   set role = 'admin'
 where lower(email) = lower('mirsabudeen@gmail.com');
