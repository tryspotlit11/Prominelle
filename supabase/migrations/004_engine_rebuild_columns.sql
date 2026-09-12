-- ReachRadar v4: Engine rebuild columns
-- Adds storage for W1-W5 features: split scores, variants, diagnostics, cold-knowledge
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE scans ADD COLUMN IF NOT EXISTS noun_phrase text;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS broad_score integer DEFAULT 0;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS category_score integer DEFAULT 0;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS variants jsonb DEFAULT '[]';
ALTER TABLE scans ADD COLUMN IF NOT EXISTS diagnostics jsonb;
ALTER TABLE scans ADD COLUMN IF NOT EXISTS cold_knowledge jsonb;
