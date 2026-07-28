-- NoLie Workshop Command Center
-- Run this once in the Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.workshop_state (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid null references auth.users(id)
);

alter table public.workshop_state enable row level security;

drop policy if exists "Authenticated users can read workshop state" on public.workshop_state;
create policy "Authenticated users can read workshop state"
on public.workshop_state
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can create workshop state" on public.workshop_state;
create policy "Authenticated users can create workshop state"
on public.workshop_state
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update workshop state" on public.workshop_state;
create policy "Authenticated users can update workshop state"
on public.workshop_state
for update
to authenticated
using (true)
with check (true);

create or replace function public.set_workshop_updated_by()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  new.updated_by = auth.uid();
  return new;
end;
$$;

drop trigger if exists workshop_state_touch on public.workshop_state;
create trigger workshop_state_touch
before insert or update on public.workshop_state
for each row execute function public.set_workshop_updated_by();

grant usage on schema public to authenticated;
grant select, insert, update on public.workshop_state to authenticated;
