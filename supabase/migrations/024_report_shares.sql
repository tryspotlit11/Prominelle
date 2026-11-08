-- Spotlit v24: public share links for one scan's report (bet P2, 9 Nov 2026).
--
-- The owner presses "Share report" on the Overview: this stores a random,
-- unguessable token for that scan, and tryspotlit.com/s/<token> shows the
-- report read-only to anyone with the link (no login, not indexed). Turning
-- the link off deletes the row, so the old link stops working at once; a new
-- share gets a new token.
--
--   token      32+ random url-safe characters (the whole secret)
--   scan_id    the one scan shown; one live link per scan
--   views      how often the public page was opened (outreach check)
--
-- The public page reads by token on the server with the service role. No
-- anon policy exists: the table is never readable from the browser.

create table if not exists public.report_shares (
  token text primary key check (char_length(token) >= 22),
  scan_id uuid not null unique references public.scans (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  views integer not null default 0,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists report_shares_owner_idx on public.report_shares (owner_id);

alter table public.report_shares enable row level security;

drop policy if exists report_shares_owner_select on public.report_shares;
drop policy if exists report_shares_owner_insert on public.report_shares;
drop policy if exists report_shares_owner_delete on public.report_shares;
create policy report_shares_owner_select on public.report_shares for select using ((select auth.uid()) = owner_id);
create policy report_shares_owner_insert on public.report_shares for insert with check (
  (select auth.uid()) = owner_id
  and exists (select 1 from public.scans s where s.id = scan_id and s.user_id = (select auth.uid()))
);
create policy report_shares_owner_delete on public.report_shares for delete using ((select auth.uid()) = owner_id);

/* Counted from the public page (service role), in one statement. */
create or replace function public.count_report_share_view(share_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.report_shares
     set views = views + 1, last_viewed_at = now()
   where token = share_token;
$$;

revoke all on function public.count_report_share_view(text) from public, anon, authenticated;
grant execute on function public.count_report_share_view(text) to service_role;
