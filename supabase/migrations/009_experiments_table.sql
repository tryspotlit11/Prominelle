-- ReachRadar v9: Experiments data infrastructure
-- For structured before/after tests that become blog content.
-- Run this in Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  domain text NOT NULL,

  -- What was tested
  title text NOT NULL,
  hypothesis text NOT NULL,
  variable text NOT NULL,
  change_description text,

  -- State
  status text NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'baseline', 'running', 'complete', 'archived')),

  -- Before/after scan references
  scan_id_before uuid,
  scan_id_after uuid,
  score_before integer,
  score_after integer,
  rank_before integer,
  rank_after integer,

  -- Results
  result_summary text,
  result_data jsonb,

  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_experiments_user
  ON experiments (user_id);

CREATE INDEX IF NOT EXISTS idx_experiments_domain
  ON experiments (domain);
