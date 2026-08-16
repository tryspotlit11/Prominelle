-- ReachRadar — multi-model consensus columns.
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).

-- Base table, in case this is a fresh project.
create table if not exists public.scans (
  id uuid primary key,
  business_name text not null,
  industry text not null,
  competitors jsonb default '[]'::jsonb,
  questions jsonb default '[]'::jsonb,
  results jsonb default '[]'::jsonb,
  score integer,
  share_of_voice jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Multi-model provenance: which models answered, which failed, how many calls.
alter table public.scans add column if not exists models_used   jsonb default '[]'::jsonb;
alter table public.scans add column if not exists models_failed jsonb default '[]'::jsonb;
alter table public.scans add column if not exists total_calls   integer default 0;
alter table public.scans add column if not exists failed_calls  integer default 0;

create index if not exists scans_created_at_idx on public.scans (created_at desc);

-- Reports are shareable by link, so anyone may read a row by id,
-- but only the server (service role) may write.
alter table public.scans enable row level security;

drop policy if exists "scans are publicly readable" on public.scans;
create policy "scans are publicly readable"
  on public.scans for select
  using (true);

drop policy if exists "anon can insert scans" on public.scans;
create policy "anon can insert scans"
  on public.scans for insert
  with check (true);
