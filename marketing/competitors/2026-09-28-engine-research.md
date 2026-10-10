# Engine research: how to make ReachRadar's data accurate

_28 Sep 2026. Public sources only, no logged-in trials. Builds on `engine-teardown.md` (Aug) and `2026-09-27-top5-product-shape.md`. Vendor studies are marked [vendor]._

## 1. The four facts that change our plan

1. **API/simulated answers are not what users see.**
   - A 1,000-prompt study [vendor, Surfer, 25 Sep 2026] found only 15–32% of brands overlap between API answers and the real app, and 5–27% of cited sources. https://surferseo.com/blog/llm-scraped-ai-answers-vs-api-results
   - A Harvard/BIDMC audit [academic] found similar gaps. https://arxiv.org/abs/2609.00319
   - Our Tavily + Gemini answer is a simulation of a simulation, so it must stay labelled as a proxy.
2. **Rank is noise. Mention rate is signal.**
   - SparkToro/Gumshoe (2,961 runs) found the same brand list came back less than 1 time in 100. How often a brand appears across many answers was stable. https://sparktoro.com/blog/new-research-ais-are-highly-inconsistent-when-recommending-brands-or-products-marketers-should-take-care-when-tracking-ai-visibility/
   - **Rule:** report "named in X of N answers" with a range. Never show a precise "AI rank".
3. **Breadth beats repeats.**
   - Rewording a prompt changes brands more than re-running it does (Jaccard 0.29 vs 0.50–0.61). https://arxiv.org/abs/2605.27440
   - Profound [vendor] found 1 run a day lands within ~2 points of 10 runs a day. https://www.tryprofound.com/blog/is-once-a-day-enough
   - **Rule:** 1 run per prompt per engine per day, many prompts grouped by topic, and a noise band from history.
4. **Real UI data is now cheap to buy, so we don't need to build our own scraper.**
   - Everyone serious (RadarKit, Profound, Peec, Otterly, Semrush) collects from the real browser UI. Third-party scraper APIs sell the same output.

## 2. RadarKit engine (the founder's top pick)

Sources: https://radarkit.ai/docs/openapi.yaml, the public JS bundles, and James Dooley podcast episodes 519, 530, 531 and 548.

- **Collection:**
  - An in-house browser prompts 6 engines through their web UIs, using residential and 4G proxies. One country per project, chosen from 60.
  - **One answer per prompt × model × refresh.** No repeat sampling.
  - Nightly batch. The Lite plan refreshes every 72 hours. "Run now" costs 1 credit and takes 15–30 minutes.
- **Stored per answer:**
  - brand_mentioned, position (top/middle/bottom bucket), 3-class sentiment
  - `search_performed`, `search_queries[]` (fan-out)
  - sources as URLs with a cited-vs-consulted flag and cite_rank
  - competitors, products, local places, ads
  - Everything comes from **one capture read by several parsers**.
- **Metrics:**
  - Visibility = % of answers that mention you; a period's value is the average of its daily values.
  - Brand Reputation = a secret blend of visibility, sentiment and position.
  - Share of voice = your % of all recommendation mentions.
  - A separate "mentioned but not ranked" state.
- **Entities:** keyed by **domain**, with subdomains merged, aliases, and up to 15 competitors suggested from answers.
- **Citations:**
  - Each cited URL is sorted into 13 content types (Listicle, Review, Comparison, …).
  - Cited pages are crawled for links to you or your competitors.
  - Page Radar tracks citations of chosen URLs.
  - GA4 AI-referral pages are joined to cited URLs.
- **Weak spots:**
  - No repeat sampling, no confidence ranges and no published benchmark.
  - Reputation weights are secret. No bot logs.
  - Thin independent reviews. Bootstrapped: ~100 users claimed in May 2026.
- **Verdict:** RadarKit's strength is **collection + citation depth + agents**, not better statistics. It is still one sample per day, same as the others.

## 3. Profound engine

Source: https://docs.tryprofound.com/cookbook/metrics/how-metrics-are-calculated

- **Collection:** front-end capture from 10 engines, 1 run a day per platform × region × persona, 80+ countries. Personas are an "I am …" prefix on the prompt.
- **Metrics:**
  - Visibility = runs that mention you ÷ runs that mention **any** brand.
  - Every engine gets equal weight; a period's score is recomputed from all its runs.
  - Position is secondary.
- **Store once, label on read.** Raw answers never change. Brand, topic and competitor labels are re-applied from current settings, so fixing an alias corrects all history without re-running anything.
- **Citations:**
  - Domain categories: owned, competition, earned, PR wire, institution, social, other.
  - Citation decay: first cited, peak, half-life, with 2-week smoothing. Half of cited content is under 13 weeks old.
- **FactCheck:** splits answers into single claims and checks them against the brand's knowledge base. Each wrong claim is traced to the cited URL that produced it. Peec added the same idea as an Action on 18 Sep.
- **Prompt Volumes:** a licensed opt-in consumer panel of 1.9B+ conversations. Criticised as inflated (~25× Search Console in one check).
- **Not copyable for us:** the panel, the scale (millions of prompts a day), and the 3M-domain category map.

## 4. Other competitors, changes since 20 Aug

- No engine changes at Otterly, Peec or Trakkr: still one run a day, UI scraping, and regex/alias matching.
- **Peec:** wrong claims on your own pages now create Actions.
- **Trakkr:**
  - A failed run no longer counts as "not mentioned".
  - A day with no data shows blank, not 0.
- **Otterly:** its ChatGPT ads capture broke on 16 Sep. UI scraping is fragile.
- **Accuracy is now a selling point.** Trakkr attacks Peec and Otterly for having no audit, no completeness rate and no repeated-run design.

## 5. Cheapest ways to get real answers

Checked against 2026 pricing pages; verify again before building.

| Source | What you get | Cost |
|---|---|---|
| Bright Data AI scrapers | Real UI answers from ChatGPT, Perplexity, Gemini, Copilot and AI Mode: citations and a searched flag | **5,000 records/month free**, then ~$1.50 per 1k |
| DataForSEO LLM Scraper | Real ChatGPT/Gemini app answers: sources, **fan-out queries**, brands, plus AI Mode | ~$1.20 per 1k, $50 minimum top-up that never expires |
| SearchAPI.io, cloro, SerpApi, Oxylabs | Similar data | ~$1–25 per 1k, small free tiers |
| OpenAI / Perplexity / Claude APIs with web search | API answers, which are a proxy (see §1) | ~$4–35 per 1k |
| Gemini + Google Search grounding | API answers | **Our key gets 429 on 3.x models (tested 28 Sep).** The terms forbid caching or analysing grounded results, so it cannot be used for tracking. |
| Bing Webmaster AI Performance, GSC gen-AI report, GA4, Cloudflare | The brand's **real** citations, impressions and AI visits | Free |

**Code notes:**
- `lib/providers.ts` and `lib/ai.ts` are unused.
- In `lib/gemini.ts`, the Groq (llama-3.3) and GitHub Models fallbacks are dead (retired); Gemini 3.5 Flash-Lite works.
- `lib/variants.ts` repeat runs reuse the same Tavily results at temperature 0, so "confidence" measures our own generator, not the engines.

## 6. What drives visibility

This feeds the Fix advice. All of it is correlation, not proof of cause.

- **Strong:**
  - branded web mentions (Ahrefs, 0.66)
  - YouTube mentions (~0.74)
  - Google/Bing ranking (Seer, ~0.65)
  - earned third-party media (academic, University of Toronto)
  - listicles, reviews and comparisons being cited
- **Weak or null:**
  - llms.txt (no correlation across 300k domains)
  - schema (Ahrefs controlled test: no significant lift)
  - GEO content tricks (C-SEO Bench: mostly no effect)

## Open questions for a RadarKit trial

- Login state and memory
- How mentions are matched to domains
- Failed-run handling
- Reputation weights
- Quality of auto-suggested prompts
