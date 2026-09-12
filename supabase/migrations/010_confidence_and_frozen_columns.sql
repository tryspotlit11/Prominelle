-- ReachRadar v10: Missing columns for prompt freeze + confidence
-- prompt_set_frozen: whether this scan used a previously frozen question set
-- overall_confidence: aggregate confidence score from repeat-run variance
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE scans ADD COLUMN IF NOT EXISTS prompt_set_frozen boolean DEFAULT false;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS overall_confidence integer DEFAULT 0;
