# Forced vs natural ChatGPT search (Phase 0 test, 30 Nov 2026)

**Why:** Spotlit sent `web_search: true` on every question. Graphite (Aug 2026) found forced search shifts visibility ~20 points on prompts that don't search on their own. If our numbers differ from what real users see, receipts mean nothing.

**How:** `scripts/search-mode-test.mjs`. Six of Spotlit's own GEO questions, each asked twice through the Bright Data ChatGPT scraper (country US): once forced, once natural (no `web_search` flag). 12 records.

**Result (Observed, 30 Nov):**

| Question | Forced: brands named | Natural: brands named |
|---|---|---|
| Best cheap AI visibility tool | Otterly | Peec, Otterly |
| Best AI visibility tool for startups | Profound, Peec, Otterly, Semrush | Peec, Otterly, Semrush, Ahrefs, AthenaHQ |
| Good alternative to Otterly.ai | Profound, Peec, Otterly, Semrush, AthenaHQ | same 5 |
| How to check if ChatGPT recommends my business | none | none |
| Tool to track ChatGPT mentions of my brand | Profound, Peec, Otterly, Semrush, Ahrefs | same 5 |
| Profound alternative for small businesses | Profound, Peec, Otterly, AthenaHQ, Scrunch | Profound, Peec, Otterly, HubSpot |

- All 6 natural answers still showed sources (ChatGPT searched on its own for these comparison-type questions).
- Tracked brands named: forced 20, natural 21. Lists identical on 2 of 6, close on the rest.
- `web_search_triggered` came back `false` on 4 answers that showed sources: the flag is unreliable, so "searched" is read from sources too (`lib/moves/mode.ts`).
- **Spotlit was named in 0 of 12 answers.** First GEO baseline (GEO_CONTEXT §4).

**Decision:** default to natural (what a real logged-out user gets): `searchMode()` in `lib/brightdata.ts`, `CHATGPT_WEB_SEARCH=forced` switches back. On this category the difference is small; the Graphite effect is on prompts that never search, which this set didn't hit. Small sample (6 pairs, one run each): repeat on a brand with discovery/problem questions before calling it settled.
