-- GymZ database schema
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Every table has Row Level Security, so each account only ever sees its own data.

-- ───────────────────────── Profiles ─────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  unit         text not null default 'kg' check (unit in ('kg', 'lb')),
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own"   on public.profiles for select using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles for update using ((select auth.uid()) = id);
create policy "profiles: insert own" on public.profiles for insert with check ((select auth.uid()) = id);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Weekly plan ─────────────────────────
-- weekday: 0 = Monday … 6 = Sunday
create table if not exists public.plan_days (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  title   text not null default '',
  primary key (user_id, weekday)
);

alter table public.plan_days enable row level security;
create policy "plan_days: own rows" on public.plan_days for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table if not exists public.plan_exercises (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6),
  name        text not null check (char_length(name) between 1 and 80),
  target_sets smallint not null default 3 check (target_sets between 1 and 20),
  rep_min     smallint not null default 8 check (rep_min between 1 and 100),
  rep_max     smallint not null default 12 check (rep_max between 1 and 100),
  target_rpe  numeric(3, 1) check (target_rpe between 1 and 10),
  notes       text,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists plan_exercises_user_day on public.plan_exercises (user_id, weekday, position);

alter table public.plan_exercises enable row level security;
create policy "plan_exercises: own rows" on public.plan_exercises for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────────────────── Logged sets ─────────────────────────
-- weight_kg is always stored in kilograms; the app converts to lbs for display.
create table if not exists public.set_logs (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_exercise_id uuid references public.plan_exercises (id) on delete set null,
  exercise_name    text not null,
  performed_on     date not null,
  set_number       smallint not null check (set_number between 1 and 50),
  weight_kg        numeric(7, 3) not null default 0 check (weight_kg >= 0),
  reps             smallint not null check (reps between 0 and 500),
  rpe              numeric(3, 1) check (rpe between 1 and 10),
  created_at       timestamptz not null default now()
);

create index if not exists set_logs_user_date     on public.set_logs (user_id, performed_on);
create index if not exists set_logs_user_exercise on public.set_logs (user_id, lower(exercise_name), performed_on);

alter table public.set_logs enable row level security;
create policy "set_logs: own rows" on public.set_logs for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
