alter table public.moves add column if not exists outreach jsonb;

-- A removed report still consumed a scan. Keep only the quota metadata.
create table if not exists public.deleted_scan_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null
);
create index if not exists deleted_scan_usage_user_period_idx on public.deleted_scan_usage (user_id, created_at);
alter table public.deleted_scan_usage enable row level security;
grant select, insert on public.deleted_scan_usage to service_role;

create or replace function public.count_scan_usage(p_user_id uuid, p_period_start timestamptz)
returns bigint
language sql
stable
set search_path = ''
as $$
  select (select count(*) from public.scans where user_id = p_user_id and created_at >= p_period_start)
       + (select count(*) from public.deleted_scan_usage where user_id = p_user_id and created_at >= p_period_start);
$$;

revoke execute on function public.count_scan_usage(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.count_scan_usage(uuid, timestamptz) to service_role;

-- Deleting only the client would leave scans visible through the legacy
-- owner/domain reads, and a queued scan could recreate the brand.
create or replace function public.delete_tracked_brand(p_owner_id uuid, p_client_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  brand_domain text;
begin
  select c.domain into brand_domain
  from public.clients c
  where c.id = p_client_id and c.owner_id = p_owner_id
  for update;
  if not found then
    return 'missing';
  end if;

  perform 1 from public.scan_jobs j
  where j.user_id = p_owner_id and j.domain = brand_domain
  for update;
  if exists (
    select 1 from public.scan_jobs j
    where j.user_id = p_owner_id and j.domain = brand_domain
      and j.status = 'finishing' and j.updated_at > now() - interval '5 minutes'
  ) then
    return 'busy';
  end if;

  perform 1 from public.moves m
  where m.owner_id = p_owner_id and m.domain = brand_domain
  for update;
  if exists (
    select 1 from public.moves m
    where m.owner_id = p_owner_id and m.domain = brand_domain
      and m.outreach is not null and m.outreach->>'sentAt' is null
      and (m.outreach->>'attemptedAt')::timestamptz > now() - interval '2 minutes'
  ) then
    return 'busy';
  end if;

  delete from public.scan_jobs where user_id = p_owner_id and domain = brand_domain;
  delete from public.hub_logs where owner_id = p_owner_id and domain = brand_domain;
  delete from public.moves where owner_id = p_owner_id and domain = brand_domain;
  with removed_scans as (
    delete from public.scans
    where user_id = p_owner_id and (client_id = p_client_id or (client_id is null and domain = brand_domain))
    returning user_id, created_at
  )
  insert into public.deleted_scan_usage (user_id, created_at)
  select user_id, created_at from removed_scans;
  delete from public.clients where id = p_client_id and owner_id = p_owner_id;
  return 'deleted';
end;
$$;

revoke execute on function public.delete_tracked_brand(uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_tracked_brand(uuid, uuid) to service_role;
