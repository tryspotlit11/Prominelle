-- 031 · Allow the Growth plan (26 Dec 2026)
-- profiles_plan_check (migration 013) only knew free, pro and team, so
-- syncPlanFromPolar could not save "growth" after a $99 purchase.
-- Only widens the list: no existing row changes. Safe to run again.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_plan_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_plan_check
  CHECK (plan IN ('free', 'pro', 'growth', 'team'));
