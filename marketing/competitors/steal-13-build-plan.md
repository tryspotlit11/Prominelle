# The 13 Steals — Structured Build Plan

_Written 2026-08-19. Plan only — no code changes yet._

Source of the 13: `all-tiers-deep-dive.md`. Engine work referenced throughout: `engine-v2-plan.md`.

---

## Part 0 — Status audit first

Before planning, here is what is **already built**. Three of the thirteen are done, and one is partly done.

| # | Steal | Status | Evidence |
|---|---|---|---|
| 1 | Never ask users to write prompts | ✅ **DONE** | `lib/prompts.ts` generates from `lib/site.ts` + `lib/derive.ts`. ReachRadar has never asked for a prompt. |
| 2 | Soft paywall, `?feature=` in URL | ✅ **DONE** | `lib/plans.ts` — `upgradeUrl(feature)` → `/app/upgrade?feature=X`. The file's header comment already credits Trakkr. |
| 9 | Benefit-phrased nav | ✅ **DONE** | `components/app/AppChrome.tsx` — "Your visibility", "What AI says", "Where AI cites". |
| 13 | Store raw AI answer + search queries | ⚠️ **HALF** | `aiResponse` is stored per question. The **Tavily query text is not**. |
| 3 | Meter the fix as a countable unit | ❌ | `lib/plans.ts` meters `scansPerMonth`; `playbooks` is a boolean flag, not a count. |
| 4 | Credit model priced per engine | ❌ | Not applicable yet — one engine (Gemini + Tavily). |
| 5 | Citation delta tabs New/…/**Lost** | ❌ | The words exist in `lib/plans.ts` marketing copy only. No diffing code. |
| 6 | Category leaderboard "#28 of 504" | ❌ | `BrandRanking.tsx` ranks per-scan competitors, not a persistent category. |
| 7 | Personify the fix layer | ❌ | — |
| 8 | Loss framing in the headline | ⚠️ **PARTIAL** | `TheGap.tsx` / `Gatekeepers.tsx` gesture at it; the H1 does not commit. |
| 10 | Recommendation lifecycle | ❌ | `playbooks` is gated, has no state machine. |
| 11 | Crawlability check as each named bot | ❌ | `lib/site.ts` fetches once, as one agent. |
| 12 | Original experiments as content | ❌ | Marketing, not code. |

**So: 10 to build, and 3 of them are free copy changes.**

---

## Part 1 — The structural insight that orders everything

Look at what these five steals actually require:

- #5 Citation delta tabs (New / Increased / Stable / Decreased / **Lost**)
- #6 Category leaderboard with weekly deltas
- #10 Recommendation lifecycle (`suggested → todo → done`)
- The **outcome ledger** (our unclaimed wedge #2)
- Any honest trend line at all

**Every one of them is a comparison between two scans.** None of them is a feature you can build in isolation.

And a comparison between two scans is only meaningful if both scans asked **the same questions**. `engine-v2-plan.md` F1 measured the damage: four scans of the same domain, one hour apart, scored 48 / 61 / 53 / 48 — **13 points of swing with nothing about the brand having changed**, because `deriveBrandInfo()` regenerates the question set every run.

> **W3b — freezing the prompt set per domain — is the keystone.** It is one DB column (`prompt_set`, migration 005, already written). Until it lands, five of the thirteen steals are impossible and the dashboard trend line is plotting our own sampling noise.

Second structural note: **`lib/variants.ts` is not our wedge yet.** It generates five *different phrasings* of a question. That is exactly what LLMrefs does — averaging across different prompts. Our claim is the opposite: **the same question, asked repeatedly.** The file is 80% of the machinery; it needs a second mode, not a rewrite.

---

## Part 2 — The plan, in five phases

### Phase 0 · Finish the engine — *the keystone*

Nothing else is worth building on a number that moves 13 points on its own.

Follow `engine-v2-plan.md` build order (W5 → W4 → W1 → W2 → W3 → **W3b**). Total new API cost: zero.

**One addition to that plan, for steal #13:** while W1–W3 are being touched anyway, persist the Tavily query text alongside each answer. Otterly stores `webSearchQuery[]` on every `AiResponse` and it is the most valuable field they keep — it records *what the engine decided to search for*, which is the raw material for every later diagnosis. Adding it now costs one JSONB field; adding it later means re-running history.

| Work | File(s) | Cost |
|---|---|---|
| W5 · `brandPresent` 3-tier + competitor ≥2-answer threshold | `lib/citations.ts`, `lib/brands.ts` | free |
| W4 · bucket scoring, temperature 0 | `lib/scoring.ts`, `lib/gemini.ts` | free |
| W1 · deep site read | `lib/site.ts` | free HTTP |
| W2 · brand profile + `problems[]` | `lib/derive.ts` | same 1 call |
| W3 · 8 mixed-shape questions | `lib/prompts.ts` | no increase |
| **W3b · freeze prompt set per domain** | `lib/store.ts`, migration 005 | 1 column |
| **#13 · store Tavily query text** | `lib/tavily.ts`, `lib/store.ts` | 1 column |

**Exit test:** scan the same domain 4× in an hour. Score spread ≤3 points, and all four scans asked identical questions.

---

### Phase 1 · Free wins — *copy and one cheap check*

No engine dependency. Can be done in parallel with Phase 0 by anyone.

#### #8 · Loss framing in the H1
Knowatoa's headline is *"AI has cannibalized your website search traffic. Let's win back your most valuable visitors."* It is a P&L sentence, not a marketing-metrics sentence. `TheGap.tsx` already carries the argument; the H1 in `Hero.tsx` should carry the loss.

#### #7 · Personify the fix layer
"Sam researches, Connie writes" beats "automated content brief generation pipeline" at one-tenth the explanation cost — and it is free. Applies to `components/report/UnlockCta.tsx` and the `playbooks` surface. Give the scan agent and the fix agent names and a one-line job each.

> Small caution: names should be plainly labelled as features of ReachRadar, never presented as real staff members.

#### #11 · Crawlability check as each named bot
`lib/site.ts` already fetches the homepage. Fetch it **four more times** with `User-Agent` set to `ChatGPT-User`, `OAI-SearchBot`, `PerplexityBot`, `Googlebot`, plus parse `robots.txt`. Record `{agent, status, ok, errorReason}`.

Then the piece Otterly gets most value from: **static vs JS-rendered diff.** Compare raw HTML length against rendered text length. A large gap means "your React app is invisible to crawlers" — a concrete, alarming, *provable* finding on a free scan. Cheap to build, high perceived value, zero API credits.

| Work | File(s) | Cost |
|---|---|---|
| #8 loss-framed H1 | `components/sections/Hero.tsx` | free |
| #7 named agents | `UnlockCta.tsx`, playbook surface | free |
| #11 per-bot crawlability + static/JS diff | `lib/site.ts`, new report panel | free HTTP |

---

### Phase 2 · The differentiator — *same-prompt variance*

This is the one thing no competitor under $500/mo does. Evertune does it at 100× for enterprise; LLMrefs averages across *different* prompts, which is a different thing entirely.

**What changes:** `lib/variants.ts` gains a second mode. Today `generatePhrasings()` returns five *different* questions. Add a repeat mode that asks the **identical** question N times (N=3 free, N=5 paid) against the same retrieved sources.

**What it produces:** per question — `runCount`, `mentionRate`, `positionSpread`, and a placement `confidence`. Feeds a new `runs` JSONB column on `scans`.

**What the report shows:** never a bare number again.

> "You appeared in **3 of 5** runs — 60%, ±20%. Placement: **#4–10** in every run."

`lib/verdict.ts` already has a `confidence` concept to build on, and `ReportView.tsx` already references `variance` — the vocabulary is partly there.

**The claim this unlocks — and its precise wording:**

> *"We don't average different questions together. We ask the SAME question five times and show you how much the answer moves."*

Say **"nobody under $500/mo does this"**, never "nobody does this" — Evertune does, and citing them is stronger than pretending otherwise: *"Enterprise tools sample 100×. The $29 tools sample once. We bring that honesty to SMB pricing."*

| Work | File(s) | Cost |
|---|---|---|
| repeat-mode in variants | `lib/variants.ts` | N× answer calls (free tier N=3) |
| `runs` column + persistence | `lib/store.ts`, new migration | 1 column |
| confidence UI | `ReportView.tsx`, `QuestionAccordion.tsx` | free |
| Positioning copy | `Hero.tsx`, `app/pricing` | free |

---

### Phase 3 · History unlocks — *needs Phase 0 + two scans of one domain*

Now that scans are comparable, four things become possible at once.

#### #5 · Citation delta tabs
Diff the source list between the last two scans: **New / Increased / Stable / Decreased / Lost**, plus Top Winners / Top Losers with % delta.
`Lost` is the churn-killer — it is the only tab that generates an email a user opens.
Build in `lib/citations.ts` (a `diffSourceLists()` function) and `SourceTable.tsx`.

#### #10 · Recommendation lifecycle
Turn `playbooks` from a gated blob into a workflow. Otterly's exact model, and it is what makes a tool feel like software rather than a report:
- group: `general | off_page | on_page`
- state: `suggested → todo → archived → removed`
- status: `notStarted → inProgress → complete`

New `recommendations` table. This is also the precondition for #3.

#### The outcome ledger — *our unclaimed wedge #2*
When a recommendation moves to `complete`, stamp the current score, then stamp it again on the next scan. Store the pair.

This is the thing **nobody in the market ships.** Ahrefs' own documentation admits Brand Radar *"cannot prove whether one optimization directly produced the change."* Trakkr's proof numbers are labelled example data. Otterly has four case studies. Peec publishes none.

Every completed recommendation with a before/after pair is one row of proprietary data — the "Adversarial Outcome" data spine from `[[reachflow-reachradar-strategy]]`. It compounds; a dashboard does not.

#### Weekly re-scan + diff email
The delivery mechanism for all of the above, and the answer to the category's biggest complaint ("log in twice and never again").

| Work | File(s) | Cost |
|---|---|---|
| #5 source diffing + tabs | `lib/citations.ts`, `SourceTable.tsx` | free |
| #10 recommendations table + lifecycle | new migration, new lib, new page | free |
| outcome ledger | `recommendations` + `scans` join | free |
| weekly scan + diff email | cron + email | 1 scan/week/domain |

---

### Phase 4 · Monetisation shape

#### #3 · Meter the fix, not just the scan
Waikay's tiers are the market's clearest evidence: **$69.95 = 120 prompts + 30 Action Plans**, $199.95 = 360 + 90, $449.95 = 880 + 220. They productised *fixing* into a countable unit — because that is what the customer is actually buying. Five independent proofs across five price points say the same thing (Waikay, Writesonic, Bluefish, the Scrunch acquisition, Trakkr's entire positioning).

Change `lib/plans.ts`: add `fixesPerMonth` beside `scansPerMonth`. Free = 3 scans + **1 fix playbook**. Pro = unlimited scans + **20 fixes**. Team = **60 fixes**.

The free tier then hands over *one complete fix*, not a locked teaser. LLMrefs' free tier is one real keyword and it produced 10,000 users in 15 months — **a free tier should be one real unit, not a demo.**

#### #4 · Credit model priced per engine — *deferred, deliberately*
Rankscale charges 0.25 credits for ChatGPT, 1 for DeepSeek, **2 for Claude** — passing real API cost through instead of eating it. Exactly right for a bootstrapped team, and exactly the problem in `[[reachradar-api-stack]]`.

**But we run one engine today.** Adopting a credit model now buys complexity and sells nothing. Design `fixesPerMonth` and `scansPerMonth` so a credit unit can replace them later; implement when engine #2 lands.

---

### Phase 5 · Growth

#### #6 · Category leaderboard — "#28 of 504"
Trakkr's best retention mechanic: the entire auto-discovered category ranked, weekly deltas, "Compare vs X" on every row. Otterly shows you against 5 chosen competitors; Trakkr shows you against everyone.

We have an advantage they had to buy: **every scan we run harvests competitor brands already** (`lib/brands.ts`). After enough scans in a niche, the leaderboard assembles itself from data we already collected. Apply the same discipline as `engine-v2-plan.md` F4 — a brand needs **≥2 answers** before it enters the table.

Start with one niche, not all of them.

#### #12 · Original experiments as content
Otterly's "GEO Experiments" blog — *"Markdown vs HTML: which do AI crawlers prefer?"*, *"Does schema markup really impact AI search?"* — is the cheapest credible distribution in this market, and Profound's rival-teardown blog is the same play at scale.

**We are uniquely positioned for this.** Phase 2 gives us a variance measurement nobody else has. The first post writes itself:

> *"We asked ChatGPT the same question 500 times. Here's how much the answer moved."*

No competitor can publish that study, because none of them collect the data.

---

## Part 3 — Sequence at a glance

```
Phase 0  Engine v2 + freeze prompts + store queries   ← keystone, unblocks 5 steals
   │
   ├── Phase 1  Loss H1 · named agents · per-bot crawl   (parallel, free)
   │
   ├── Phase 2  Same-prompt variance + confidence UI      ← the differentiator
   │
   └── Phase 3  Delta tabs · lifecycle · OUTCOME LEDGER · weekly email
              │
              ├── Phase 4  Meter the fix   (credit model deferred)
              └── Phase 5  Leaderboard · experiments blog
```

| Phase | Steals landed | New API cost |
|---|---|---|
| 0 | #13 (completes #1) | zero |
| 1 | #7, #8, #11 | zero |
| 2 | *the wedge* | N× answers, free tier N=3 |
| 3 | #5, #10 + outcome ledger | 1 scan/week/domain |
| 4 | #3 (#4 deferred) | zero |
| 5 | #6, #12 | zero |

**Final tally: 12 of 13 built, #4 deliberately deferred until a second engine exists.**

---

## Part 4 — What this plan refuses to do

Carried forward from `all-tiers-deep-dive.md`, restated so it is not quietly reversed later:

- **No engine race.** Rankscale ships 17+ at $20. Phase 0's whole thesis is that one trustworthy number beats ten noisy ones.
- **No generic free scan.** LLMrefs' free tier is better and already has 10,000 users. Our free tier is one *complete fix with a measured before/after* — something they cannot offer.
- **No auto-applying fixes to live sites.** Trakkr owns it, and it carries real liability.
- **No writing tool.** Writesonic's own reviews say it does two things adequately rather than one thing well, and `[[reachflow-reachradar-strategy]]` already rejected AI content generation. **Generate the fix artefact; do not become the content mill.**
- **No enterprise data panels.** Profound spent $155M. AthenaHQ's 6 people beat that constraint by *modelling* demand instead of buying it — that is our template.

---

## Part 5 — The three claims this plan earns

Each is defensible only after its phase ships. None should be said before.

1. **After Phase 2** — *"Every other tool under $500 a month asks the question once. We ask it five times and show you the range."*
2. **After Phase 3** — *"We are the only tool that records whether the fix actually worked."*
3. **After Phase 5** — *"We publish the experiments. Nobody else has the data to run them."*
