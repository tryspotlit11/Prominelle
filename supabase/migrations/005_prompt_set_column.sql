-- ReachRadar v5: Prompt set freeze column
-- Stores the frozen question set per domain so trend lines are honest.
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE scans ADD COLUMN IF NOT EXISTS prompt_set jsonb;
