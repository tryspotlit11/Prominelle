-- ReachRadar v13: plan source-of-truth + the client (subject) model
--
-- Fixes two things at once:
--   1. profiles.plan never existed, so getFixUsage() always fell back to
--      "free" and every paying user was metered at limit 1.
--   2. scans.user_id conflated identity (who ran it) with subject (whose
--      brand it is). Agency mode is exactly the case where those diverge.
--
-- Run this in Supabase Dashboard > SQL Editor

-- ── 1 · Plan source of truth ───────────────────────────────────────────
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free';

-- Constraint added separately so re-running is safe.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_plan_check'
  ) THEN
    ALTER TABLE profiles
      ADD CONSTRAINT profiles_plan_check
      CHECK (plan IN ('free', 'pro', 'team'));
  END IF;
END $$;

-- ── 2 · Clients (subjects) ─────────────────────────────────────────────
-- A client is a brand someone tracks. One identity may own many.
CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  domain text NOT NULL,
  display_name text,
  brand_name text,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'archived')),
  tracking_enabled boolean NOT NULL DEFAULT false,
  last_rescan_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, domain)
);

CREATE INDEX IF NOT EXISTS clients_owner_idx ON public.clients (owner_id);
CREATE INDEX IF NOT EXISTS clients_tracking_idx
  ON public.clients (tracking_enabled, last_rescan_at)
  WHERE tracking_enabled = true;

DROP TRIGGER IF EXISTS set_clients_updated_at ON public.clients;
CREATE TRIGGER set_clients_updated_at
BEFORE UPDATE ON public.clients
FOR EACH ROW
EXECUTE PROCEDURE public.set_current_timestamp_updated_at();

-- ── 3 · Link scans to their subject ────────────────────────────────────
-- user_id stays as the owner; client_id is additive and nullable, so no
-- existing read path breaks.
ALTER TABLE public.scans
  ADD COLUMN IF NOT EXISTS client_id uuid
  REFERENCES public.clients (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS scans_client_idx ON public.scans (client_id);

-- ── 4 · Backfill: one client per distinct (user_id, domain) ────────────
INSERT INTO public.clients (owner_id, domain, brand_name, tracking_enabled)
SELECT DISTINCT ON (s.user_id, s.domain)
  s.user_id,
  s.domain,
  s.business_name,
  false
FROM public.scans s
WHERE s.user_id IS NOT NULL
  AND s.domain IS NOT NULL
  AND s.domain <> ''
ORDER BY s.user_id, s.domain, s.created_at DESC
ON CONFLICT (owner_id, domain) DO NOTHING;

UPDATE public.scans s
SET client_id = c.id
FROM public.clients c
WHERE s.user_id = c.owner_id
  AND s.domain = c.domain
  AND s.client_id IS NULL;

-- ── 5 · RLS, matching the 011 owner-policy pattern ─────────────────────
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clients_owner_select ON public.clients;
CREATE POLICY clients_owner_select ON public.clients
  FOR SELECT USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS clients_owner_insert ON public.clients;
CREATE POLICY clients_owner_insert ON public.clients
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS clients_owner_update ON public.clients;
CREATE POLICY clients_owner_update ON public.clients
  FOR UPDATE USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS clients_owner_delete ON public.clients;
CREATE POLICY clients_owner_delete ON public.clients
  FOR DELETE USING (auth.uid() = owner_id);
