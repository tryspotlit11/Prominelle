-- ReachRadar v7: Delta column for scan-over-scan comparison
-- Stores source/question delta between current and previous scan.
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE scans ADD COLUMN IF NOT EXISTS delta jsonb;
