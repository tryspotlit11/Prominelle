-- ReachRadar v8: Recommendations lifecycle + Outcome ledger
-- Playbooks become workflow items with states. Before/after score stamps.
-- Run this in Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  domain text NOT NULL,
  scan_id uuid NOT NULL,

  -- What to do
  source_domain text NOT NULL,
  action text NOT NULL,
  detail text,
  category text,

  -- Lifecycle
  status text NOT NULL DEFAULT 'suggested'
    CHECK (status IN ('suggested', 'todo', 'done', 'archived')),

  -- Outcome ledger: stamped when status moves to 'done'
  score_before integer,
  score_after integer,
  rank_before integer,
  rank_after integer,
  scan_id_before uuid,
  scan_id_after uuid,
  completed_at timestamptz,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recommendations_user_domain
  ON recommendations (user_id, domain);

CREATE INDEX IF NOT EXISTS idx_recommendations_status
  ON recommendations (status);
