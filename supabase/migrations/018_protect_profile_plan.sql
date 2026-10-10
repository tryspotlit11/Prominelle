-- Only the server may change a user's plan.
--
-- The "profiles are ownable" policy lets a signed-in user write their own
-- profile row (names, white-label settings) with the public key. Without
-- this guard that includes `plan`: anyone could make themselves Pro from the
-- browser console. Plans are set by the billing webhook through the service
-- role, which this trigger lets through.
--
-- Applied to the live project on 11 Oct 2026 via the Supabase connector.

create or replace function public.protect_profile_plan()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plan := 'free';
    elsif new.plan is distinct from old.plan then
      raise exception 'plan can only be changed by billing'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_plan on public.profiles;
create trigger protect_profile_plan
  before insert or update on public.profiles
  for each row execute function public.protect_profile_plan();
