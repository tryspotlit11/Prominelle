-- Improve, 10 steps (18 Dec 2026). Plan:
-- marketing/competitors/2026-12-18-improve-10-step-plan.md
-- Not applied to the live project until the founder approves it.

-- Step 2 · Prompt research: questions the founder adds between scans.
-- The next scan (or weekly rescan) asks them with the frozen set.
alter table public.clients add column if not exists extra_prompts jsonb not null default '[]'::jsonb;

-- Step 7 · Spotlit MCP: personal keys for Claude, Cursor, ChatGPT and other
-- AI tools. Only a SHA-256 hash is stored; the key is shown once.
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My AI',
  prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);
create index if not exists api_keys_owner_idx on public.api_keys (owner_id);
alter table public.api_keys enable row level security;
grant select, insert, update on public.api_keys to service_role;

-- Step 10 · Google Search Console: one connection per owner. The refresh
-- token never leaves the server (service role only, no RLS policies).
create table if not exists public.gsc_connections (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  refresh_token text not null,
  sites jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.gsc_connections enable row level security;
grant select, insert, update, delete on public.gsc_connections to service_role;
