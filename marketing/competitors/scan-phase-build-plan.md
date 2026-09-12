# Scan Phase (Features #1–#4) — Build Plan

_Written 2026-08-19. Plan only. Covers the full Scan system before the Fix phase begins._

Follows: `architecture-stress-test.md` (revised feature order) · `engine-v2-plan.md` (the engine spec)

---

## Part 0 — The finding that changes this plan

The concern raised was: *"make sure the changes actually appear in the web app, not just the backend — like last time."*

**That concern is correct, and it is worse than expected.** An audit of what the scan stores versus what the report renders:

| Data | Computed & stored? | Rendered in UI? |
|---|---|---|
| `repeatStats` — **all of Feature #2** (`runCount`, `mentionRate`, `positionSpread`, `confidence`, `positions`) | ✅ Yes — `lib/variants.ts:156`, scan route step 9b, `repeat_stats` column | ❌ **Nothing. Zero.** |
| `diagnostics.botCrawlResults` — **all of Feature #3** (per-bot HTTP + robots.txt, 7 bots) | ✅ Yes — `lib/diagnostics.ts:76` | ❌ **No** — collapsed into one `crawler_access` line |
| `diagnostics.jsRenderGap` — static vs JS diff | ✅ Yes — `rawTextLength`, `visibleTextLength`, `gapPercent` | ❌ **No** |
| `promptSet` — the frozen question set (Feature #1's keystone) | ✅ Yes — `getPromptSetForDomain()` | ❌ **No** |
| `searchQuery` — what the engine actually searched | ✅ Yes — on every `QuestionData` | ❌ **No** |
| `broadScore` — the split score | ✅ Yes | ❌ **No** — only `categoryScore` is shown |

And the engine itself is further along than the plan assumed:

| Engine v2 workstream | Status |
|---|---|
| W1 · deep site read (headings, bodyText, JSON-LD, subPages) | ✅ Done — `lib/site.ts` |
| W2 · brand profile with `problems[]` | ✅ Done — `lib/derive.ts` |
| W3 · 8 mixed-shape questions | ✅ Done — all 8 slots in `lib/prompts.ts` |
| W3b · **freeze prompt set per domain** | ✅ Done — `getPromptSetForDomain()` |
| W4 · bucket scoring | ✅ Done — `calculateSplitScore()` |
| W5 · `brandPresent` 3-tier + competitor ≥2 threshold | ✅ Done — `lib/citations.ts`, scan route step 6 |

> ### The conclusion
>
> **Features #1, #2 and #3 are ~90% built in the backend and ~0% visible in the product.**
>
> A user scanning today sees none of what makes us different. We have already built the differentiator and are shipping a report that looks like everyone else's.
>
> **This plan is therefore UI-first, not backend-first.** The work is surfacing what exists, not writing new engines.

This also means the fastest path to a differentiated product is much shorter than expected.

---

## Part 1 — What is genuinely missing in the backend

Short list. Everything else is UI.

| # | Missing | Where | Size |
|---|---|---|---|
| B1 | Repeat runs cover only 2 slots (`discovery`, `usecase_a`) at `REPEAT_COUNT = 3` | `app/api/scan/route.ts` step 9b | Small — make it plan-aware: free 3, paid 5 |
| B2 | No scan-level confidence roll-up (report says "how sure" per question, nothing overall) | new fn in `lib/variants.ts` | Small |
| B3 | No flag for whether a scan used a frozen or freshly-generated prompt set | `lib/store.ts` + scan route | Tiny — one boolean |
| B4 | `jsRenderGap` has no pass/warn/fail threshold for display | `lib/diagnostics.ts` | Tiny |

**No new API calls. No new migrations.** B1 changes a constant; B2–B4 are arithmetic and a boolean.

---

## Part 2 — The UI plan, panel by panel

### The structural problem first

`ReportView.tsx` is already 473 lines rendering 6 metric tiles and 6 panels. Adding three more panels naively produces a wall.

**The fix is order, not volume.** Reorder the report to tell the loop's story, and promote the differentiator to the top — because Proof-of-Measurement is the *acquisition* weapon (per `architecture-stress-test.md` Test 3), and acquisition happens above the fold.

```
   CURRENT                          PROPOSED
1  Title                       1  Title
2  Verdict                     2  Verdict  ← + confidence sentence
3  MetricStrip (6)             3  MetricStrip  ← + confidence, + broad
4  Evidence + Ranking          4  ★ HOW SURE ARE WE   ← NEW, the hero
5  Sources + Unlock            5  Evidence + Ranking  ← + searchQuery
6  Phrasing variants           6  Sources + Unlock
7  Diagnostics                 7  ★ WHAT EACH AI CRAWLER SEES  ← NEW
8  Cold knowledge              8  Diagnostics
9  Method (an apology)         9  Cold knowledge
                              10  Method  ← rewritten as a claim
```

---

### UI-1 · Verdict line gains confidence — *Feature #2*

**File:** `components/report/ReportView.tsx` (verdict block)

Today: *"AI answered 8 buyer questions about X. You were named in 3."*

Add one clause: *"…We asked the two highest-value questions 3 times each — you appeared in 2 of 3."*

That sentence alone is something no competitor under $500/mo can print.

---

### UI-2 · MetricStrip — surface what exists

**File:** `components/report/MetricStrip.tsx` (already supports `hint`, `locked`, `emphasis`)

| Tile | Change |
|---|---|
| visibility | add `sub: "±N confidence"` from B2's roll-up |
| **broad** | **NEW tile** — `broadScore` is computed and never shown |
| category | unchanged (correctly the one to track) |
| mentions | unchanged |
| sources | unchanged |
| rank | unchanged |
| sentiment | unchanged (locked — the soft-paywall pattern) |

---

### UI-3 · ★ "How sure are we?" — the hero panel — *Feature #2*

**New file:** `components/report/ConfidencePanel.tsx`
**Reads:** `data.repeatStats` — already stored, currently rendered nowhere.

This is the panel the entire positioning rests on. Per question repeated:

```
┌ how sure are we ─────────────────── 2 questions · 3 runs each ┐
│                                                                │
│  "best AI visibility tools 2026"                               │
│  Named in 2 of 3 runs        ●  ●  ○                           │
│  67% · placement #4–10 in both appearances                     │
│                                                                │
│  "best AI visibility tools for SEO teams"                      │
│  Named in 3 of 3 runs        ●  ●  ●                           │
│  100% · placement Top 3, Top 3, #4–10                          │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│  Every other tool asks once and prints a number. We ask the     │
│  same question several times, because the answer moves.        │
│  Enterprise tools sample 100×. We bring that to this price.     │
└────────────────────────────────────────────────────────────────┘
```

**Two rules:**
1. **State the run count everywhere.** "2 of 3", never a bare percentage — the sample size *is* the message.
2. **Free = 3 runs, Pro = 5.** Show it: *"Pro runs each question 5×."* This is the soft-paywall pattern (`lib/plans.ts`) applied to our strongest feature — the upgrade prompt sits exactly at the moment of interest.

**Keep the existing "phrasing variants" panel, but rename and separate it.** The two answer different questions and must not blur:

| Panel | Question | Data |
|---|---|---|
| **How sure are we** | *"Same question — does the answer move?"* | `repeatStats` |
| **Blind spots** | *"Different wordings — which ones lose us?"* | `variants` |

---

### UI-4 · Evidence panel shows the engine's own search — *Feature #1 / steal #13*

**File:** `components/report/EvidencePanel.tsx`
**Reads:** `question.searchQuery` — stored, never shown.

Under each question, one muted line:

> `AI searched: "best AI visibility tracking tools 2026 comparison"`

Otterly stores this field (`webSearchQuery[]`) and treats it as their most valuable record. It converts "trust our number" into "here is exactly what we did" — and methodology transparency is now the category's **#1 buyer trust signal**.

---

### UI-5 · Frozen question set is visible — *Feature #1*

**File:** `ReportView.tsx` title bar (`{total} questions · {sources} sources · {date}`)
**Reads:** `promptSet` + B3's boolean.

Add: `· questions locked` with a hint on hover:

> *"These 8 questions were fixed on your first scan and never change. That is what makes your score comparable over time."*

Without this, the keystone feature is invisible — the user cannot tell an honest trend line from a noisy one, which is the whole point of building it.

---

### UI-6 · ★ "What each AI crawler sees" — *Feature #3*

**New file:** `components/report/CrawlerPanel.tsx`
**Reads:** `diagnostics.botCrawlResults` + `diagnostics.jsRenderGap` — both stored, neither rendered.

```
┌ what each ai crawler sees ─────────────────── 7 bots checked ┐
│                                                               │
│  ● ChatGPT-User     200   allowed                             │
│  ● OAI-SearchBot    200   allowed                             │
│  ● PerplexityBot    200   allowed                             │
│  ● GPTBot           —     blocked by robots.txt               │
│  ● ClaudeBot        200   allowed                             │
│  ● Googlebot        200   allowed                             │
│  ● Google-Extended  —     blocked by robots.txt               │
│                                                               │
├───────────────────────────────────────────────────────────────┤
│  ⚠  JavaScript gap                                            │
│  Raw HTML: 1,240 chars · after JS: 17,214 chars               │
│  93% of your page only exists after JavaScript runs.          │
│  Most AI crawlers do not run JavaScript.                      │
└───────────────────────────────────────────────────────────────┘
```

**Why this panel matters disproportionately:**
- It is **provable** — direct HTTP, no AI, no interpretation to dispute
- It is **alarming** — "93% of your page is invisible to AI" is a status-meeting sentence
- It arrives in **minute one** and needs nothing from the user

Per Test 3, acquisition needs *speed to something showable*. **This is the single most showable thing the free scan produces.** It should be free, always, ungated.

---

### UI-7 · Rewrite the method paragraph — *the whole positioning in one edit*

**File:** `ReportView.tsx`, bottom.

Today it ends:

> *"AI answers vary between runs — treat this as a snapshot."*

**That is an apology.** It is the same apology Otterly's FAQ makes. Feature #2 exists precisely so we no longer have to make it.

Replace with:

> *"AI answers vary between runs. Rather than hide that, we measured it: the highest-value questions were asked 3 times each and the range is shown above. Diagnostic checks use direct HTTP requests, not AI. Your 8 questions were fixed on the first scan so future scores are comparable."*

Same paragraph. Apology → claim.

---

### UI-8 · Dashboard surfaces confidence — *Feature #2*

**File:** `app/app/page.tsx` (497 lines, already renders `delta`)

The score tile should carry the confidence range too. A trend line of single-run scores is the noise problem we just fixed; showing the range is what makes the chart honest.

---

## Part 3 — Feature #4, the first research article

Per `architecture-stress-test.md` correction #1, this moves from 8th to 4th: **channel is factor #1 in this market and cannot be scheduled last.**

It needs no new product work — only the data Feature #2 already produces.

**Article:** *"We asked AI the same question 500 times. Here's how much the answer moved."*

**Method:** run the existing repeat path across ~100 domains at high repeat count, aggregate, publish the distribution.

**Why we can publish it and nobody else can:** no competitor under $500/mo stores `runCount` or variance at all. They cannot run this study on their own data.

**Where:** a `/research` route, matching Otterly's "GEO Experiments" pattern — the cheapest credible distribution in this market.

Note `lib/experiments.ts` already exists with before/after tracking — that is Phase 3 (outcome record) infrastructure, not this article. Different thing, don't conflate.

---

## Part 4 — Build order

| Step | Work | Type | Unlocks |
|---|---|---|---|
| 1 | B3 — frozen-set boolean | backend, tiny | UI-5 |
| 2 | B2 — scan-level confidence roll-up | backend, small | UI-1, UI-2, UI-8 |
| 3 | **UI-3 · ConfidencePanel** | **UI** | 🎯 **the differentiator becomes visible** |
| 4 | **UI-6 · CrawlerPanel** | **UI** | 🎯 the most showable free finding |
| 5 | UI-1, UI-2 — verdict + metrics | UI | confidence everywhere |
| 6 | UI-7 — method rewrite | copy | apology → claim |
| 7 | UI-4, UI-5 — searchQuery + locked set | UI | transparency signals |
| 8 | B1 — plan-aware repeat count (free 3 / Pro 5) | backend, small | monetisation hook |
| 9 | UI-8 — dashboard confidence | UI | honest trend line |
| 10 | B4 + `/research` + first article | backend + content | channel starts |

**Steps 3 and 4 are the whole point.** They are pure UI over data that already exists, and together they turn a generic-looking report into one no competitor at this price can produce.

---

## Part 5 — Definition of done

The Scan phase is complete when a person who scans a domain **sees** all of this:

- [ ] A confidence range on the headline score, never a bare number
- [ ] A panel showing the same question asked N times, with each result
- [ ] The exact search query the engine ran, under each question
- [ ] A per-bot table showing which AI crawlers can reach the site
- [ ] The JavaScript gap, in plain language, when it exists
- [ ] A marker that the question set is frozen, and why that matters
- [ ] A method note that **measures** variance instead of apologising for it

**The test:** put our report next to Otterly's and Trakkr's. If a stranger cannot tell within 5 seconds which one measured its own uncertainty, the phase is not done.

---

## Part 6 — What this phase does not do

- No fix playbooks — that is the Fix phase
- No outcome record — that is Prove-Later
- No weekly re-scan or delta email — Prove-Later
- No leaderboard, no agency mode — Growth
- No second engine — `lib/deltas.ts`, `recommendations.ts`, `rescan.ts`, `email.ts`, `leaderboard.ts` exist but belong to later phases. **Leave them alone; do not half-wire them into this UI.**

That last point matters. The audit above shows what happens when backend runs ahead of the interface: **six features were built and the user could see none of them.** The rule for this phase is simple — *nothing is done until it renders.*
