-- Spotlit v21: each tracked brand keeps its own competitor list and its
-- confirmed brand details.
--
-- Before this, a weekly rescan had no setup: it re-read the brand from the
-- site and took competitors from whatever that week's ChatGPT answer named,
-- so the rival set (and every trend against it) could change week to week.
-- Now the list the person confirmed is stored per brand, editable in
-- Competitors -> Manage, with aliases ("Rothys" for "Rothy's").
--
--   competitors  [{ "name": "...", "domain": "...", "aliases": ["..."] }]
--   brand        the confirmed brand (name, what it sells, audience …)
--
-- Both live on clients, which already has owner-only RLS.
--
-- No backfill on purpose: scans from before the real-ChatGPT engine carry
-- junk rivals ("GPT", "LLMs", "Engine Optimization"). An empty list is
-- filled by the brand's next scan (lib/scan-engine.ts) or by the person.

alter table public.clients
  add column if not exists competitors jsonb not null default '[]'::jsonb,
  add column if not exists brand jsonb;
