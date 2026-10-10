# ReachRadar app blueprint (from RadarKit + Peec)

_Written 29 Sep 2026. This is the build reference for the signed-in app. Sources:_
- _[RadarKit deep dive](2026-09-29-radarkit-deep-dive.md) (the founder's main reference)_
- _[Peec deep dive](2026-09-29-peec-deep-dive.md)_
- _the August Otterly/Trakkr teardowns_

_Founder rules: simple, easy and friendly on every screen; extreme 80/20; short copy; copy what works, and do it better._

---

## 1. Positioning in one line

**RadarKit's clarity + Peec's precision + what neither has: a ready-to-use fix and before/after proof.**
- RadarKit acts, but can't prove the action worked.
- Peec measures precisely, but only suggests.

We keep what each does best and close the loop:
1. **See** (clear numbers + rank)
2. **Why** (the answer, the sources, the gaps)
3. **Do** (a drafted fix)
4. **Prove** (before/after)

---

## 2. Information architecture (target)

```
[Brand switcher: logo, name, domain · search · + New brand]
Start here 0/4 (checklist, until done)                         ← Peec

VISIBILITY
  Overview        verdict headline + metric cards + trend + top brands + top sources
  Prompts         topics column · prompt table · prompt page · answer modal
  Sources         tabs: Domains · Pages · Gaps                  ← Peec split, RadarKit filters
  Competitors     tabs: Your competitors (suggest/add/alias) · Comparison
IMPROVE
  Actions         Earned (off-site) · Owned (on-site), each with a drafted fix   ← Peec shape, our artefacts
  Results         before/after per finished action               ← ours (the moat)
SITE AUDIT        AI crawler access · Page readiness · Query fan-out   (have)
MANAGE            Tracking · Scan history · Brands · Settings
```

**Every Visibility page shares one filter row** (URL state): Brand · Date range (+ "vs previous period") · Question type (topics) · Engine (honest: one engine today).

## 3. Page specs

### 3.1 Overview

1. **Verdict headline** (Peec): "You're #2 for *{category}*. HubSpot leads." Under it, one plain line on what it means.
2. **Metric cards, split in two** (RadarKit) for **Visibility rate**, **Share of voice** and **Average rank**:
   - left half: big number + Δ vs previous + small trend
   - right half: **"#N of M brands"** + top 5 logos with values and Δ + **View all** (modal with search + pagination)
3. **Visibility over time**, multi-line: you + top 5 (have). Add a **D/W/M toggle** once there is daily data.
4. **Top sources**: domains + domain-type bars (have, simplify).
5. **Latest answers** (Peec's "All chats", 5 rows): model icon · prompt · snippet · brand logos · sources · your position → opens the answer modal.
6. **Your next action** (ours): the single highest-impact fix with its draft.

### 3.2 Prompts

- **Left column: Topics** with counts. Start with our question types; later user topics + "New topic".
- **Tabs:** Active · Suggested · Archived. A **quota ring** ("8/15") and **+ Add prompt**.
- **Topic summary strip:** visibility · rank · sources for the selected topic.
- **Table:**
  - Prompt (+ **ranking logo strip**, RadarKit)
  - Visibility Δ
  - Position Δ
  - Mentions (logos)
  - Intent (Buying / Info / Brand)
  - Sources
  - *(later: Sentiment, Volume, Location)*
- **Prompt page** (not a drawer):
  - meta strip (added, topic, status)
  - tabs **Summary · Answers · Sources**
  - Summary = the same metric cards scoped to the prompt + "search queries used"
- **Answer modal** (best of both):
  - Peec's chat layout: prompt bubble → answer with **brand chips + logos inline**, Prev/Next
  - right panel (RadarKit + Peec): **Brands (rank)** · Sources · Search queries
  - buttons **Copy** and **+ Add as competitor**

### 3.3 Sources

- **Tabs:** Domains · Pages · Gaps.
- **Movers:** Top / New / Gaining / Dropped, as horizontal bars (Peec). We already compute the movement.
- **Types:**
  - domain types: Review, Community, List/comparison, Reference, Other, Competitor, You
  - page types from titles: Listicle, Comparison, Product page, Article, Homepage
- **Filters as actions** (RadarKit): All · **Your site** · **Mention you** · **Competitor sites** · *(later: Links to competitors)*.
- **Pages table:** page · page type · domain type · mentions you Y/N · brands on page · cited Δ · prompts.
- **Row expand / page detail:** which prompts cited it, first seen / last seen.
- **Gaps:** domains and pages that cite competitors but not you, with a **Gap score** (retrievals × competitor presence × not-you) and a **"Draft outreach"** action.

### 3.4 Competitors

- **Your competitors:**
  - list + counter (N/15)
  - rank, logo, "named in X of Y prompts · Z% visibility"
  - **Add alias** · **Remove**
- **Suggested:** from answers, with mentions + last seen, and **+ Add**.
- **Comparison table:** your brand pinned first · visibility Δ · share of voice · avg rank · sources share · strongest question type · dominant prompt.
- **Matrix** (Peec heatmap), brands × question types. It becomes brands × engines when multi-model exists.

### 3.5 Actions & Results (our edge)

- Grouped like Peec: **Earned** (get listed / contact author / answer thread) and **Owned** (create the page AI cites; schema; llms.txt).
- **Each action carries the drafted fix** (pitch email, community answer, JSON-LD, page outline) and a **priority** (High / Med / Low from gap score).
- **Done** → the next scan stamps before/after → the item moves to **Results**.

### 3.6 Onboarding

- **Scan flow → confirm category + prompts** before the first report. This fixes the Trakkr wrong-category failure; RadarKit and Peec both let you edit prompts.
- A **"Start here" checklist** in the sidebar:
  1. See where you stand
  2. Read a real AI answer
  3. See where AI gets its answers
  4. Do your first fix

## 4. Copy rules (founder)

- One short line per section, and plain words: *Visibility rate, Share of voice, Average rank, Sources, Gaps, Actions*.
- Never copy competitor sentences; describe **our** measurement honestly (one engine, web search + AI answer) until the engine changes.
- No dual-axis charts; every chart has a table view.

## 5. Build phases (80/20)

| Phase | Scope | Needs |
|---|---|---|
| **1 · UI on current data** | Overview v2 (verdict, split metric cards, View-all modal, latest answers) · Prompts v2 (topics column, ranking strip, prompt page, chat-style answer modal) · Sources v2 (Domains/Pages/Gaps tabs, movers, page types, gap score) · Competitors comparison · Start-here checklist | nothing new in the DB |
| **2 · Engine + data** | Competitor store (suggest / add / alias / remove) · prompt management (topics, add/archive, confirm at setup) · intent classification · per-brand sentiment on each answer · search queries per answer | DB tables + scan-engine changes |
| **3 · Act** | Actions Earned/Owned with drafted fixes from gaps · outbound links on cited pages ("Links to competitors" outreach list) · content brief → article · Results loop | engine + LLM calls |
| **4 · Scale** | Multi-engine (real UIs), country, daily runs, agents, MCP/API | infrastructure |

---

## 6. v2 refinement: Visibility (tracking) first (1 Oct 2026)

**Founder direction (1 Oct):**
- Focus now on **visibility / tracking** (Overview, Prompts, Sources, Competitors, Fan-outs) and its UX. Agents and fixing come later.
- **RadarKit is the main model** for detail, structure and system; Peec is secondary.
- Full freedom to redesign anything, within extreme 80/20.
- Advanced UI (animation, 3D-feel graphs) is wanted.

### 6.1 Five principles, so it beats RadarKit rather than copies it

1. **One page = one question, answered in three layers.** Every page opens with a **verdict sentence** (Peec), then the proof, then the **next step** (ours).
   - Overview: "Does AI recommend me?"
   - Prompts: "Which questions do I win or lose?"
   - Sources: "Where does AI read, and where am I missing?"
   - Competitors: "Who beats me, and where?"
   - Fan-outs: "What does AI search behind each question, and do I have a page for it?"
2. **Same four building blocks everywhere**, so the app is learned once:
   - the metric+rank card (RadarKit)
   - table → page → answer modal (RadarKit + Peec chat view)
   - one filter row + freshness ("checked 2 days ago · next check Mon")
   - a next-step footer
3. **Store once, label on read** (Profound pattern; `lib/report-metrics.ts` already works this way). Adding a competitor or alias **corrects all past scans instantly**.
4. **Honest statistics.** Lead with mention rate and "named in X of Y runs" (repeat runs). Never a falsely precise rank. RadarKit takes one sample a day.
5. **Engine-ready UI.** Model chips, country and freshness are in the layout now and light up when real-app data arrives. Data that is predicted or simulated is labelled as such.

### 6.2 Page specs (v2)

**Overview**, 6 blocks only:
1. verdict + freshness
2. 4 score tiles (Visibility rate · Share of voice · Avg rank · Sentiment when it exists)
3. **AI Radar**, the signature visual: a radar scope where each brand is a blip, **closer to the centre = named more often**; you highlighted; one sweep on load; table view
4. **3 metric+rank cards**: Visibility, Share of voice, Avg rank. Each has a trend on the left and "#N of M" + top 5 with deltas + **View all** modal (search, pagination) on the right.
5. **Latest answers** (5 rows) → the chat-style answer modal
6. next fix + top-sources snapshot

The leaderboard, question-type radar, visibility map and source movement move to their own pages.

**Prompts:**
- topics column (question types now, user topics later)
- freshness pill, quota ring, add/remove prompts
- topic summary strip
- table: prompt + ranking logo strip · named? (#pos) · visibility Δ · avg rank Δ · runs dots (3/3) · sources · intent
- **Prompt page** with tabs Summary · Answers · Sources · Searches
- **Answer modal:** chat layout, brand chips with logos (you vs rivals coloured), Prev/Next, a right panel with Rankings / Sources / Searches, Copy, **+ Add competitor**

**Sources:**
- tabs **Domains · Pages · Gaps**
- top row: content-type bar with leader logos + **your citation rank #N** + top 5 sources
- movers (Top / New / Gaining / Dropped)
- filter chips: All · Your site · Mention you · Competitor sites · (later Links to competitors)
- rows expand to pages with prompt pills; a page detail view (first/last seen, prompts)
- Gaps carry a **gap score**

**Competitors:**
- tab **Comparison:** you pinned first; visibility Δ · SoV · avg rank · citation share · strongest question type · dominant prompt; plus the radar by question type and the prompt × brand matrix
- tab **Manage** (needs a DB table): your list N/15, suggested (mentions + last seen), alias, remove

**Fan-outs** (new Visibility page; merges today's audit "Query fan-out"):
- KPIs: searches per answer, distinct queries
- grouped by prompt; each query shows seen ×N, engine, and **"Your page?" ✓ / ✗** (coverage, from the audit matcher)
- **Write** (later agent)
- a tree view toggle
- **Until real fan-outs exist, label the queries "predicted searches".**

**Start here checklist** (Peec), in the sidebar until done:
1. see where you stand
2. read a real answer
3. see where AI reads
4. do your first fix

### 6.3 Reality check (data)

- RadarKit-level value needs **real answers from several engines, daily, with fan-outs and sentiment**. Today we have one simulated engine, ~8 prompts, weekly scans.
- Simulated answers overlap with the real apps on only ~15–32% of brands ([engine research](2026-09-28-engine-research.md)).
- The cheapest unlock is the **Bright Data AI scrapers free tier (5,000 records/month)**: real ChatGPT / Perplexity / Gemini / Copilot / AI Mode answers with citations. DataForSEO adds real fan-outs (~$50 minimum).

### 6.4 Build status (1 Oct 2026)

- **Built in code:** everything in 6.2 except Competitors → Manage (needs a DB table) and user topics / add-archive prompts. Fan-outs are predicted per prompt (`lib/fan-outs.ts`). Checked on screen in the 1 Oct two-persona test (`docs/notes/2026-10-01-two-persona-test.md`); the nav label is now "AI searches".
- **Added beyond the plan:** brands the answers rank in ≥2 answers count in every ranking even when untracked ("Found in answers"). Without it, the five auto-picked rivals hid the brands that actually outrank you.
- **Kept from v1 at the founder's request:** KPI tiles with sparklines and 3D tilt, visibility over time, radar by question type, visibility map (now on Competitors), donut.

**Order:**
1. Visibility UI v2 on current data, engine-ready.
2. Real-app data via Bright Data, plus the competitor store.
3. Sentiment, real fan-outs, prompt management.
4. Agents and fixing.
