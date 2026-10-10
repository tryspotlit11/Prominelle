-- Background scans.
--
-- A ChatGPT answer from Bright Data takes 40 s to 8 min (measured 10–11 Oct;
-- one took 488 s). A scan that waits inside one request either outruns the
-- 300 s function limit or drops the slow answers. So a scan is now a job:
-- the start request asks Bright Data for every question (one snapshot per
-- question) and returns at once; status checks collect answers as they
-- land; when all are in, or the wait runs out, the job is scored and saved
-- as a normal row in `scans`.
--
-- Written only by the server (service role). Owners may read their own jobs.

create table if not exists public.scan_jobs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  client_id  uuid references public.clients(id) on delete set null,
  domain     text not null,
  kind       text not null default 'scan' check (kind in ('scan', 'rescan')),
  status     text not null default 'running'
             check (status in ('running', 'finishing', 'done', 'failed')),
  -- brand, question set and options captured when the job started
  context    jsonb not null,
  -- one entry per question: Bright Data snapshot id, state, answer
  items      jsonb not null default '[]'::jsonb,
  scan_id    uuid references public.scans(id) on delete set null,
  error      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists scan_jobs_user_created_idx on public.scan_jobs (user_id, created_at desc);
create index if not exists scan_jobs_open_idx on public.scan_jobs (status, created_at) where status in ('running', 'finishing');
create index if not exists scan_jobs_client_idx on public.scan_jobs (client_id);
create index if not exists scan_jobs_scan_idx on public.scan_jobs (scan_id);

alter table public.scan_jobs enable row level security;

drop policy if exists scan_jobs_owner_select on public.scan_jobs;
create policy scan_jobs_owner_select on public.scan_jobs
  for select to authenticated using ((select auth.uid()) = user_id);
