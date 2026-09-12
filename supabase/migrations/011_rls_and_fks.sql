-- ReachRadar v11: RLS + owner policies + foreign keys on outcome columns
-- Closes cross-tenant read/write on recommendations and experiments.
-- Run this in Supabase Dashboard > SQL Editor

-- ── Row Level Security ─────────────────────────────────────────────────
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;

-- Owner-only policies: authenticated users see/modify only their own rows.
-- The admin client bypasses RLS, so application code still works;
-- these are the backstop for any path that accidentally uses the anon client.
CREATE POLICY recommendations_owner_select ON recommendations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY recommendations_owner_insert ON recommendations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY recommendations_owner_update ON recommendations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY recommendations_owner_delete ON recommendations
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY experiments_owner_select ON experiments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY experiments_owner_insert ON experiments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY experiments_owner_update ON experiments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY experiments_owner_delete ON experiments
  FOR DELETE USING (auth.uid() = user_id);

-- ── Foreign keys on outcome scan references ────────────────────────────
-- scan_id on recommendations already references the generating scan,
-- but scan_id_before / scan_id_after were bare uuids.
ALTER TABLE recommendations
  ADD CONSTRAINT fk_rec_scan_before
    FOREIGN KEY (scan_id_before) REFERENCES scans(id) ON DELETE SET NULL;

ALTER TABLE recommendations
  ADD CONSTRAINT fk_rec_scan_after
    FOREIGN KEY (scan_id_after) REFERENCES scans(id) ON DELETE SET NULL;

ALTER TABLE experiments
  ADD CONSTRAINT fk_exp_scan_before
    FOREIGN KEY (scan_id_before) REFERENCES scans(id) ON DELETE SET NULL;

ALTER TABLE experiments
  ADD CONSTRAINT fk_exp_scan_after
    FOREIGN KEY (scan_id_after) REFERENCES scans(id) ON DELETE SET NULL;
