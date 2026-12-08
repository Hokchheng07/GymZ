-- GymZ update 2: set types, rest timer, muscles, weekly goal, friends.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to run after schema.sql; it only adds things.

-- ───────── Set types (warm-up sets don't count toward PRs, volume or progression) ─────────
alter table public.set_logs
  add column if not exists set_type text not null default 'working'
    check (set_type in ('warmup', 'working', 'failure', 'drop')),
  add column if not exists updated_at timestamptz not null default now();

-- ───────── Plan: rest timer and target muscle per exercise ─────────
alter table public.plan_exercises
  add column if not exists rest_seconds smallint not null default 120 check (rest_seconds between 0 and 900),
  add column if not exists muscle text;

-- ───────── Profile: weekly goal and a shareable friend code ─────────
alter table public.profiles
  add column if not exists weekly_goal smallint not null default 3 check (weekly_goal between 1 and 7),
  add column if not exists friend_code text unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

update public.profiles
   set friend_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
 where friend_code is null;

-- ───────── Friends ─────────
create table if not exists public.friendships (
  id         uuid primary key default gen_random_uuid(),
  requester  uuid not null references auth.users (id) on delete cascade default auth.uid(),
  addressee  uuid not null references auth.users (id) on delete cascade,
  status     text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair
  on public.friendships (least(requester, addressee), greatest(requester, addressee));

alter table public.friendships enable row level security;

create policy "friendships: see own" on public.friendships for select to authenticated
  using ((select auth.uid()) in (requester, addressee));
create policy "friendships: addressee accepts" on public.friendships for update to authenticated
  using ((select auth.uid()) = addressee) with check ((select auth.uid()) = addressee);
create policy "friendships: either side removes" on public.friendships for delete to authenticated
  using ((select auth.uid()) in (requester, addressee));
-- Requests are created through send_friend_request() below, never inserted directly.

-- True when the signed-in user and `other` are accepted friends.
create or replace function public.is_friend(other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
     where f.status = 'accepted'
       and ((f.requester = auth.uid() and f.addressee = other)
         or (f.addressee = auth.uid() and f.requester = other))
  );
$$;

-- Send a request by friend code. Returns the friend's display name.
create or replace function public.send_friend_request(code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.profiles;
begin
  select * into target from public.profiles where friend_code = upper(trim(code));
  if target.id is null then
    raise exception 'No one has that friend code.';
  end if;
  if target.id = auth.uid() then
    raise exception 'That is your own code.';
  end if;
  insert into public.friendships (requester, addressee) values (auth.uid(), target.id)
  on conflict do nothing;
  return coalesce(target.display_name, 'your friend');
end;
$$;

revoke all on function public.send_friend_request(text) from public, anon;
grant execute on function public.send_friend_request(text) to authenticated;
revoke all on function public.is_friend(uuid) from public, anon;
grant execute on function public.is_friend(uuid) to authenticated;

-- Names are visible between people with a friendship row (pending or accepted),
-- so a request shows who it's from. Logged sets need an accepted friendship. Plans stay private.
create policy "profiles: connected read" on public.profiles for select to authenticated
  using (exists (
    select 1 from public.friendships f
     where (f.requester = profiles.id and f.addressee = (select auth.uid()))
        or (f.addressee = profiles.id and f.requester = (select auth.uid()))
  ));
create policy "set_logs: friends read" on public.set_logs for select to authenticated
  using ((select public.is_friend(user_id)));

-- ───────── Faster, tighter row-level security (Supabase's recommended pattern) ─────────
alter policy "profiles: read own"        on public.profiles       to authenticated;
alter policy "profiles: update own"      on public.profiles       to authenticated;
alter policy "profiles: insert own"      on public.profiles       to authenticated;
alter policy "plan_days: own rows"       on public.plan_days      to authenticated;
alter policy "plan_exercises: own rows"  on public.plan_exercises to authenticated;
alter policy "set_logs: own rows"        on public.set_logs       to authenticated;

create index if not exists set_logs_user_id on public.set_logs (user_id);
create index if not exists plan_exercises_user_id on public.plan_exercises (user_id);
