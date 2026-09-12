# Engine v2 — the accuracy plan

_Written 2026-08-22. Review this, then we build._

The engine now works: it finds the brand, harvests real competitors, and
produces a non-zero score (`engine-rebuild-plan.md` Part 8 covers those
fixes). This document is about the next problem, which is harder and
matters more.

**The number is not yet trustworthy.** Everything a customer buys — the
dashboard figure, the ranking, the trend line — rests on it. This is a
review of all three subsystems against that single standard.

Reviewed: `lib/site.ts` + `lib/derive.ts` (website analysis) ·
`lib/prompts.ts` (prompt generation) · `app/api/scan/route.ts`,
`lib/scoring.ts`, `lib/brands.ts`, `lib/citations.ts` (the engine).

---

## Part 1 — Six findings, ranked by how much they move the number

### F1 · The scan does not ask the same questions twice — **fatal**

Four consecutive scans of `athenahq.ai`, identical code, one hour apart:

| Scan | Q3 / Q4 asked | Score |
|---|---|---|
| scan2 | answer engine optimization / generative engine optimization | 48 |
| **scan3** | **brand monitoring / citation tracking** | **61** |
| scan4 | answer engine optimization / generative engine optimization | 53 |
| scan5 | answer engine optimization / generative engine optimization | 48 |

`deriveBrandInfo()` is an LLM call, re-run from scratch on every scan at
temperature 0.3. The `useCases` it returns fill **four of the seven**
scored questions. Different draw → different questions → different
retrieval → different score. **13 points of swing with nothing about the
brand having changed.**

This is not a tuning problem, it is an architectural one. A tracking
product whose questions move cannot have a trend line: the dashboard's
"Score over time" chart is currently plotting our own sampling noise.

Every competitor freezes prompts. Otterly's API makes prompt text
**immutable after creation**. Peec models prompts as managed objects.
Trakkr's prompt table has an `ADDED` date and an on/off toggle. None of
them regenerate the question set on each run — because none of them could
sell a trend line if they did.

### F2 · We read 1.5% of the website

Measured on `athenahq.ai`:

```
homepage visible text : 17,214 chars
what derive.ts sees   :    264 chars   ← 1.5%
H1–H3 headings        :     29
what we read          :      1
```

The 264 characters are title + meta description + first H1. From that the
LLM must invent `nounPhrase`, `audience`, two `useCases`, `attribute` and
`context` — six fields from one sentence. It did what anyone would do and
cut the sentence into pieces:

> meta: "AthenaHQ is a **leading** AEO & GEO platform trusted by
> **commercial & enterprise businesses** to become **the answer AI gives**
> and **the brand AI trusts**."

```
best aeo and geo platform for answer ai gives      ← "the answer AI gives"
best aeo and geo platform for brand ai trusts      ← "the brand AI trusts"
best leading aeo and geo platform for …            ← "a leading … platform"
```

Not a model failure. A starvation failure.

Meanwhile the headings we skip name the actual jobs:

```
Pinpoint Websites Cited by ChatGPT
Identify Content Gaps and Take Action
AI-Powered PR Monitoring & Press Kits
Brand Visibility Intelligence
```

### F3 · Exact position is a fragile unit of measurement

Same question, same ten retrieved sources, five runs each:

| temperature | positions | points | spread |
|---|---|---|---|
| 0.3 | #4, #6, #6, #6, #6 | 7, 5, 5, 5, 5 | 5–7 |
| 0 | #5, #4, #5, #5, #4 | 6, 7, 6, 6, 7 | 6–7 |

The generated list is 15–21 entries long and its length wobbles run to
run, which slides every position with it. Scoring `11 − position` turns a
#4↔#6 wobble — meaningless to a buyer — into a 40% swing on that question.

**But look again: all ten runs landed in #4–#10.** The bucket was
perfectly stable while the exact rank was not. Trakkr reports exactly
these buckets: Top 3 / #4–10 / Missing.

### F4 · The competitor set is harvested from one answer

```ts
extractBrands(discovery.text, [...], 5)
```

Only Q1's answer. So the competitor list — and therefore the ranking
table, `competitorScores`, and `rank` — inherits all of that one answer's
variance. Trakkr requires a brand to appear in _"more than a single
one-off response"_ before it reaches the leaderboard. We have no such
threshold.

### F5 · "Sources you're on" is structurally always 1

```ts
brandPresent: domain.toLowerCase() === cleanBrand
```

`brandPresent` means "this is your own domain" and nothing else. It never
asks whether a third-party page mentions the brand.

On scan5: **1 of 43** sources flagged. Yet five cited pages carry the
brand in their own title —

```
airops.com    AthenaHQ Alternatives: The 9 Best Options for AEO, SEO …
infuseos.com  AirOps vs AthenaHQ: Which AI Search Visibility Platform …
elmohq.com    AirOps vs AthenaHQ | AI Visibility Tool Comparison
tely.ai       AirOps vs AthenaHQ — Full Comparison (2026)
linkedin.com  Best AthenaHQ Alternatives in 2026
```

The diagnostic then reports _"appears on only 2% of cited sources"_ —
a claim it never actually tested. Two metrics and one diagnostic check are
all downstream of this one line.

### F6 · The scored answer is generated at temperature 0.3

Free variance we are choosing to buy. F3 shows temperature 0 roughly
halves the per-question wobble at zero cost.

---

## Part 2 — The design

Five changes. Ordered by impact on the number; the first two are the 80%.

### W1 · Read the site properly — _no API cost_

`fetchSiteSignal()` grows from five fields to a real page read:

| Signal | Now | v2 |
|---|---|---|
| title, meta description | ✓ | ✓ |
| headings | first H1 only | **all H1–H3, capped at ~25** |
| body text | — | **first ~6,000 chars of visible text** |
| nav labels | ✓ (16) | ✓ |
| JSON-LD | `applicationCategory` only | **+ name, description, offers** |
| linked pages | — | **up to 4**: use-case / feature / pricing / comparison |

Page selection is a URL-pattern match against the homepage's own links —
`/use-cases`, `/solutions`, `/features`, `/pricing`, `/compare`, `/vs`.
Fetched in parallel, ~1s total, zero credits.

Honest limit: `athenahq.ai` publishes a one-URL sitemap, so for that site
the win is headings + body text rather than sub-pages. Sub-page reading
pays off on the many sites that do have them.

### W2 · A real brand profile — _1 LLM call, same as today_

Same single call, a far richer input, and two new fields that exist
specifically to fix F2:

| Field | Purpose | Example |
|---|---|---|
| `nounPhrase` | what a buyer calls it | `AI visibility tracking platform` |
| `audience` | who buys it | `enterprise marketing teams` |
| `useCases[2]` | jobs, as noun phrases | `citation tracking`, `brand monitoring` |
| **`problems[2]`** | **jobs as a buyer would ask them** | `find which websites ChatGPT cites` |
| `attribute` | one real differentiator | `enterprise-grade` |
| `context` | market segment | `enterprise` |
| `isPhysicalProduct` | blocks software vocabulary | `false` |

`problems[]` is drawn from the headings W1 now reads, and it is what makes
natural-language questions possible in W3.

Call runs at **temperature 0**.

### W3 · Eight questions, mixed shapes, frozen — _no Tavily increase_

Still 7 scored + 1 branded. Count stays where it is deliberately: at this
stage a stable set of eight beats a noisy set of thirty. Fifty-plus is a
later problem, once tracking exists to justify it.

What changes is **shape**. Today all seven are `best {noun} for {x}` —
a Google query. Peec's published doctrine spans four shapes because that
is what people actually type into a chat box.

| # | Slot | Shape | Template |
|---|---|---|---|
| 1 | discovery | keyword | `best {nounPhrase} 2026` |
| 2 | audience | keyword | `best {nounPhrase} for {audience}` |
| 3 | usecase_a | keyword | `best {nounPhrase} for {useCases[0]}` |
| 4 | **problem_a** | **natural** | `How do I {problems[0]}?` |
| 5 | **problem_b** | **natural** | `What tools help me {problems[1]}?` |
| 6 | **comparison** | **vs** | `{comp1} vs {comp2} for {useCases[0]}` |
| 7 | alternatives | transactional | `alternatives to {comp1} for {context}` |
| 8 | branded | branded | evidence only, never scored |

Rows 4–6 are new shapes. Row 6 and 7 use harvested competitor names, which
is how a real buyer phrases a comparison.

**And the set is frozen.** On the first scan of a domain we generate and
store it; every later scan of that domain **reuses the stored set**
verbatim. That single change removes F1's 13-point swing and is what makes
a trend line honest. Regeneration only on explicit user request.

The existing validator still runs, plus one new check: reject a question
whose competitor slot is empty.

### W4 · Score on buckets, not exact rank — _free, removes most variance_

| Placement | Points |
|---|---|
| Top 3 | 10 |
| #4 – #10 | 6 |
| #11 or lower | 3 |
| Named, position unknown | 2 |
| Absent | 0 |

Re-scoring the ten runs from F3 under this scheme: every run scores **6**.
Ten out of ten identical, where exact-rank scoring gave 5, 6 and 7.

The `sqrt` curve stays — it is Trakkr's formula and we match it
deliberately — and the split into `broad` / `category` stays.

Also in this workstream: generation temperature → **0**, and the report
states the placement bucket rather than a false-precision `#6`.

### W5 · Make `brandPresent` mean what it says — _free_

Three tiers, in order:

1. the source domain **is** the brand's domain → owned
2. the brand name appears in the page **title** we already store → present
3. the brand name appears in the Tavily `content` snippet we already have → present

All three read data already in memory. No fetch, no credit. This corrects
the "sources you're on" metric, the citation-footprint diagnostic, and the
citation-gap summary at once.

Plus F4's fix: a harvested competitor must appear in **≥2 answers** to
enter the ranking table, matching Trakkr's own threshold.

---

## Part 3 — Build order

| Step | Work | Depends on | Cost |
|---|---|---|---|
| 1 | **W5** — brandPresent + competitor threshold | — | free |
| 2 | **W4** — bucket scoring, temperature 0 | — | free |
| 3 | **W1** — deep site read | — | free (HTTP) |
| 4 | **W2** — brand profile + `problems[]` | 3 | same 1 call |
| 5 | **W3** — 8 mixed-shape questions | 4 | no increase |
| 6 | **W3b** — freeze the set per domain | 5 | 1 DB column |

Steps 1–2 are independent and land the accuracy win immediately.
Steps 3–5 are one coherent change to question quality.
Step 6 needs a `prompt_set` column on `scans` and is what turns the
dashboard trend line from noise into data.

**Total new API cost: zero.** Every change is either free HTTP, a
reallocation of calls we already make, or arithmetic.

### Expected effect

| | Now | After |
|---|---|---|
| same-domain score spread | **13 points** | **≤3 points** |
| per-question rank wobble | 5–7 pts | **6, 6, 6…** |
| site text read | 264 chars | ~6,000 + 4 pages |
| question shapes | 1 | 4 |
| "sources you're on" | always 1 | actual count |
| trend line | our own noise | real movement |

---

## Part 4 — What we deliberately do not do

- **More prompts.** Fifty is where the category sits, and we will get
  there — after the eight we have are stable. Adding prompts to a noisy
  engine multiplies the noise.
- **Multi-model.** Real ChatGPT / Perplexity / AI Overviews is the genuine
  parity gap, and it is browser-automation infrastructure. It was never
  the reason for the zeros; it is a later, funded problem.
- **A smarter mention matcher.** All three competitors use string
  matching and Otterly deliberately reverted *to* it. Ours is the same
  class. Not the gap.
- **Absolute AI search volumes.** Nobody has them. All three ship
  estimates behind bars and buckets, and Peec is openly criticised for it.
