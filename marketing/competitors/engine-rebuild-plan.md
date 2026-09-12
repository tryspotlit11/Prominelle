# Engine Rebuild — Plan

_Written 2026-08-19. Nothing built yet. Review this, then we build._

Companion to `engine-teardown.md` (what the competitors do). This is what **we** do about it.

---

## Part 1 — The diagnosis, proven

You said: _"only the category question gets mentions, the rest get nothing."_ That is exactly right, and the cause is not subtle. I ran our real `categoryQuestions()` against the categories our own `derive.ts` is instructed to produce.

### Failure 1 — doubled noun

`derive.ts` tells the LLM, verbatim:

> _GOOD: "SEO tools", "email marketing", "project management", "CRM"._

Then `prompts.ts` appends `tools`. Actual output:

```
category = "SEO tools"
  Q1: Best SEO tools tools 2026
  Q2: What is the best SEO tools tool for small businesses?
  Q3: Which SEO tools tools do people actually recommend, and why?
```

Our own instruction file causes the bug. Any category ending in a generic noun fires it.

### Failure 2 — physical products get "tools" bolted on

```
category = "thermal paper"
  Q1: Best thermal paper tools 2026
  Q2: What is the best thermal paper tool for retail businesses?

category = "commercial lighting"
  Q1: Best commercial lighting tools 2026
```

Nobody on earth searches "best thermal paper tools". AI answers something adjacent, or returns generic software lists. **The citations we then collect are for the wrong topic entirely** — which poisons the source table, the gap map, and the competitor set all at once.

### Failure 3 — Q2 is singular, so it returns one brand

```
What is the best X tool for Y?
```

"What is **the best**" asks for **one** answer. The model obliges with one, maybe two names. A brand outside the top 2 can never appear.

Peec's published study (37,804 responses, 1,754 prompts) measured this directly:

> _"A ranking prompt leads to significantly more brand mentions in the answer (+20% average visibility)."_

Q1 is ranking-shaped and returns 5–10 brands. Q2 is singular and returns 1–2. **That alone explains most of what you observed.**

### Failure 4 — Q3 silently collapses

```js
feature && feature !== category ? "...best for {feature}?" : "...do people actually recommend, and why?"
```

`feature` comes from a nav-label regex looking for `checker|tracker|audit|analytics|…`. Real navs say "Product, Pricing, About, Blog, Login" — so it almost never matches, `feature` falls back to `category`, the condition is false, and **Q3 becomes the vague open-ended fallback on nearly every scan**. Open-ended questions produce prose, prose names few brands.

### Failure 5 — the fallback category is `"software"`

`if (!category) category = "software"` → `Best software tools 2026`. A question with no information in it.

### The chain, end to end

> weak questions → wrong/no brand names in answers → wrong citations collected → wrong competitor set harvested → meaningless score → dashboard that nobody would trust

**You diagnosed this correctly. The prompts are the root, everything downstream is a symptom.**

---

## Part 2 — The five workstreams

Ordered by dependency. W1 must land first; nothing else works without it.

---

### W1 · Brand profile — the foundation

**Problem:** `derive.ts` returns 4 thin fields (`brandName`, `category`, `audience`, `feature`), two of which are usually junk.

**Change:** return a richer, grammatically-usable profile.

| Field | Type | Purpose | Example (thermal paper co.) |
|---|---|---|---|
| `brandName` | string | identity | `Top Star Hitech` |
| `nounPhrase` | string | **the thing itself, complete** | `thermal receipt paper` |
| `isPhysicalProduct` | boolean | blocks software vocabulary | `true` |
| `audience` | string | buyer type | `retail business owners` |
| `useCases[]` | string × 2 | specific applications | `point of sale`, `credit card terminals` |
| `attribute` | string | adjective | `high quality` |
| `context` | string | setting / segment | `small businesses` |

**The one rule that matters:** `nounPhrase` must be a **complete noun phrase that needs no word appended**. Templates never add `tools`, `software`, or anything else. For software companies the LLM returns `email marketing software`; for physical goods it returns `thermal receipt paper`.

**Also fix:** delete the `"SEO tools"` example from the extraction prompt — it teaches the model to produce the exact shape that breaks us. Replace with examples that show the complete-phrase rule, including at least one physical product.

**Fallback ladder** (never emit junk):
1. LLM on homepage text
2. LLM on Tavily description (site blocked)
3. Heuristic from title/schema
4. If `nounPhrase` still generic → **fewer questions, not broken ones**

---

### W2 · The 8-question portfolio

7 scored (unbranded) + 1 evidence (branded). Templates are Trakkr's four observed shapes — verified live in their account — plus a discovery slot and the branded slot.

| # | Slot | Template | Intent | Winnable for a small brand? |
|---|---|---|---|---|
| 1 | Discovery | `best {noun} 2026` | commercial | **No** — and that's fine, it's the competitor harvest |
| 2 | Audience | `top rated {noun} for {audience}` | commercial | Sometimes |
| 3 | Use case A | `best {noun} for {useCase1}` | commercial | **Yes** |
| 4 | Use case B | `best {noun} for {useCase2}` | commercial | **Yes** |
| 5 | Attribute | `best {attribute} {noun} for {context}` | commercial | **Yes** |
| 6 | Comparison | `compare leading {noun} for {useCase1}` | commercial | **Yes** |
| 7 | Alternatives | `top alternatives for {noun} in {context}` | transactional | **Yes** |
| 8 | Branded | `What do you know about {brand}? …alternatives?` | branded | evidence only, never scored |

Worked example, thermal paper company:

```
1. best thermal receipt paper 2026
2. top rated thermal receipt paper for retail business owners
3. best thermal receipt paper for point of sale
4. best thermal receipt paper for credit card terminals
5. best high quality thermal receipt paper for small businesses
6. compare leading thermal receipt paper for point of sale
7. top alternatives for thermal receipt paper in small businesses
8. What do you know about Top Star Hitech? …
```

Compare to what we ship today: `Best thermal paper tools 2026`.

**Every template is list-shaped.** No "what is the best" singular. No open-ended "why". This is the +20% finding applied.

**Each question carries labels** — `branded: bool`, `intent: informational|commercial|transactional`, `shape: discovery|audience|usecase|attribute|comparison|alternatives`. We generate them so we know them for free. Peec only shipped this in Jul 2026; Otterly still doesn't expose it.

#### The validator — this is the "no stupid mistakes" part

Before **any** question reaches Tavily it must pass:

| Check | Rejects |
|---|---|
| No repeated adjacent word | `tools tools`, `paper paper` |
| No unfilled slot | `best  for ` |
| `nounPhrase` not generic-only | `software`, `solutions`, `products` |
| Length 20–90 chars | truncated or runaway strings |
| No duplicate questions in the set | wasted quota |

A failing question is **dropped, not sent**. Fewer good questions beats eight broken ones — and every rejected question is a wasted Tavily credit we don't spend.

Log every rejection so we can see which brands degrade and why.

#### Scoring change — two numbers, not one

Today one score is computed across all unbranded questions, which mixes an unwinnable question with winnable ones and produces a number that means nothing.

Split it:

- **Broad visibility** — Q1 only. _"Can you appear next to the category leaders?"_ Most small brands score 0 here, and that is honest and expected.
- **Category visibility** — Q2–Q7. _"Can you win where you actually compete?"_ This is the number that should move, and the one worth tracking.

Neither Otterly, Peec nor Trakkr splits this. It costs us nothing — it is a partition of data we already collect — and it turns a demoralising `0` into a usable diagnosis.

---

### W3 · Phrasing variants + blind spots

Trakkr's approach, and it is better and cheaper than repeat-running the same prompt.

**Mechanism:** for a question, generate 3 semantic variants. Rank each. Mark each:

| Dot | Meaning |
|---|---|
| 🟢 | named in top 5 |
| ⚪ | named, outside top 5 |
| 🔴 | **blind spot** — not named at all |

**The cost trick.** `generateAnswer(question, searchResults)` already exists in `lib/gemini.ts` and is currently unused in the scan loop. So:

```
1 Tavily search  →  results[]  →  3 × generateAnswer() with different phrasings
```

**Retrieval is shared; only generation varies.** Tavily cost is unchanged; the extra generations run on the free-tier LLM pool (`providers.ts` already has 5 providers).

**Honest limitation, to be stated in the report:** real phrasing variance happens at *both* retrieval and generation. Sharing retrieval measures generation-side variance only. We say so plainly — that is our positioning, not a weakness to hide.

**Scope:** variants on **3 questions** (Q3, Q4, Q6 — the winnable use-case ones), not all 8. Extra cost: 6 LLM calls, 0 Tavily.

---

### W4 · The five no-AI diagnostic checks

Trakkr's `/diagnose` rests on a 7-pattern rubric. **Five of the seven need no LLM at all** — just fetch and parse. This is the cheapest credible "why" in the category.

| # | Check | How | Cost |
|---|---|---|---|
| 1 | AI crawlers blocked | fetch site as `GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`; compare status codes; parse `robots.txt` | 4 HTTP |
| 2 | Schema missing | parse JSON-LD for `Organization`, `Product`, `FAQPage` | **0** — reuse existing site fetch |
| 3 | `llms.txt` absent | one GET | 1 HTTP |
| 4 | No citation footprint | already computed — `SourceEntry.brandPresent` across the list | **0** |
| 5 | Cited page is stale | `Last-Modified` on the pages that *do* mention us | ~3 HTTP |

Plus the join we can already do from existing data:

> _"This answer cited 6 pages. 4 of them name a competitor. You are on none of them."_

**Output format — steal Trakkr's honesty triad verbatim:**

```
what we think        (hypothesis)
what proves it       (evidence, with the real URL and real count)
what we couldn't check   (explicitly listed, not hidden)
```

Anything we couldn't verify renders as _"not enough data yet"_ rather than being quietly omitted. Saying what you didn't check is a feature.

---

### W5 · Cold-knowledge poll

One LLM call, **search disabled**: _"What do you know about {brand}?"_

This separates two completely different problems that today look identical:

| Result | Meaning | Fix |
|---|---|---|
| Model knows nothing | not in training data | brand awareness, long game |
| Model knows it, didn't cite it | in the data, not retrieved | citation/SEO problem, fixable now |

`ungroundedQuery()` **already exists** in `lib/gemini.ts`. This is one call and one report row. Highest insight-per-token in the entire category — Trakkr ships it as check #4 of their free Site Grader.

---

## Part 3 — Cost

| | Today | After |
|---|---|---|
| Tavily calls / scan | 4 (3 when discovery cached) | **8 (7 cached)** |
| LLM calls / scan | 1 (derive) | ~10 (derive + 6 variants + cold poll + diagnostics copy) |
| Plain HTTP / scan | 1 | ~9 |

**Tavily doubles. Nothing else costs money** — LLM runs on the free-tier pool, HTTP is free.

Tavily is the only real constraint. Two levers if the ceiling bites:
- Discovery question is already cached per category → free on repeat categories
- Drop Q5 (attribute) first — it is the least differentiated of the seven

> ⚠️ **Decision needed:** what is the actual Tavily monthly ceiling? At 8 calls/scan that halves our scan capacity. Confirm before we build.

---

## Part 4 — Build order

| Step | Work | Depends on | Risk |
|---|---|---|---|
| **1** | W1 — brand profile: new fields, fixed extraction prompt, fallback ladder | — | Medium — LLM output quality |
| **2** | W2a — the validator | 1 | Low |
| **3** | W2b — 8 templates + labels | 1, 2 | Low |
| **4** | W2c — split score (broad / category) | 3 | Low |
| **5** | W5 — cold-knowledge poll | — | **Very low** — function exists |
| **6** | W4 — 5 diagnostic checks + honesty triad | — | Low |
| **7** | W3 — phrasing variants + blind spot dots | 3 | Medium — needs report UI |

Steps 1–4 are the core and must ship together — they are one coherent change to the scan.
Steps 5 and 6 are independent and could ship first as quick wins.
Step 7 needs new report UI, so it goes last.

**80/20 call:** steps 1–4 are the 20% that fixes the 80%. Everything you complained about — weak prompts, weak tracking, wrong dashboards — is downstream of those four.

---

## Part 5 — What changes in the report

| Panel | Today | After |
|---|---|---|
| Metric strip | one meaningless `visibility` | **broad** + **category** visibility, split |
| Evidence panel | 4 questions | 8, each with an intent label |
| — | — | **new:** blind-spot dots per variant |
| — | — | **new:** "why you weren't named" — the 5 checks + the citation join |
| — | — | **new:** cold-knowledge row — _"does AI know you at all?"_ |
| Method note | generic | states the shared-retrieval limitation plainly |

---

## Part 6 — Decisions (resolved)

1. **Tavily** — Option B: free scan 4 questions (sahi wale), saved/tracked 8.
2. **Variant count** — 5 variants on 3 winnable questions (usecase_a, usecase_b, comparison).
3. **Ship order** — all 7 steps shipped together in one build.

---

## Part 7 — Build status

_Updated 2026-08-19. All workstreams built._

| Step | Status | Files |
|---|---|---|
| W1 — brand profile | **DONE** | `lib/derive.ts` — nounPhrase, isPhysicalProduct, useCases, attribute, context |
| W2a — validator | **DONE** | `lib/prompts.ts` — 5 checks, rejects before Tavily |
| W2b — 8 templates | **DONE** | `lib/prompts.ts` — all list-shaped, slot+intent labels |
| W2c — split score | **DONE** | `lib/scoring.ts` — broad/category/overall |
| W3 — phrasing variants | **DONE** | `lib/variants.ts` — 5 variants on 3 questions, blind spot dots |
| W4 — 5 diagnostic checks | **DONE** | `lib/diagnostics.ts` — crawler, schema, llms.txt, citation footprint, staleness |
| W5 — cold-knowledge poll | **DONE** | `lib/cold-poll.ts` — 1 LLM call, no search |
| Pipeline wiring | **DONE** | `app/api/scan/route.ts` — all features integrated |
| Report UI | **DONE** | `components/report/ReportView.tsx` — 3 new panels |
| Store types | **DONE** | `lib/store.ts` — variants, diagnostics, coldKnowledge fields |

---

## Part 8 — Post-build defects, found by scanning athenahq.ai

_2026-08-22. The engine was built and still returned 0 on a real company._

Five defects, each proven against a live scan rather than reasoned about.

### D1 · We graded the search API's summary, not an answer _(the 80%)_

`tavilySearch()` returns an `answer` field. Measured live it is **one
sentence, 483–758 characters, naming four to six products.** A consumer
assistant answering the same question names fifteen to twenty.

The proof, run on `best aeo and geo platform 2026`:

| Surface | Names AthenaHQ? |
|---|---|
| Tavily `answer` summary | **no** |
| The 10 pages Tavily retrieved | **yes** — on evertune.ai |
| An LLM reading those same 10 pages | **yes, at #9 of 20** |

The brand was in the retrieval the whole time. Grading the summary
manufactured the zero.

**Fix:** `ask()` now calls `generateAnswer()` on the retrieved results and
scores that. Same search credit, an answer shaped like the thing we claim to
measure. Falls back to the summary if the LLM fails.

### D2 · Competitors were compliance jargon

Live harvest for the same question: `AEO, GEO, RBAC, Scrunch, SOC, Type II`
— **five of six not companies.** The dashboard read _"Toughest competitor:
SOC — ahead by 75 on average."_

Three families, all vocabulary rather than products: compliance boilerplate
(SOC 2, RBAC, SSO), the category's own acronyms (AEO, GEO), and the AI
models under discussion (ChatGPT, Claude, Gemini).

**Fix:** `NON_BRANDS` set + `isNonBrandPhrase()` in `lib/brands.ts`.

### D3 · `extractBrands()` could not read a list

Latent until D1 made every answer a list — then catastrophic. On a
numbered list it recovered **0 of 7** real brands and kept the description
words instead: _Data, Explore, LinkedIn, Prompt_. The sentence-opener rule
treated every entry head as ambiguous grammar.

**Fix:** list-aware parsing — a `1.` marker means the head is the product
name. Recovery went 0/7 → **7/7**, and head-derived names outrank
description noise.

### D4 · Questions were built from the company's own marketing copy

Shipped into a live scan:

```
best aeo and geo platform for answer ai gives     ← site says "the answers AI gives"
best aeo and geo platform for brand ai trusts     ← site says "the brands AI trusts"
best leading aeo and geo platform for …           ← attribute was "leading"
```

The validator passed all three — they have no repeated word, no empty slot,
and correct length. Structure was never the problem; the modifiers were
sentence fragments.

**Fix:** `sanitizeModifier()` rejects any phrase containing a verb;
`sanitizeAttribute()` rejects superlatives; the validator rejects a dangling
preposition. Now produces `for brand monitoring`, `for citation tracking`.

### D5 · Failed calls were reported as findings about the brand

Two silent liars:

- A failed variant call became a **red blind-spot dot**. One scan showed 13.
- A failed cold poll became **"AI has never heard of you"** — with
  `rawResponse: ""` sitting right there in the payload.

Root cause of the cold-poll failure is worth recording: the prompt told the
model to reply with a scripted denial — `say "I don't have information about
X."` — and Gemini returned **`completion_tokens: 0` every time.** Asked the
same question plainly it answers in ~420 tokens.

**Fix:** `"unknown"` dot state and `available: boolean`; retry with a
429-aware backoff; cold poll moved before the variants so it isn't last in
the rate-limit queue; variants 5 → 3.

**Bonus finding from the rewrite:** the model *does* know "AthenaHQ" — as a
Philippines-based executive-assistant firm. Name collision, not absence. Now
reported as its own state, `recognition: "mismatch"`, because the fix it
implies is the opposite of the one a low ranking implies.

### D6 · The category cache served pre-fix answers

Keyed on `nounPhrase` with a 7-day TTL, so the discovery question kept
returning old summary-shaped answers — and a `broad` score of 0 — after the
pipeline started generating lists.

**Fix:** `CACHE_VERSION` prefix in the cache key.

### Result — athenahq.ai, same domain, before and after

| | Before | After |
|---|---|---|
| broad visibility | 0 | **32** |
| category visibility | 0 | **50** |
| named in | 1/8 | **5/8** |
| competitors | SOC, RBAC, Type II | AirOps, Bluefish, Conductor, Evertune |
| rank | #4 of 5 _(behind SOC and RBAC)_ | **#2 of 6** |
| entries per answer | 0 | **7–20** |
| fake blind spots | 13 | **0** |
| cold poll | silently failing | `mismatch` — namesake found |

### Still open

Multi-model. We run one retrieve-then-answer path; the competitors query
ChatGPT, Perplexity and Google AI Overviews directly and show a per-model
breakdown. That is a real parity gap — but it was never the reason for the
zeros.
