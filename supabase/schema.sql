-- Apply this in the Supabase SQL Editor for the Check Me project.
create table if not exists public.schedules (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  name text not null check (length(trim(name)) between 1 and 120),
  weekdays smallint[] not null default '{}',
  tasks jsonb not null default '[]'::jsonb check (jsonb_typeof(tasks) = 'array'),
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists schedules_user_updated_idx
  on public.schedules (user_id, updated_at desc);

alter table public.schedules enable row level security;
revoke all on table public.schedules from anon;
grant select, insert, update, delete on table public.schedules to authenticated;

drop policy if exists "Users read their schedules" on public.schedules;
create policy "Users read their schedules"
  on public.schedules for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert their schedules" on public.schedules;
create policy "Users insert their schedules"
  on public.schedules for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their schedules" on public.schedules;
create policy "Users update their schedules"
  on public.schedules for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their schedules" on public.schedules;
create policy "Users delete their schedules"
  on public.schedules for delete to authenticated
  using ((select auth.uid()) = user_id);
