-- Feature interest — records which users want early access to which feature.
-- Used to prioritise what gets built next, not to gate anything.

CREATE TABLE IF NOT EXISTS feature_interest (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT        NOT NULL,
  feature    TEXT        NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, feature)
);

ALTER TABLE feature_interest ENABLE ROW LEVEL SECURITY;

-- Users can only insert/read their own rows.
CREATE POLICY "feature_interest_insert"
  ON feature_interest FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "feature_interest_select"
  ON feature_interest FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
