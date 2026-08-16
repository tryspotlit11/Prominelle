-- ReachRadar v2: Gemini Grounding schema
-- Run this in Supabase Dashboard > SQL Editor

-- Drop old columns if they exist (from v1 multi-model approach)
ALTER TABLE scans DROP COLUMN IF EXISTS share_of_voice;
ALTER TABLE scans DROP COLUMN IF EXISTS models_used;
ALTER TABLE scans DROP COLUMN IF EXISTS models_failed;
ALTER TABLE scans DROP COLUMN IF EXISTS total_calls;
ALTER TABLE scans DROP COLUMN IF EXISTS failed_calls;
ALTER TABLE scans DROP COLUMN IF EXISTS results;

-- Add new columns for grounding-based scans
ALTER TABLE scans ADD COLUMN IF NOT EXISTS domain text;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS competitor_scores jsonb DEFAULT '{}';
ALTER TABLE scans ADD COLUMN IF NOT EXISTS rank integer DEFAULT 0;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS total_in_category integer DEFAULT 0;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS source_list jsonb DEFAULT '[]';
ALTER TABLE scans ADD COLUMN IF NOT EXISTS gaps jsonb DEFAULT '[]';
ALTER TABLE scans ADD COLUMN IF NOT EXISTS fan_out_queries jsonb DEFAULT '[]';
ALTER TABLE scans ADD COLUMN IF NOT EXISTS questions jsonb DEFAULT '[]';

-- Create category cache table
CREATE TABLE IF NOT EXISTS category_cache (
  category text PRIMARY KEY,
  source_list jsonb DEFAULT '[]',
  fan_out_queries jsonb DEFAULT '[]',
  responses jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Index for fast cache lookups
CREATE INDEX IF NOT EXISTS idx_category_cache_created ON category_cache(created_at DESC);

-- Index for domain-based lookups
CREATE INDEX IF NOT EXISTS idx_scans_domain ON scans(domain);
