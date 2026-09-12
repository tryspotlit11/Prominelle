-- ReachRadar v6: Repeat variance stats column
-- Stores per-question repeat-run statistics (mentionRate, positionSpread, confidence).
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE scans ADD COLUMN IF NOT EXISTS repeat_stats jsonb;
