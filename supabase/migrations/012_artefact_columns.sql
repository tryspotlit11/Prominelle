-- ReachRadar v12: Artefact columns on recommendations
-- Each recommendation can carry a generated fix artefact (JSON-LD, robots.txt, etc.)
-- Run this in Supabase Dashboard > SQL Editor

ALTER TABLE recommendations ADD COLUMN IF NOT EXISTS artefact_type text;
ALTER TABLE recommendations ADD COLUMN IF NOT EXISTS artefact jsonb;
