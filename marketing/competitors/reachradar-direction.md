# ReachRadar — Main Direction, Architecture & System

_Written 2026-08-19. The decision document. Everything before this was research; this is the position we take._

Based on: `who-wins-and-why.md` · `all-tiers-deep-dive.md` · `steal-13-build-plan.md`

---

## 0. One correction before we start

The working conclusion was: *"Trakkr has the best product but weak marketing, so they aren't winning."*

**Close, but the mechanism matters.** Trakkr does spend on marketing — Google Ads, Meta, LinkedIn, review-bait pages, free tools, a public leaderboard. Their marketing is not thin.

What they lack is **proof**. Homepage metrics labelled example data. A logo wall (Nike, Spotify, Walmart) with no named case studies. And the 2026 buyer guides now name *"vague or absent methodology documentation"* as the **number one red flag** in this category.

Meanwhile Otterly — whose FAQ openly explains *why* their numbers differ from a manual ChatGPT search — holds the highest satisfaction score in the market (G2 ~4.9).

> **The lesson is not "spend more on marketing." It is: in a market where every tool returns a different number for the same question, PROOF is the marketing.**

This distinction changes what we build, so it is worth being precise about.

---

## 1. The 80/20 — three things produce 80% of the outcome

From all the research, three factors separate every winner from every stalled player. Nothing else came close.

| # | Factor | Evidence |
|---|---|---|
| **1** | **Channel beats product** | Peec: weakest fix layer, $10M ARR, wins on agencies. Semrush: product called thin, 18% of category revenue, wins on owned audience. Trakkr: best product, weakest proof, stalled. |
| **2** | **Delete the hardest step** | Profound (bought data), Semrush (126M index), AthenaHQ (modelled it), LLMrefs (one keyword). Four companies, four price points, one friction removed. LLMrefs got 10,000 users with one founder. |
| **3** | **Own data nobody can copy** | Profound's 1.5B conversations is the market's only true moat. AthenaHQ proved the cheap version: 6 people *modelled* the demand instead of buying it. |

Everything below follows from these three.

---

## 2. Our position on the five axes

`who-wins-and-why.md` established that competitors differ on five structural axes. Here is where ReachRadar stands — decided, not surveyed.

| Axis | Our choice | Why |
|---|---|---|
| **A · Which layer** | **Retrieval layer** — same as Otterly | Citations live there. Our Tavily + Gemini stack already does exactly this. Model weights (Evertune) and server logs (Profound) are different, expensive businesses. |
| **B · Question source** | **Generate from the site** | We already do this — `lib/site.ts` → `lib/derive.ts` → `lib/prompts.ts`. It is the winning approach and **we had it from day one by accident.** Otterly, Trakkr, Peec, Ahrefs, Rankscale and Waikay all still make the user write prompts. |
| **C · Where we stop** | **Recommend → and PROVE** | Measure is commodity (free tiers). Automate is liability + Trakkr owns it. **Nobody proves.** |
| **D · Channel** | **Free tools + original research → then agencies** | We have no audience to leverage, so we copy the only channel that works without one: Otterly's and Profound's content engine. Agencies come after there is proof to show. |
| **E · What we meter** | **Fixes, not prompts** | Waikay's tiers prove customers pay for the fix (30 / 90 / 220 Action Plans per tier). |

**Note on axis B:** this is our single strongest existing asset and it was never deliberate. Four companies spent real money solving a problem we do not have. **Protect it — never add a "write your prompts" screen.**

---

## 3. Should we build "an Otterly alternative"?

**Take their architecture. Do not take their position.**

| Copy from Otterly | Do NOT copy from Otterly |
|---|---|
| Product shape — Overview / Prompts / Citations / Recommendations / Audit | Their positioning ("objectivity") — they own it |
| Metric vocabulary — `brandCoverage`, `shareOfVoice`, `citationShare`, sentiment | Their **hard paywall** — it kills the habit |
| Free tools as funnel (they run 5) | Their $29 ceiling as our ceiling |
| Original-research blog ("GEO Experiments") | One run per prompt per day |
| Recommendation lifecycle (`suggested→todo→done`) | |

Being a straight Otterly alternative means competing against 30–40k users, a Gartner badge and the category's highest satisfaction score — **on their strength, at their price, with no audience.** That is the one fight we cannot win.

Same shape, different claim.

---

## 4. The architecture — four loops

Every competitor is built as **Scan → Dashboard**. That is why "log in twice and never again" is the category's biggest complaint.

ReachRadar is built as a **loop that closes**:

```
   ┌──────────────────────────────────────────────┐
   │                                              │
   ▼                                              │
SCAN ──────→ FIX ──────→ PROVE ───────────────────┘
(measure)  (one real   (before/after,
            action)     recorded forever)
                            │
                            ▼
                    GROWTH  (our proof data
                             becomes our content)
```

### Loop 1 · SCAN — the trustworthy number
The number everything rests on. Today it swings 13 points on its own (`engine-v2-plan.md` F1: four scans of one domain in one hour scored 48 / 61 / 53 / 48). **Nothing can be built on that.**
→ Engine v2, and freeze the prompt set per domain.

### Loop 2 · FIX — one complete action, not a list
Not 18 recommendation types. **One fix, done properly, with the artefact attached** — the exact source to target, the submission link, the draft text.
→ Free tier gives away **one complete fix**, not a locked teaser. LLMrefs' free tier is one real keyword and it produced 10,000 users.

### Loop 3 · PROVE — the moat 🏆
When the user marks a fix complete, stamp the score. Re-scan a week later, stamp it again. **Store the pair forever.**

Nobody in this market does this:
- Ahrefs' own docs concede Brand Radar *"cannot prove whether one optimization directly produced the change"*
- Trakkr's proof is example data
- Otterly has four case studies
- Peec publishes none
- Waikay sells Action Plans without evidence they worked

### Loop 4 · GROWTH — proof becomes content
**This is where the architecture pays off twice.**

Every proof row is a data point nobody else has. After a few hundred, we can publish things no competitor can:

> *"We ran 500 fixes. Here is which ones actually moved the number — and which did nothing."*
>
> *"We asked ChatGPT the same question 500 times. Here is how much the answer moved."*

That is **Profound's content-moat strategy at zero cost** — they bought 1.5B conversations to get proprietary data to write about. Ours is generated by customers using the product.

> **Loop 3 feeds Loop 4. The product produces its own marketing. That is the whole design.**

---

## 5. Main features, in build order

| Order | Feature | Loop | Why now |
|---|---|---|---|
| **1** | Engine v2 + **freeze prompt set** | Scan | Keystone. Without it every later loop compares noise to noise. |
| **2** | Same-prompt variance (ask 5×, show range) | Scan | The claim nobody under $500/mo can make — and the raw material for Loop 4's first article. |
| **3** | Crawlability check **as each named bot** + static-vs-JS diff | Scan | Cheap, free, and produces an alarming *provable* finding on a free scan. |
| **4** | **One complete fix** with the artefact attached | Fix | This is what the user actually buys. |
| **5** | Fix lifecycle `suggested → todo → complete` | Fix | Turns a report into software. Precondition for Loop 3. |
| **6** | **Outcome ledger** — before/after per fix | **Prove** | 🏆 The moat. Nobody has it. |
| **7** | Weekly re-scan + diff email (New/…/**Lost**) | Prove | Delivery mechanism + churn cure. |
| **8** | Free tools + first research article | Growth | Fed by #2 and #6. |
| **9** | Meter fixes, not scans, in `lib/plans.ts` | — | Free = 3 scans + 1 fix. Pro = unlimited + 20 fixes. |
| **10** | Agency mode | Growth | After proof exists to show. 1 agency = 20 clients. |

Detailed phasing lives in `steal-13-build-plan.md`.

---

## 6. The channel plan

We have no audience. Only two channels work without one, and both winners used them:

**1 · Free tools as funnel** — Otterly runs five; LLMrefs runs three plus a free tier. Ours are already half-built inside the scan: crawlability-as-each-bot, static-vs-JS checker, llms.txt generator.

**2 · Original research** — Otterly's "GEO Experiments" and Profound's rival teardowns are the cheapest credible distribution in this market. **We have an unfair advantage here:** after feature #2 and #6 we hold data literally nobody else collects.

**3 · Agencies — later.** Peec's fastest channel, but agencies buy proof, not promises. Sequence it after Loop 3 produces case studies.

**Never: paid ads.** Trakkr's channel, and rented — it stops the day you stop paying.

---

## 7. Positioning

**One sentence:**

> **"Every other AI visibility tool shows you a number. We show you the fix — and then prove it worked."**

**Three claims, each only after its feature ships:**

| After | Claim |
|---|---|
| Feature #2 | *"Every tool under $500 a month asks the question once. We ask it five times and show you the range."* |
| Feature #6 | *"We are the only tool that records whether the fix actually worked."* |
| Feature #8 | *"We publish the experiments. Nobody else has the data to run them."* |

⚠️ **Always say "nobody under $500/mo," never "nobody."** Evertune samples 100× at enterprise pricing. Naming them is stronger than pretending: *"Enterprise tools sample 100 times. The $29 tools sample once. We bring that honesty to SMB pricing."*

---

## 8. One uncomfortable truth to design around

Buyers churn over: **training/skill gaps 26% · tool fragmentation 20% · budget 19% · unclear ROI 12%.**

**Accuracy is not on that list.** And buyer research says people want *"something they can expense quickly, mention in a status meeting, and look productive with within days."*

So:
- **Accuracy does not win customers. It keeps them.** It is a retention weapon, not an acquisition weapon.
- Acquisition must be **speed to something showable** — the free scan must hand over one alarming finding and one complete fix in under two minutes.
- Retention is the proof loop.

Design the front door for *"look what I found"* and the product for *"look what I fixed."*

---

## 9. What we are not building

- **No engine race.** Rankscale ships 17+ at $20. One trustworthy number beats ten noisy ones.
- **No generic free scan.** LLMrefs' free tier is better and has 10,000 users. Ours is one complete fix with a measured before/after — which they cannot offer.
- **No auto-applying fixes to live sites.** Trakkr owns it and it carries real liability.
- **No writing tool.** Writesonic's own reviews say it does two things adequately instead of one thing well; `[[reachflow-reachradar-strategy]]` already rejected AI content generation. Generate the fix *artefact*; do not become the content mill.
- **No enterprise.** The G2 data shows the three tools with real enterprise review volume all rate **lower** than those without. Enterprise revenue costs satisfaction, and we cannot afford to lose satisfaction.
- **No paid ads.**

---

## 10. Summary

| | |
|---|---|
| **Layer** | Retrieval (citations) |
| **Questions** | Generated from the site — never ask the user |
| **We stop at** | Recommend **and prove** |
| **Channel** | Free tools + original research → agencies later |
| **We meter** | Fixes |
| **Architecture** | Scan → Fix → Prove → Growth (proof becomes content) |
| **Moat** | The outcome ledger — accumulated, not copyable |
| **Sentence** | *"We show you the fix — and then prove it worked."* |
