-- ReachRadar v14: rescan run log
--
-- A "weekly tracking" feature with no visible history is indistinguishable
-- from one that is broken — which is exactly how the missing schedule UI
-- went unnoticed. Every cron attempt is logged, including failures.
--
-- Run this in Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS public.rescan_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients (id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users (id) ON DELETE CASCADE,
  scan_id uuid REFERENCES public.scans (id) ON DELETE SET NULL,
  status text NOT NULL
    CHECK (status IN ('scanned', 'scanned_emailed', 'error', 'skipped')),
  score_delta integer,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rescan_runs_client_idx
  ON public.rescan_runs (client_id, created_at DESC);

ALTER TABLE public.rescan_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rescan_runs_owner_select ON public.rescan_runs;
CREATE POLICY rescan_runs_owner_select ON public.rescan_runs
  FOR SELECT USING (auth.uid() = user_id);
