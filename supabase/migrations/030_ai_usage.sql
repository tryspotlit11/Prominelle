-- 030: AI agent messages per account per month (23 Dec 2026)
--
-- The plans sell a monthly number of AI agent messages (lib/plans.ts
-- agentMessages). Ask AI keeps its chat in the browser, so nothing counted
-- them; the only cap was 40 an hour, in memory. One row per account per
-- month. Only the server reads or writes it (service role).

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  month date not null,
  agent_messages integer not null default 0 check (agent_messages >= 0),
  primary key (user_id, month)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Takes one message if the month still has room (p_limit null = no limit).
-- Returns the new count, or -1 when the limit is reached. One statement, so
-- two messages sent at once can't both take the last one.
create or replace function public.take_agent_message(p_user_id uuid, p_month date, p_limit integer)
returns integer
language sql
security definer
set search_path = ''
as $$
  with taken as (
    insert into public.ai_usage as u (user_id, month, agent_messages)
    select p_user_id, p_month, 1
    where p_limit is null or p_limit > 0
    on conflict (user_id, month) do update
      set agent_messages = u.agent_messages + 1
      where p_limit is null or u.agent_messages < p_limit
    returning u.agent_messages
  )
  select coalesce((select agent_messages from taken), -1);
$$;

-- Gives the message back when the AI failed to answer.
create or replace function public.return_agent_message(p_user_id uuid, p_month date)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_usage
  set agent_messages = greatest(0, agent_messages - 1)
  where user_id = p_user_id and month = p_month;
$$;

revoke execute on function public.take_agent_message(uuid, date, integer) from public, anon, authenticated;
revoke execute on function public.return_agent_message(uuid, date) from public, anon, authenticated;
grant execute on function public.take_agent_message(uuid, date, integer) to service_role;
grant execute on function public.return_agent_message(uuid, date) to service_role;
