-- ── GEO Audit tables ────────────────────────────────────────────────────

-- Sites being audited (one per client)
create table if not exists audit_sites (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references clients(id) on delete cascade,
  owner_id    uuid not null references auth.users(id) on delete cascade,
  domain      text not null,
  page_budget int not null default 50,
  schedule    text not null default 'weekly',
  last_run_at timestamptz,
  created_at  timestamptz not null default now(),

  unique(client_id)
);

-- Audit runs
create table if not exists audit_runs (
  id           uuid primary key default gen_random_uuid(),
  site_id      uuid not null references audit_sites(id) on delete cascade,
  status       text not null default 'queued'
               check (status in ('queued', 'running', 'done', 'error')),
  trigger      text not null default 'manual'
               check (trigger in ('manual', 'cron', 'scan')),
  pages_total  int not null default 0,
  pages_done   int not null default 0,
  score_access int,
  score_render int,
  score_structure int,
  score_overall int,
  started_at   timestamptz,
  finished_at  timestamptz,
  error        text,
  created_at   timestamptz not null default now()
);

-- Per-page results within a run
create table if not exists audit_pages (
  id            uuid primary key default gen_random_uuid(),
  run_id        uuid not null references audit_runs(id) on delete cascade,
  site_id       uuid not null references audit_sites(id) on delete cascade,
  url           text not null,
  rank          int,
  http_status   int,
  ttfb_ms       int,
  static_pct    real,
  framework     text,
  score_access  int,
  score_render  int,
  score_structure int,
  score_readiness int,
  raw_html_hash text,
  fetched_at    timestamptz not null default now()
);

-- Individual check results
create table if not exists audit_checks (
  id               uuid primary key default gen_random_uuid(),
  page_id          uuid references audit_pages(id) on delete cascade,
  run_id           uuid not null references audit_runs(id) on delete cascade,
  site_id          uuid not null references audit_sites(id) on delete cascade,
  check_id         text not null,
  status           text not null default 'unknown'
                   check (status in ('pass', 'warn', 'fail', 'unknown')),
  severity         text not null default 'medium'
                   check (severity in ('critical', 'high', 'medium', 'low')),
  evidence         jsonb,
  artefact         jsonb,
  recommendation_id uuid references recommendations(id) on delete set null,
  created_at       timestamptz not null default now()
);

-- Indexes
create index if not exists idx_audit_sites_owner on audit_sites(owner_id);
create index if not exists idx_audit_runs_site on audit_runs(site_id, created_at desc);
create index if not exists idx_audit_runs_status on audit_runs(status) where status = 'queued';
create index if not exists idx_audit_pages_run on audit_pages(run_id);
create index if not exists idx_audit_checks_run on audit_checks(run_id);
create index if not exists idx_audit_checks_page on audit_checks(page_id);

-- RLS
alter table audit_sites enable row level security;
alter table audit_runs enable row level security;
alter table audit_pages enable row level security;
alter table audit_checks enable row level security;

create policy "Users see own audit sites"
  on audit_sites for select
  using (owner_id = auth.uid());

create policy "Users insert own audit sites"
  on audit_sites for insert
  with check (owner_id = auth.uid());

create policy "Users see own audit runs"
  on audit_runs for select
  using (site_id in (select id from audit_sites where owner_id = auth.uid()));

create policy "Users see own audit pages"
  on audit_pages for select
  using (site_id in (select id from audit_sites where owner_id = auth.uid()));

create policy "Users see own audit checks"
  on audit_checks for select
  using (site_id in (select id from audit_sites where owner_id = auth.uid()));
