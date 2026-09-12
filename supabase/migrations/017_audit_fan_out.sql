-- ── Fan-out query mapping table ────────────────────────────────────────

create table if not exists audit_queries (
  id              uuid primary key default gen_random_uuid(),
  site_id         uuid not null references audit_sites(id) on delete cascade,
  parent_query    text not null,
  sub_queries     jsonb not null default '[]',
  gap_count       int not null default 0,
  covered_count   int not null default 0,
  created_at      timestamptz not null default now()
);

create index if not exists idx_audit_queries_site
  on audit_queries(site_id, created_at desc);

-- RLS
alter table audit_queries enable row level security;

create policy "Users see own audit queries"
  on audit_queries for select
  using (site_id in (select id from audit_sites where owner_id = auth.uid()));

-- Add score_content to audit_runs (already has score_render, score_structure)
alter table audit_runs add column if not exists score_content int;

-- Add score_content to audit_pages
alter table audit_pages add column if not exists score_content int;
