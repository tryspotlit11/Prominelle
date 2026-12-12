-- Spotlit v25: Moves + receipts (the Improve system, 30 Nov 2026).
--
-- Plan: marketing/competitors/2026-11-30-optimization-agents/00-plan.md
--
-- A move is one thing a brand can do this week to get named by ChatGPT
-- (get onto a page ChatGPT cites, write an answer page, unblock a crawler,
-- fix what AI gets wrong, add a review profile). Rules in lib/moves turn
-- the tracking data into moves; three are picked every Monday.
-- Starting a move freezes a bet (target questions, baseline, window, bar);
-- the weekly scans then give it a verdict. Verdicts across all brands are
-- the Fix Library (what actually worked), which re-ranks future moves.
--
--   key        stable id of the trigger ("cited:<url>", "page:<question>"),
--              one row per brand + key, so a dismissed move never returns
--   status     new · in_progress · measuring · done · dismissed · expired
--   evidence   why this move (answers, page, rivals) as shown to the user
--   draft      what the agent wrote (email, page brief, work order …)
--   bet        frozen at Start: targets, baseline, window, bar
--   check      the last automatic "did the step happen?" check
--   verdict    worked · not_yet · coincided_drop · couldnt_measure
--
-- clients.facts: the brand facts every draft uses (what you do, who for,
-- price, differentiators, proof). clients.moves_email_week: the ISO week
-- the Monday email last went out (sent once per week).
-- hub_logs: ChatGPT Business Hub mentions/clicks typed in each week
-- (OpenAI keeps 28 days and has no API).

create table if not exists public.moves (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  domain text not null,
  key text not null,
  type text not null check (type in ('unblock', 'cited_page', 'answer_page', 'fix_fact', 'reviews', 'hub')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'measuring', 'done', 'dismissed', 'expired')),
  title text not null,
  why text not null default '',
  score numeric not null default 0,
  effort_min integer not null default 15,
  evidence jsonb not null default '{}'::jsonb,
  draft jsonb,
  bet jsonb,
  check_result jsonb,
  verdict text check (verdict in ('worked', 'not_yet', 'coincided_drop', 'couldnt_measure')),
  result jsonb,
  live_url text,
  dismiss_reason text,
  picked_week text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  measured_at timestamptz,
  unique (owner_id, domain, key)
);

create index if not exists moves_owner_domain_idx on public.moves (owner_id, domain, status);
create index if not exists moves_client_idx on public.moves (client_id);
create index if not exists moves_measuring_idx on public.moves (status) where status in ('in_progress', 'measuring');

alter table public.moves enable row level security;

drop policy if exists moves_owner_select on public.moves;
drop policy if exists moves_owner_update on public.moves;
create policy moves_owner_select on public.moves for select using ((select auth.uid()) = owner_id);
-- No browser writes: every write goes through the server (service role), so
-- nobody can set their own verdicts and skew the Fix Library.

alter table public.clients add column if not exists facts jsonb;
alter table public.clients add column if not exists moves_email_week text;

create table if not exists public.hub_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  domain text not null,
  logged_on date not null default current_date,
  mentions integer not null check (mentions >= 0),
  clicks integer not null check (clicks >= 0),
  created_at timestamptz not null default now(),
  unique (owner_id, domain, logged_on)
);

create index if not exists hub_logs_owner_idx on public.hub_logs (owner_id, domain);

alter table public.hub_logs enable row level security;

drop policy if exists hub_logs_owner_select on public.hub_logs;
create policy hub_logs_owner_select on public.hub_logs for select using ((select auth.uid()) = owner_id);
