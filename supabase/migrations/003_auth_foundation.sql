create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_current_timestamp_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute procedure public.set_current_timestamp_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update
  set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

alter table public.scans
  add column if not exists user_id uuid references auth.users (id) on delete set null,
  add column if not exists public_token uuid default gen_random_uuid(),
  add column if not exists claimed_at timestamptz;

update public.scans
set public_token = gen_random_uuid()
where public_token is null;

alter table public.scans
  alter column public_token set not null,
  alter column public_token set default gen_random_uuid();

create unique index if not exists scans_public_token_key on public.scans (public_token);
create index if not exists scans_user_id_created_at_idx on public.scans (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.category_cache enable row level security;
alter table public.scans enable row level security;

drop policy if exists "profiles are ownable" on public.profiles;
create policy "profiles are ownable"
  on public.profiles
  for all
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "category cache denied by default" on public.category_cache;
create policy "category cache denied by default"
  on public.category_cache
  for all
  to authenticated
  using (false)
  with check (false);

drop policy if exists "scans are publicly readable" on public.scans;
drop policy if exists "anon can insert scans" on public.scans;
drop policy if exists "users read own scans" on public.scans;
drop policy if exists "users update own scans" on public.scans;

create policy "users read own scans"
  on public.scans
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "users update own scans"
  on public.scans
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
