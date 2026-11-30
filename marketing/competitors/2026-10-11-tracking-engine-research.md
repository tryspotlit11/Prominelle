# Tracking engine: how we work today vs competitors (11 Oct 2026)

_Builds on [engine research, 28 Sep](2026-09-28-engine-research.md) and §6 of `docs/context/PRODUCT_CONTEXT.md`. Prices are from public pricing pages and third-party reviews; check them again before relying on them._

## How our tracking works today (code, 11 Oct)

1. **First scan:**
   - Gemini reads the site.
   - We write 7 template questions + 1 about the brand (`lib/prompts.ts`).
   - The person can edit or add, up to 10 (`lib/scan-setup.ts`).
   - The set is frozen in `scans.prompt_set`, together with country and language.
2. **Each scan** asks every question once in the real ChatGPT app (Bright Data, logged out, web search on). That is about 8 answers and 8 credits. A missing answer is left out, never counted as "not named".
3. **Tracking:**
   - It is a per-brand switch (`clients.tracking_enabled`).
   - Vercel cron runs daily at 06:00 UTC. It finishes open jobs, then starts up to **5** rescans of brands whose last rescan is ≥7 days old, oldest first.
   - The free plan gets 1 brand, and only while the person was active in the last 30 days.
   - A rescan is a background job. It is scored, saved and emailed on the **next** daily run.
4. **Must-know weaknesses:**
   - **Sample size:** ~8 answers a week means one answer moves visibility by ~12 points.
   - **Frozen prompts:** there is no way to add, edit or archive a prompt after the first scan.
   - **Cross-user leak:** `getPromptSetForDomain` reads the frozen set by domain across *all* users.
   - **Capacity:** only 5 rescans start per day.
   - **Matching:** brands are found by name in the text. There is no stored competitor list and no aliases.

## Competitors (public pages)

| | Prompts | Engines | How often | Entry price |
|---|---|---|---|---|
| RadarKit | 15 / 50 / 100 | 6, all plans (real UI) | 72 h on Lite, daily above; Enterprise daily or weekly | $29 / $79 / $139 |
| Profound | 50 (1,500 answers/mo) / 100 | ChatGPT only, then 3, then up to 10 | daily | $99 / $399 |
| Peec | 25–50 / 100–150 / 300+ | 3 of 6 | daily | ~€89 / €199 |

Sources: [RadarKit pricing](https://radarkit.ai/pricing), [Profound (Shelby AI)](https://www.shelby-ai.com/pricing/profound/), [Profound (Dupple)](https://dupple.com/learn/profound-review), [Peec pricing](https://www.peec.ai/pricing), [Peec agency (Trakkr)](https://trakkr.ai/reviews/peec-review/agency).

**What makes their numbers trustworthy is volume, not magic:**
- one answer per prompt per engine per day, but 25–100+ prompts grouped by topic
- monthly numbers are the average of ~750–3,000 answers
- answers come from the real browser UI
- answers are stored once and labelled on read
- competitors and aliases are keyed by domain
- failed runs are not counted
- prompts are suggested from the site, confirmed by the user, and editable later (topics, add/archive)

Profound found that 1 run a day lands within ~2 points of 10 runs a day, and research found that rewording a prompt moves results more than re-running it. So **more prompts beat more repeats**.

## Cost for us (Bright Data: 5,000 free a month, then ~$1.50 per 1k)

| Setup per brand | Answers / month | Cost / month |
|---|---|---|
| Today: 8 prompts, weekly | ~35 | free (~140 brands fit the free tier) |
| 25 prompts, weekly | ~108 | free for ~45 brands, then ~$0.16/brand |
| 50 prompts, daily (Profound Starter level) | ~1,500 | ~$2.25/brand |

## Proposal (Open, founder to approve)

1. **25 prompts per brand, weekly, in 4–5 topics.**
   - Suggested from the site, the competitors and the question types; confirmed at setup.
   - Editable later (add, archive) without breaking history: the history keys stay per prompt.
   - This is the biggest accuracy gain for ~$0.
2. **Competitor list + aliases**, keyed by domain:
   - suggestions come from "Found in answers"
   - the match uses name, aliases and domain
3. **Honest numbers:**
   - visibility as a 4-week rolling rate, with "± noise" from the history
   - completeness shown ("24 of 25 answered")
   - unanswered prompts retried once the next day
4. **Fix the cross-user prompt leak** (scope the frozen set to the owner).
5. **Raise cron capacity:** start every due rescan (jobs don't wait), not 5 a day.
6. **Later:**
   - paid plans: daily on 50 prompts
   - Perplexity and Google AI Mode through the same Bright Data pipeline
