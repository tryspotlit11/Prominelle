# Two-persona test of the app (1 Oct 2026)

The founder asked for a test of the whole app by two mindsets, then fixes for what they found. Claude ran it in the local app (signed in as the founder's test account, brand Peec AI, 9 brands in the account). The scan flow was tested signed out with glossier.com, up to the account step.

- **A:** a senior agency lead who runs AI visibility for many client brands.
- **B:** a non-technical brand owner who doesn't know what AI visibility is.

## What they said

**A (agency):**
- "Each page shows a different company." Visibility showed Peec AI, Site audit showed tryprofound.com, and Recommendations mixed all 9 brands.
- "You tell me to get listed on Semrush, Ahrefs, Frase and Nightwatch. Those are my competitors' own sites." Recommendations also repeated the same fix many times, and put schema/llms.txt first, which have weak evidence.
- "The visibility map is wrong." The axis ran to 150%, so a brand at 63% was labelled "Invisible".
- "Otterly and OtterlyAI are one company." Profound had no logo, and its own site was tagged "Mentions you".
- "Scan history says #1 of 6, Overview says #1 of 21. Which one is true?"
- Liked: the answer view (chat layout, logos, pages read), the comparison table, gap scores, and the honest "predicted" label on fan-outs.
- Still missing: managing competitors and aliases, real ChatGPT/Perplexity data, sentiment, and daily tracking.

**B (brand owner):**
- The scan suggested products as competitors ("Dior Forever Skin Bronzer", "Gisou Lip Oil"), and some logos were blank white squares.
- "You're #1, but average rank #4.4?" That read as a contradiction.
- Did not understand the words "Fan-outs" and "JSON-LD <head>".
- A banner on every page said "Showing Peec AI, your most recently scanned brand…" while the switcher said "All brands".
- The Prompts table squeezed the question to "best ai search …", and a pill overlapped the logos.
- The Recommendations list had 40+ items and no way to remove the irrelevant ones.
- The "Start here" card pushed the menu off a short screen.
- "1 times" and "2 time(s)" read as sloppy.

## What was built (same day)

| Finding | Fix |
|---|---|
| Different brand per page | `lib/focus-brand.ts`: one rule everywhere (switcher pick, else latest scanned brand, else first). The switcher shows that brand, and the banner is removed. Site audit, Recommendations and Fix results use it. |
| Bad recommendations | `lib/worklist.ts`: one brand only, duplicates merged, rivals' own sites dropped, ordered by impact (gap score first, schema/llms.txt last). Each fix has a High/Medium/Low label, a "Not relevant" button, and only the top 8 show at first. The Overview "next fix" uses the same order. |
| Gap score ignored how reachable a site is | The score is now weighted by site kind: lists 1.0, reviews 0.95, communities 0.9, reference 0.7, news/other 0.6. |
| Visibility map | The axis is capped at 100%, so the quadrants are correct. |
| Duplicate brands, missing logos | Discovered brands are merged by name. Domains now match "try/get/use + name" and "name + AI/HQ" (tryprofound.com ↔ Profound), which also tags rival sites as Competitor. |
| Conflicting ranks | Scan history ranks by visibility rate among all brands, the same rule as Overview. The score hint explains the 0–100 score. |
| Jargon | "Average rank" → "Average position". "Fan-outs" → "AI searches" (page and nav). Fan-out intent tags are in plain words. Plurals fixed. |
| Layout | The Prompts and Latest answers tables have fixed column widths and fit at 1280 px. Logo stacks no longer overlap. The AI Radar core is clear of blips. Content types is a list that fits a half-width card. Start here is collapsed to the next step. Ranks no longer count up from #0. |
| Scan flow products | `app/api/scan/preview`: names are cut to the maker when the website names it ("Dior Forever Skin Bronzer" + dior.com → "Dior"). The stale "free plan" copy is fixed. |
| Tab titles | Every app page has its own title. |

## Not done (open)

- Competitor management (add/remove/alias, "Add as competitor" from an answer) needs a DB table.
- Real-engine data, sentiment and daily runs are the engine phase.
- Blank white logos in the scan flow were not investigated (favicon proxy).
- The scan-flow questions still compare two rivals ("A vs B"). This is intentional: it is an unbranded test of whether AI brings you up.
