# The Engine — how Otterly, Peec and Trakkr actually work

_Researched 2026-08-19. Sources: Otterly's full OpenAPI spec (147 KB, 24 paths, 82 schemas) + help centre; Peec's fully public `docs.peec.ai` incl. Customer API and MCP reference; Trakkr's logged-in app explored directly in Chrome._

This document is only about the **engine** — what questions get asked, how they're generated, how a mention is detected, and how "why weren't you named" gets answered. UI and pricing are covered in `otterly-vs-trakkr-teardown.md`.

---

## 0. The four findings that matter

**1. All three detect mentions with plain string/regex matching. So do we.**
Otterly *downgraded* to text matching deliberately in Nov 2025: _"The updated brand detection is primarily text based… we look for an exact match of these words within the AI responses."_ Peec exposes a literal `regex` field on the brand object and tells users to write their own. Our `(?<![a-zA-Z0-9])name(?![a-zA-Z0-9])/i` is architecturally the same thing. **This is not our weakness.**

**2. None of them run a prompt more than once per day.**
Verified three ways for Peec (credit doc: _"1 prompt x 1 model x 1 day = 1 credit"_), by grep for Otterly (`runCount`, `sampleSize`, `variance`, `confidence`, `stdDev`, `samples` — all zero hits in the spec), and by Trakkr's own research docs (_"Each question is sampled once"_).

**But Trakkr has a better answer than repetition, and it is cheaper.** Instead of running the same prompt 5×, they generate **5 semantic variants** of it and rank each one. Each variant gets a coverage dot: **green** = top 5, **grey** = appeared outside top 5, **red** = didn't appear at all (a **"blind spot"**). They also use cross-**model** disagreement (`model_consistency_score`) as their noise measure instead of cross-**run** disagreement.

This matters for us: **phrasing fan-out costs the same as N-sampling but produces a finding, not just an error bar.** "You rank #3 for this phrasing and vanish for that one" is a sellable insight. "Your score is 47 ± 6" is not. This supersedes the earlier "run it 5 times" idea.

**3. Prompt count is the real gap — and it is enormous.**

| | Prompts tracked |
|---|---|
| Otterly doctrine | _"~100 per country, per language, per product category; 50 is the floor, never fewer"_ |
| Otterly warning threshold | fires `prompts_count` recommendation below **15 per country** |
| Peec Starter → Advanced | 50 → 150 → 350 |
| Trakkr Growth | 50 tracked, **506 analyzed** in Research |
| **ReachRadar** | **4** |

Four is two tiers below Otterly's own defined failure threshold. This is the single biggest difference between us and them, and it is not a technology gap.

**4. Their recommendation engines are rule-based, not AI.**
Otterly's 17 recommendation types all fire off one shape: `(a cited URL) × (competitor present) × (you absent) → classify the domain → pick the play`. No new API calls. It is pure post-processing of data **we already collect**. This is the highest-ROI thing on this entire page.

---

## 1. How prompts get generated

### Otterly — a front-loaded wizard, then immutable forever

The monitoring API has **zero** prompt intelligence. The whole `Prompt` object is six fields:

```
id, prompt, country, tagIds[], intentVolume, createdDate
```

No `promptType`, no `funnelStage`, no `branded` flag, no `topic`, no `persona`. All intelligence lives in a separate **AI Prompt Research** wizard, 8 inputs:

> Brand & Domain → Brand Description → Competitors → Topics → Personas → Search Console → SEO Keywords → Email

Plus country (or Worldwide) and one of 14 languages. Output is a reviewable list with intent-volume estimates. Stated focus: _"bottom-of-the-funnel, non-branded prompts"_ with _"high buying intent."_

Observed live in their app, the wizard offers three entry modes:
1. _"I have SEO keywords and want help turning them into Search Prompts"_ (up to 20 keywords, one per line)
2. _"I have a specific URL and want to discover which prompts are driving traffic"_
3. _"I want to brainstorm new Search Prompts based on my brand"_ → Brand Name, Brand Domain, Brand Industry, Language, Country

Prompt text and country are **immutable after creation**. One prompt = one country, so 3 countries costs 3× quota.

**But classification exists server-side, just unexposed.** Three tells in the spec:
- `prompt_diversity_tofu` returns `{totalPrompts, tofuCount, tofuPercentage}` → they TOFU-classify every prompt
- `prompt_diversity_branded_prompts` returns `{totalPrompts, brandedCount, brandedPrompts[]}` → branded/unbranded classifier
- `improve_existing_content` data carries `intent: string`, example value `"comparison"`

Users see funnel stage only as a manual tag (spec's own example: `{"name": "Funnel - BoFu", "color": "gold"}`).

### Peec — auto-classification is shipped, and it's the best of the three

Three creation methods: **AI Suggestions** (from website + industry context + existing prompts), **manual**, **bulk CSV** (prompt text, location code, topic, tags).

A **Brand Profile** is auto-extracted on domain connect — company name, what you do, market segment, brand identity (premium/challenger/enterprise), target audience, products/services. Their doc states the causal chain plainly:

> _"Accurate profile = better topics = more relevant prompts = more actionable insights."_

Since **Jul 6 2026** every prompt is auto-classified on two axes, both exposed as dashboard filters:

- **Branding** — Branded vs Non-branded. Branded includes prompts naming your brand *or any competitor*.
- **Intent Type** — three values:
  - *Informational* — "user wants to understand something"
  - *Commercial* — "user is comparing options"
  - *Transactional* — "user is close to a decision"

User-defined organisation on top:
- **Topics** — folder-like, **one per prompt**. Recommended 3–5 broad ones. They _"unlock better prompt suggestions from our AI engine."_
- **Tags** — **many per prompt**, free-form, with **Tag Groups** for namespacing (this is how persona/funnel-stage is done).

Their published editorial doctrine (from their blog, not a product feature):

| Stage | Count | Example |
|---|---|---|
| Awareness | 10–20 | "Are electric cars expensive to maintain?" |
| Consideration | 20–30 | "Best electric cars under $50k" |
| Purchase | — | "Where can I buy [product]?" |
| Brand evaluation | — | "Tesla vs Rivian" — _"Track separately… to keep your visibility metrics clean"_ |
| Geographic | — | "Best [category] in [city]" |

And an **Intent + Context** framework: Intent = the core request ("What's the best…", "Compare…"); Context = constraints (audience, use case, budget).

### Trakkr — templated long-tail, and the templates are visible

Observed live in a logged-in account, 23 auto-generated prompts. Four template patterns, unmistakable:

```
best {specific product} for {use case}
top rated {specific product} for {audience}
compare leading {specific product} for {use case}
top alternatives for {specific product} in {context}
```

Real examples pulled from the account:

- `best commercial grade led strip lights for architectural accents`
- `top rated led solar area lights for municipal projects`
- `compare leading outdoor solar street lamps for security lighting`
- `top alternatives for commercial recessed lighting in large facilities`
- `best thermal paper rolls for commercial point of sale`

**Note what is absent: the word "tools".** Every one of these is a physical product. The template adapts to the category because the noun slot is filled with a specific product descriptor, not a generic category word.

Prompt table columns: `PROMPT · TAGS · AI VOL · 7D · SCORE · Δ · ON · ADDED`. Each row has a per-prompt sparkline and a **Diagnose** link. Header shows **"23 blind spots"** — prompts where you never appear.

Two generation surfaces: **"Suggest tags"** (AI-tags an existing set) and **"Explore prompt ideas"**.

`/research` is the discovery engine — _"Find the prompts where {Brand} should appear"_, **506 prompts** analyzed, with a position distribution of **Top 3 / #4-10 / Missing** and filters `All | Top 3 | Close | Missing`. The **"Close"** filter is the sharpest idea in it: prompts where you nearly rank.

---

## 2. Search volume on prompts

All three attach demand estimates. None of them are honest numbers.

- **Otterly `intentVolume`** — _"Estimated search interest for the intent behind each prompt. Higher means a topic your audience is actively searching for."_ (verbatim from their UI tooltip). Built on an _"algorithm based on Google's search volume methodology."_ Returned as a raw number via API (`1200`, `12500`), shown as a **5-segment bar** in the UI.
- **Peec Prompt Volume** — a **1–5 score**, _"Demand assessment using a 1-5 scale based on search trends and AI conversation data."_ Their most-criticised metric. A user quoted in a competitor's review: _"We were totally dissatisfied with the search volumes"_ and _"Does very high indicate 1,000 or 1 million searches? That's anyone's guess."_
- **Trakkr AI VOL** — bucketed ranges: `200-1K`, `50-200`.

**Takeaway:** nobody has real AI-query volume data because no platform publishes it. All three ship an estimate and hide the precision behind bars or buckets. A bucketed range with an honest label is fully competitive here.

---

## 3. Run mechanics

| | Otterly | Peec | Trakkr |
|---|---|---|---|
| Cadence | Daily, _"not at the same hour each day"_ | Daily (weekly on some agency plans, ⅓ the credits) | Daily, **3:00 AM UTC** |
| Runs per prompt per model per day | **1** | **1** | **1** |
| User-triggered re-run | No | No | Scale+ only, max **2/day** |
| Engines | 7: chatgpt, google, perplexity, copilot, google_ai_mode, gemini, claude | 11 incl. Amazon Rufus; self-serve picks 3 | 8: ChatGPT, Claude, Gemini, Perplexity, AI Overviews, Grok, Meta AI, DeepSeek |
| Collection | Browser automation against the real web UI (_"posting questions through the website of the AI search"_). **Exception: Claude via API.** | _"advanced UI scraping… as real users do, rather than relying on APIs"_ — model ids literally end `-scraper` | — |
| Geo | `country` on prompt, `^[a-z]{2}$`, **`uk` not `gb`**, immutable | `user_location.country` on prompt; 80+ regions claimed | **brand-level** primary market, not per-prompt |
| Variance strategy | accumulate days | accumulate days | **5 phrasing variants + cross-model agreement** |

**Why they scrape instead of using APIs** — Otterly states it directly: _"API-based data can be limited, filtered, or structured differently from what users see in real interactions."_ Peec's scraping is what lets them capture AI Overviews, AI Mode, Copilot, Rufus, **ads**, and **fan-out queries** at all. This is their genuine infrastructure moat and it is expensive to replicate.

### The variance question

Otterly's help centre concedes the problem and sells the fix as cadence:

> _"AI search responses aren't deterministic; the same prompt can return different results on different runs."_

Their answer is sample-by-accumulation. A 7-day window × 7 engines = **49 samples per prompt**. That is genuinely a real statistical mass — I under-rated this in the earlier teardown. It costs them a full day of latency before the first data point exists, and it cannot work at all for a one-shot scan.

Peec's own published research (37,804 responses, 1,754 prompts, 5 engines) measures exactly how much phrasing moves the number:
- visibility dropped **2.40 points (~50% relative)** when prompt cosine similarity fell to 0.35–0.39
- _"A ranking prompt leads to significantly more brand mentions in the answer (+20% average visibility)"_

They know variance is real. They have not productised a response to it. Their credit model prices runs 1:1, so they're economically discouraged from doing so.

---

## 4. Mention detection — the reassuring part

### Otterly (verbatim, dated Nov 27 2025)

> _"The updated brand detection is primarily text based, meaning: we look for a brand name match based on text."_

Define `"Coca Cola"` and `"Coca-Cola"` and they _"look for an exact match of these words within the AI responses."_ They **removed** a smarter system to get here — _"Previously, OtterlyAI relied on a brand detection algorithm to identify brands."_

Their edge is not the matcher. It is that the **user supplies the variation list** — `brandVariations[]`, `brandDomainVariations[]`, `brandDomainWildcard` — and that it runs against 7 engines daily.

### Peec

Brand object carries `name`, `domains[]`, **`aliases[]`**, and an explicit **`regex`** field. The UI asks for Display Name, **Tracked Name** (_"the actual term Peec searches for in AI responses"_), Domain, and Regular Expression. Tracked name is case-insensitive; regex is case-sensitive. Their own disambiguation examples: `(Apple|APPLE)`, `(Apple\s)` to avoid matching "pineapple".

Guidance is telling: _"focus on how people actually refer to the brand in conversation"_ — use "BMW" not "BMW Deutschland". **Ambiguity is the user's problem to solve.**

Competitor auto-discovery uses a concrete threshold: brands mentioned alongside yours _"at least twice"_ get suggested.

### Position

- **Peec** — `brands_mentioned[].position` = **mention order within the answer**, aggregated as `sum(position_sum)/sum(position_count)`. Caveat worth noting: it's ordinal order, not endorsement. A brand named first in a "brands to avoid" list scores position 1.
- **Otterly** — `brandMentions` per response is only `{brand, isMainBrand, mentions:count}`. **No position, no snippet, no per-mention sentiment.** Position and sentiment exist only in aggregates. They compute and discard the detail.

### Our position

Ours is `(?<![a-zA-Z0-9])name(?![a-zA-Z0-9])` case-insensitive. Same class. What we lack is only the **variations list** — one field, closes most of the false-negative gap.

---

## 5. The "why weren't you mentioned" layer

### Otterly — 17 rules, and the rule table is public

Endpoint: `GET /v1/reports/brand/{reportId}/recommendations`

Item shape: `{ id, engine, type, checkerType, group, priority, score, state, status, todoId, data, copy }`

- `group`: `general | off_page | on_page`
- `checkerType`: `prompts_sufficiency | prompt_diversity | crawlability | entity`
- `state`: `suggested → todo → archived → removed`
- `status`: `notStarted → inProgress → complete`

**The complete trigger table:**

| Type | Fires when |
|---|---|
| `prompts_count` | Fewer than **15 prompts per country** |
| `prompt_diversity_branded_prompts` | Any branded prompt exists |
| `prompt_diversity_tofu` | More than **10% TOFU** prompts |
| `crawlability_check` | 0 domain citations on an AI engine |
| `brand_mention_check` | Zero brand mentions across prompts |
| `content_partnership_opportunities` | Competitor cited on blog/brand page, you aren't |
| `reddit_thread_opportunities` | Competitor cited on Reddit, you aren't |
| `get_mentioned_on_existing_media_press_release` | Competitor cited in media, you aren't |
| `media_press_release_say_thank_you` | Your brand **is** cited in media |
| `write_press_release` | Competitor visible on high-volume prompts |
| `create_youtube_videos` / `collaborate_with_youtubers` | Competitor cited in video sources |
| `drive_conversation_on_social_media_topics` | Competitor cited on social, you aren't |
| `improve_wikipedia_presence` | (Encyclopedia-category gap) |
| `create_content_on_page` | 0 mentions + 0 citations, competitor visible |
| `improve_existing_content` | Zero mentions **but** your domain ranks on Google |

Every rule reduces to: **a cited URL, a competitor present in it, you absent from it, classified by domain category.**

**The `copy` object is what turns a metric into a product:**

```
title       "Short action title"
headline    "One-line summary of the recommended action"
reasoning   "Why the recommendation was raised, formatted as Markdown"
suggestions string[]  "Suggested next steps, each Markdown"
```

Verbatim example from their spec — note it inlines the real URL, real count, real window, real competitor:

> **title:** "Find Content Partnership Opportunities"
> **headline:** "Get Adidas featured in this article on Best Running Shoes of 2025, Tested & Reviewed"
> **reasoning:** "This page [Best Running Shoes of 2025…](https://…) is cited by AI Search Engines **7 times in the last 7 days** — and it currently mentions **Nike** but not **Adidas**. That means AI Search Engines already trust this source and use it to answer prompts relevant to you. Getting **Adidas** included here could directly improve your visibility in AI responses."
> **suggestions:** ["- Reach out to the site owner or author and pitch Adidas as a relevant addition", "- Offer a guest contribution, expert quote, or data point they could include", …]

The `data` payload carries the evidence: `url`, `title`, `domain`, `domainCategory`, `citations` count, `mentionedCompetitors[]`, and `prompts[{promptId, prompt}]`.

**No LLM is needed at recommendation time except to write the copy.**

### The domain category enum — backbone of the whole thing

```
Social Media | Community/Forum | Brand | Encyclopedia | News/Media |
Blogs/Personal Sites | Government/NGO | Education | Video |
Competitor | Others | Unclassified
```

Reddit → Community/Forum → fires the Reddit play. YouTube → Video → fires the video play. Wikipedia → Encyclopedia → fires the Wikipedia play. **A static domain→category map plus a few heuristics unlocks 9 of the 17 rules.**

### Peec — source clusters, never individual answers

Their **Actions** feature groups sources into content-type clusters (editorial listicles, Reddit discussions, product pages), computes a **Relative Opportunity Score 1–3** from `how often models used this source × how much you appear vs competitors`, and splits On-Page / Off-Page.

Their gap-analysis workflow defines a **Gap score** = _"how many of your tracked competitors are mentioned in each source, multiplied by how often AI uses that source."_

Five source classifications, each with a prescribed play:

| Class | Play |
|---|---|
| Editorial | _"digital PR and journalist outreach"_ |
| Corporate | _"partnerships and directory listings"_ |
| UGC | _"authentic community engagement"_ |
| Reference | _"information updates through proper channels"_ |
| Your own website | _"content structure optimization"_ |

**But it never explains a single answer.** Independent reviews land on this consistently: _"Peec is a monitoring tool rather than an optimization one: it shows what is happening and where, but it does not run a site audit, hand back a prioritized fix list, or tell a team how to earn the citations it is missing."_

The data to do answer-level attribution is sitting right there in their chat object (`sources[]` × `brands_mentioned[]` co-occurrence). They just don't join it.

### Trakkr — the only one with a per-answer diagnose

`/diagnose` — _"Diagnose tells you why the answer looks the way it does, with you in it or not, and exactly what would change that."_ **`Diagnose` is a link on every single prompt row**, so it runs per-prompt. None of the others ship anything equivalent.

**The critical structural insight: Diagnose is a JOIN, not a prompt.** Two legs run in parallel, then one synthesis:

- **Leg 1 — live query** to 4 models only (ChatGPT, Claude, Gemini, Perplexity). Captures answer, your position, co-mentioned brands.
- **Leg 2 — pull every evidence pack Trakkr already holds** on this prompt: canonical visibility score, ranking trajectory (`rising/declining/stable/volatile`), phrasing variants and how rank moves across them, citation sources, **your own pages including the schema they carry**, brand perception themes, Reddit threads in the category, and **any prior diagnoses on this prompt**.
- **Synthesis** — all of it into a single **Gemini Flash** call writing against a strict schema.

You cannot replicate this with a better prompt. You replicate it by accumulating the evidence packs first.

One design rule worth copying verbatim: _"The visibility number in the brief is the one from your Prompts page, not a fresh recomputation… so you never get two different 'how visible am I' numbers from two different Trakkr pages."_

**The 7 recurring root causes — effectively their whole diagnostic rubric:**

| Pattern | Action | Needs an LLM? |
|---|---|---|
| No crawlable answer exists | create the content | no |
| Thin or missing schema (FAQ, Product, Organization) | add schema | **no** |
| Crawlers can't see you (GPTBot/ClaudeBot/PerplexityBot blocked, llms.txt missing) | unblock | **no** |
| No citation footprint | get listed, pitch publications | **no** |
| Cited page is hurting you (outdated/off-message) | update that page | **no** |
| Phrasing trap | track losing variants | no |
| Competitor wins on substance | read the gap | yes |

_"A single diagnosis usually surfaces two to four of these, ordered by how much they are costing you."_ **Five of seven need only a fetch and a parse.**

**The honesty triad — steal this outright.** Their schema explicitly separates three things:

```
hypothesis_factors    what we think
validation_evidence   what proves it
missing_evidence      what we couldn't check
```

Every claim carries a clickable inline `[r1]` evidence chip, and missing packs collapse to _"not enough data yet."_ Saying what you couldn't check is a feature, and it costs nothing.

**Guardrails:** re-running the same query within 30 days returns the existing brief instead of burning a credit. Brand-scoped — you cannot diagnose a competitor. ~1 minute per run.

---

## 6. Metric definitions — exact, verbatim

### Otterly

| Metric | Definition | Formula |
|---|---|---|
| Brand Coverage | _"Percentage of AI responses to this prompt that mention your brand"_ (UI tooltip) | prompts mentioning brand / all prompts |
| Share of Voice | _"The share of my brand compared to all brands"_ | my mentions / total brand mentions × 100 |
| Average Position | _"Average position of brand in AI answers"_ | Σ(positions) / #prompts where brand appeared |
| Domain Coverage | _"Percentage of prompts that cite my domain compared to all prompts"_ | prompts citing domain / all prompts |
| NSS | _"the balance between positive and negative references"_ | (Pos − Neg) / Total × 100, range −100…+100 |
| **Likelihood to Buy** | derived from average position | `10 + ((5 − avgPosition) / 4) × 90`, floored at 10% |
| Brand Visibility Index | 2-axis quadrant, top 10 brands | x = Brand Coverage, y = Likelihood to Buy → Leaders / Niche / Low Conversion / Low Performance |

`averageRank`, `citationShare` and `visibilityScore` are returned by the API but **never defined publicly**.

Note the plural in the Brand Coverage tooltip — _"percentage of AI **responses**"_. Their unit of measurement is the response, not the prompt, which is how a percentage exists at all.

### Peec — the aggregation formulas leak the internals

```
sentiment       = ((sum(sentiment_sum) / sum(sentiment_count)) / 2 + 0.5) * 100
position        = sum(position_sum) / sum(position_count)
visibility      = sum(visibility_count) / sum(visibility_total)
share_of_voice  = mention_count / sum(mention_count)
```

The sentiment formula gives away that raw sentiment is stored **per-chat on a −1…+1 scale** and linearly rescaled to 0–100. Which also explains their docs' note that _"most sentiment scores fall between 65 and 85"_ — raw values cluster around +0.3 to +0.7, so the 0–100 scale is heavily compressed. It looks like a 0–100 score; it behaves like a 30-point band.

Worked example they publish: a brand with 4 mentions against a competitor's 12 has **40% Visibility but 25% Share of Voice**.

Source metrics, verbatim:
- **Retrieved** — _"Percentage of chats where at least one URL from this domain appeared as a source."_
- **Retrieval Rate** — _"Average number of times a URL from this domain appeared as a source per chat."_
- **Citation Rate** — _"Average number of times the domain was explicitly referenced in response text when used."_

And a genuinely sharp distinction worth adopting:

> **"Sources are all URLs AI models access during response generation, while citations are sources explicitly referenced in the response text."**

---

## 7. `webSearchQuery` — the thing worth stealing most

Both Otterly and Peec capture the **actual sub-queries the engine fired** while composing its answer.

- Otterly: `webSearchQuery: string[]` on every `AiResponse`. Example: `["best running shoes 2025", "top running shoes for marathon"]`
- Peec: `queries[]` on every chat, surfaced as a dedicated **Query Fanouts** page (Jul 2026)
- Trakkr: `/citations` has a **Queries** tab; their research page promises _"which search queries models use to retrieve information about you"_

This is **observed ground truth**, not simulation — scraped from the engine's visible "Searching the web for…" affordance. It directly explains *why* certain sources got cited.

Note the arbitrage: Otterly also sells a separate **Query Fan-Out** tool that *simulates* this with an LLM (`expandedQueries[{query, type, userIntent, reasoning}]` plus a `reasoningForCount` justification). The observed version is strictly better and they get it for free on every run.

---

## 8. What ReachRadar should actually do

Ordered by ratio of impact to effort.

### Tier 1 — cheap, and closes most of the credibility gap

**1. Fix the `tools` bug. This is a real defect, not a nicety.**
Every one of our templates hardcodes the word "tools":

```
Best {category} tools 2026
What is the best {category} tool for {audience}?
Which {category} tools are best for {feature}?
```

Scan a lighting manufacturer and we ask *"Best commercial lighting tools 2026"* — broken English that returns garbage. Compare Trakkr's real output: `best commercial grade led strip lights for architectural accents`. Their noun slot holds a **specific product descriptor**; ours holds a category plus a hardcoded software word. Derive a `nounPhrase` from the site and drop `tools` entirely.

**2. Raise prompt count from 4 to 12–15.**
Otterly's own engine fires a warning below 15 per country. Four is two tiers below their defined failure threshold. This costs Tavily quota and nothing else. If quota won't allow 15 on the free public scan, the honest framing is *"directional sample"* — and prompt count becomes the natural upgrade meter, exactly how all three price.

**3. Add a brand variations list.**
One field. `variations: string[]` merged into the match regex. Closes most false negatives (Coca-Cola / Coca Cola / Coke). This is literally all Otterly has over us on detection.

**4. Classify and label every prompt.**
Attach `branded` (bool) and `intent` (`informational | commercial | transactional`) to each question at generation time — we generate them, so we know. Peec only shipped this in Jul 2026 and Otterly doesn't expose it at all. Showing labelled prompts is a visible feature neither of them had a year ago.

**5. Phrasing fan-out instead of repeat runs.**
Generate 3–5 semantic variants of each question and rank each. Same cost as running one prompt 5×, but it produces a **finding** rather than an error bar: _"you rank #3 for this phrasing and vanish for that one."_ Trakkr's entire UI for it is a green/grey/red dot per variant plus the word **"blind spot"**. This supersedes the earlier N-sampling idea and is strictly better.

**6. The cold-knowledge poll — highest insight per token in the whole category.**
One LLM call with **search disabled**, asking what the model knows about the brand unaided. This separates _"not in the training data"_ from _"in the data but not retrieved"_ — two completely different problems with completely different fixes. Trakkr ships it as check #4 of their free Site Grader. One call, enormous diagnostic value.

### Tier 2 — the highest-ROI item on this page

**7. Build the rule-based recommendation engine.**

Two pieces:

- **A domain→category map.** Adopt Otterly's 12-value enum. A static list (reddit.com → Community/Forum, youtube.com → Video, wikipedia.org → Encyclopedia, g2/capterra → Review, techradar/pcmag → News/Media…) plus TLD heuristics covers the long tail. This unlocks everything downstream.
- **The rule.** For every cited URL: is a competitor named in it? Are we absent? What category is the domain? → emit a recommendation with a **`reasoning` string that inlines the real URL, real citation count, real competitor name, and real time window**, following Otterly's `copy` template.

This requires **no new API calls**. It is post-processing over data our scan already returns. It is the difference between a number and a product.

**8. Answer "why not in this answer" — with the 5 checks that need no LLM.**

Trakkr's 7-pattern rubric is the target, and **five of the seven are pure fetch-and-parse**:

| Check | How |
|---|---|
| Crawlers blocked | fetch the site as `GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot` — compare status codes |
| Schema missing | parse JSON-LD for Organization / Product / FAQ |
| llms.txt absent | one HTTP GET |
| No citation footprint | we already compute this — `SourceEntry.brandPresent` across the list |
| Cited page is stale | `Last-Modified` / visible date on the pages that *do* mention us |

Combined with the source list we already have — _"this answer cited 6 pages; 4 of them name a competitor; you're on none"_ — that is a real diagnosis built entirely from data in `QuestionData.citations` + `SourceEntry.brandPresent`.

Ship it with the honesty triad: what we think, what proves it, **what we couldn't check**.

**9. Use their exact vocabulary for the honest bits.**
Trakkr publishes an `earn rate` that excludes unmeasurable cases, freezes measurement windows *before* work starts, and uses the phrase _"coincided with"_ rather than claiming credit. They also publish a **null result** on their own llms.txt tool: _"The honest null result: llms.txt shows no citation lift."_ They ship the tool and tell you it doesn't work. That is the most defensible ground in this category and it costs nothing but nerve.

### Tier 3 — structural, needed for the product to have a reason to exist

**10. Capture the engine's own search queries.**
If Tavily surfaces the sub-queries it ran, store them per question. This is the highest-value field in Otterly's entire response object and all three treat it as a headline feature.

**11. Time-series.** Covered separately — one run per day accumulated over weeks is the entire basis of every metric these three sell. A one-shot scan structurally cannot produce coverage percentages, deltas, or New/Increased/Stable/Decreased/Lost buckets.

---

## 10. Two things we already have right

**Our visibility score is literally Trakkr's formula.** Theirs, verbatim from their docs:

```
raw   = (sum of position scores) / (prompts × models × 10) × 100
score = 100 × √(raw / 100)
```

Ours in `lib/scoring.ts` is the same expression, sqrt and all. The code comment already says "Trakkr-style position scoring" — so this was a deliberate copy and it landed correctly. Note their own agent flags that the square root _"flatters low scorers"_; that's a fair criticism of both of us, and it's a deliberate choice we documented.

**Our competitor harvesting is the same idea as theirs.** Trakkr: _"We extract every brand mentioned in the answer"_, with a threshold that a brand must appear in _"more than a single one-off response"_ to reach the leaderboard. That threshold is the one thing we're missing — and it's exactly what would have filtered out the SKU noise in their own list (§9).

---

## 11. Their soft spots, if we ever position against them

- **Trakkr's "60+ triggers"** is really **27**. The 60+ figure is their count of *AI crawler bot varieties*, a different number entirely.
- **Trakkr's "ranked by impact and effort"** is a 3×3 LLM-assigned label (`low`/`medium`/`high` on each axis) with a lookup-table `priority_score`, not a model. `quick-win` = low effort + high impact. Fully within reach today.
- **Peec's sentiment 0–100** is a rescaled −1…+1 raw value; their own docs admit _"most sentiment scores fall between 65 and 85."_ It looks like a 100-point scale and behaves like a 20-point one.
- **Peec's prompt volume** is a 1–5 bar with no absolute number, and they are openly criticised for it.
- **Otterly's `visibilityScore`, `averageRank` and `citationShare`** are returned by their public API and **never defined anywhere in public docs.**

### What NOT to chase

- **A smarter mention matcher.** All three use string matching and Otterly deliberately reverted *to* it. Adding variations is enough; an LLM extractor would put us ahead, but it is not where the gap is.
- **Browser-automation scraping of real AI UIs.** This is Peec's and Otterly's genuine infrastructure moat and it is expensive. Our retrieve-then-answer path is defensible if we keep describing it honestly.
- **Absolute AI search volumes.** Nobody has them. All three ship estimates behind bars and buckets, and Peec gets openly criticised for it. A bucketed range with an honest label matches the field.

---

## 9. One honest observation about Trakkr's data

Their dashboard leaderboard claims **504 brands** in the category. Reading the actual list, it contains:

- `2 1/4" x 85' Thermal Rolls`, `3 1/8" x 230' Thermal Rolls`, `4" x 80' Thermal Rolls` — product SKUs, not brands
- `Acuity Brands`, `Acuity Brands (Lithonia Lighting)`, `Acuity Brands Holophane`, `Acuity Brands Juno`, `Acuity Brands nLight` — one company listed five times
- `API`, `ALPHA` — extraction noise

And brands sitting at score **0** still display weekly deltas of `+5`, `-4`, `+2`. A brand at zero cannot move by −4. Either the delta is computed against something not shown, or it is noise rendered as signal.

Their brand extraction is the same class of problem as ours (`lib/brands.ts` capitalised-token harvesting) and it is visibly noisy at scale. **Entity deduplication and an honest "—" for brands with no data is a real quality win available to us**, and it costs nothing but care.
