-- Policy and index cleanup from the Supabase performance advisor (11 Oct 2026).
--
-- 1. experiments and recommendations each had two identical sets of owner
--    policies (the "Users can …" set from an early migration and the
--    *_owner_* set from 011). Postgres ran both on every query. The
--    duplicates are dropped; the rules themselves are unchanged.
-- 2. Every owner policy now calls (select auth.uid()) instead of auth.uid(),
--    so the user id is read once per query rather than once per row.
-- 3. Foreign keys the advisor flagged get covering indexes.
--
-- Same access rules before and after: a user sees and changes only their
-- own rows. Applied to the live project via the Supabase connector.

-- experiments
drop policy if exists "Users can insert own experiments" on public.experiments;
drop policy if exists "Users can update own experiments" on public.experiments;
drop policy if exists "Users can view own experiments" on public.experiments;
drop policy if exists experiments_owner_select on public.experiments;
drop policy if exists experiments_owner_insert on public.experiments;
drop policy if exists experiments_owner_update on public.experiments;
drop policy if exists experiments_owner_delete on public.experiments;
create policy experiments_owner_select on public.experiments for select using ((select auth.uid()) = user_id);
create policy experiments_owner_insert on public.experiments for insert with check ((select auth.uid()) = user_id);
create policy experiments_owner_update on public.experiments for update using ((select auth.uid()) = user_id);
create policy experiments_owner_delete on public.experiments for delete using ((select auth.uid()) = user_id);

-- recommendations
drop policy if exists "Users can insert own recommendations" on public.recommendations;
drop policy if exists "Users can update own recommendations" on public.recommendations;
drop policy if exists "Users can view own recommendations" on public.recommendations;
drop policy if exists recommendations_owner_select on public.recommendations;
drop policy if exists recommendations_owner_insert on public.recommendations;
drop policy if exists recommendations_owner_update on public.recommendations;
drop policy if exists recommendations_owner_delete on public.recommendations;
create policy recommendations_owner_select on public.recommendations for select using ((select auth.uid()) = user_id);
create policy recommendations_owner_insert on public.recommendations for insert with check ((select auth.uid()) = user_id);
create policy recommendations_owner_update on public.recommendations for update using ((select auth.uid()) = user_id);
create policy recommendations_owner_delete on public.recommendations for delete using ((select auth.uid()) = user_id);

-- clients
drop policy if exists clients_owner_select on public.clients;
drop policy if exists clients_owner_insert on public.clients;
drop policy if exists clients_owner_update on public.clients;
drop policy if exists clients_owner_delete on public.clients;
create policy clients_owner_select on public.clients for select using ((select auth.uid()) = owner_id);
create policy clients_owner_insert on public.clients for insert with check ((select auth.uid()) = owner_id);
create policy clients_owner_update on public.clients for update using ((select auth.uid()) = owner_id);
create policy clients_owner_delete on public.clients for delete using ((select auth.uid()) = owner_id);

-- rescan_runs
drop policy if exists rescan_runs_owner_select on public.rescan_runs;
create policy rescan_runs_owner_select on public.rescan_runs for select using ((select auth.uid()) = user_id);

-- audit
drop policy if exists "Users see own audit sites" on public.audit_sites;
drop policy if exists "Users insert own audit sites" on public.audit_sites;
create policy "Users see own audit sites" on public.audit_sites for select using (owner_id = (select auth.uid()));
create policy "Users insert own audit sites" on public.audit_sites for insert with check (owner_id = (select auth.uid()));

drop policy if exists "Users see own audit runs" on public.audit_runs;
create policy "Users see own audit runs" on public.audit_runs for select
  using (site_id in (select id from public.audit_sites where owner_id = (select auth.uid())));
drop policy if exists "Users see own audit pages" on public.audit_pages;
create policy "Users see own audit pages" on public.audit_pages for select
  using (site_id in (select id from public.audit_sites where owner_id = (select auth.uid())));
drop policy if exists "Users see own audit checks" on public.audit_checks;
create policy "Users see own audit checks" on public.audit_checks for select
  using (site_id in (select id from public.audit_sites where owner_id = (select auth.uid())));
drop policy if exists "Users see own audit queries" on public.audit_queries;
create policy "Users see own audit queries" on public.audit_queries for select
  using (site_id in (select id from public.audit_sites where owner_id = (select auth.uid())));

-- feature_interest
drop policy if exists "feature_interest_insert" on public.feature_interest;
drop policy if exists "feature_interest_select" on public.feature_interest;
create policy "feature_interest_insert" on public.feature_interest for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "feature_interest_select" on public.feature_interest for select to authenticated using ((select auth.uid()) = user_id);

-- covering indexes for foreign keys
create index if not exists idx_audit_checks_recommendation on public.audit_checks (recommendation_id);
create index if not exists idx_audit_checks_site on public.audit_checks (site_id);
create index if not exists idx_audit_pages_site on public.audit_pages (site_id);
create index if not exists idx_experiments_scan_before on public.experiments (scan_id_before);
create index if not exists idx_experiments_scan_after on public.experiments (scan_id_after);
create index if not exists idx_recommendations_scan_before on public.recommendations (scan_id_before);
create index if not exists idx_recommendations_scan_after on public.recommendations (scan_id_after);
create index if not exists idx_rescan_runs_scan on public.rescan_runs (scan_id);
create index if not exists idx_rescan_runs_user on public.rescan_runs (user_id);
