# Spotlit GEO mission context

**Updated:** 29 November 2026
**Purpose:** The durable record for one mission: **use Spotlit on Spotlit to win in AI search (GEO) and get real traffic and customers from ChatGPT and other AI apps.** Every GEO tab reads this first and updates it at the end of each task (decisions, tests, results). Product rules live in [PRODUCT_CONTEXT](PRODUCT_CONTEXT.md), marketing rules in [MARKETING_CONTEXT](MARKETING_CONTEXT.md). Labels as there: **Founder direction**, **Working decision**, **Observed**, **Open**, **Unknown**.

## 0. Start here

- **Founder direction, 29 Nov 2026:** GEO and AI visibility is one of the most important long-term jobs. We use our own product to track and improve how ChatGPT (and later other engines) talks about Spotlit, keep improving it every week, and record every important decision here.
- **Why it matters:** we sell "get named by ChatGPT". If ChatGPT names us, that is the best proof and a free channel. If it does not, nobody should trust us. Our own result is the case study.
- **Rules:** zero budget, free tools only, 80/20, small fast tests. Never claim a result we have not seen. Write "On [date], ChatGPT named…", never an exact "AI rank". Numbers go in the weekly table (§4); lessons go in §5.
- **Status (29 Nov):** mission started. No baseline scan of Spotlit yet (experiment M6 "Can we make ChatGPT name Spotlit?" was proposed in October and is still Unknown).

## 1. Market map (web research, 29 Nov 2026)

Per-competitor profiles, prices and product lessons for the five we track closely live in [COMPETITORS_CONTEXT.md](COMPETITORS_CONTEXT.md).

There are 50+ AI-visibility tools. Tracking (prompts → mentions → share of voice) is now the same in all of them. Sources are mostly vendor blogs, so numbers are approximate.

| Player | Who they serve | Price (public, approx.) | Their lane |
|---|---|---|---|
| **Profound** | Enterprise brands | Trial + custom; agencies $399 per client | Raised $180M Series D at $1.8B (Sep 2026). Data depth, 9+ engines, "AI Marketer" agent |
| **Peec AI** | In-house marketing teams, agencies | ~€85–495/mo | $10M ARR, 2,500+ customers (May 2026). Clean UI, agency channel |
| **Otterly** | Small brands, agencies, SEO pros | $29 / $189 / $489 | Cheapest known name, 40k users claimed, no native white label |
| **Semrush, Ahrefs, SE Ranking, Surfer** | Their existing SEO users | $99+ add-ons | Bundles, distribution |
| **BrightLocal, Local Falcon** | Local businesses | ~$25–41/mo | AI tracking inside local SEO |
| **Shopify apps (TinyAI, SixthShop…)** | Shopify stores | Free–cheap | Product-level ChatGPT shopping |
| **AthenaHQ, Writesonic, Scrunch** | Mid-market | $99–295+ | Tracking + content writing |
| **OpenAI Business Hub** | Every business, free | Free (beta, 10 Nov 2026) | Shows ChatGPT mentions (only with a website link) and clicks. **No prompts, no competitors, no "why".** |

**Gaps nobody owns well (Observed in research, 29 Nov):**
1. **"What do I fix?"** Reviews say most tools only report "you are not shown" and stop. Fix + proof of what changed is rare.
2. **Business Hub companion.** Business Hub shows *how many* mentions; it does not show *which questions* or *who got named instead*. Brand-new (Nov 2026); nobody owns it yet.
3. **Non-expert owners.** Tools speak to SEO pros (share of voice, citations). Founders without an SEO team need plain words: "ChatGPT recommends X instead of you, here is why, do this."
4. **Non-English markets.** Brand results change a lot by language; almost no tool covers Urdu/Arabic well. Possible later wedge, not now.
5. **Honest numbers.** Every competitor publishes conflicting numbers (website teardown, 1 Oct). Dated, checkable results are an open lane.

## 2. Our position (Working decision, proposed 29 Nov; founder decides)

- **Profound = enterprise. Peec = marketing teams. Otterly = SEO pros and agencies. Spotlit = small-company founders who have no SEO team.**
- **One line:** "See who ChatGPT recommends instead of you, and what to fix this week. $19/mo."
- **First audience to win:** small online businesses whose buyers ask ChatGPT "best X for Y": B2B SaaS and software startups, online services, small e-commerce brands. They are on X and LinkedIn (our channels), and one ChatGPT recommendation is worth a lot to them.
- **Not now:** enterprise (Profound), local shops (BrightLocal; ChatGPT named only ~1.2% of locations in one 2026 study), big agencies with white-label needs.
- **Our edge, in order:** (1) plain "who beat you + what to fix" instead of dashboards, (2) Business Hub companion story, (3) real ChatGPT app answers, (4) $19 founding price, (5) our own public proof (this mission).
- **Open:** founder to approve or change this position.

## 3. Our own GEO plan (Working decision, proposed 29 Nov)

**Questions we want to win (track these in Spotlit every week):**
- best cheap AI visibility tool · best AI visibility tool for startups / small business
- Otterly alternative · Profound alternative · Peec alternative
- how to check if ChatGPT recommends my business · how to get recommended by ChatGPT
- ChatGPT Business Hub alternative / what Business Hub does not show
- tool to track ChatGPT mentions of my brand

**Weekly loop (about 1–2 h/week):**
1. **Measure:** run a Spotlit scan of tryspotlit.com on the questions above (same set every week). Log: named in X of N, who was named, which pages ChatGPT read.
2. **Find the gap:** for each question we lost, note the pages ChatGPT used (listicles, comparison pages, Reddit, LinkedIn, G2, YouTube).
3. **Fix one thing:** usually (a) a page on our site that matches the question's words, (b) getting onto a page ChatGPT already reads (pitch the listicle author, add a directory profile), or (c) a LinkedIn/X post on that exact question.
4. **Prove:** next week's scan shows if it moved. Record it in §4 and post the result publicly ("Week N: ChatGPT named Spotlit in X of N").

**One-time setup (free):**
- Claim Spotlit in **OpenAI Business Hub** (mentions + clicks from ChatGPT).
- GA4 is live (commit beea2ea): check that ChatGPT/Perplexity/Gemini referrals are visible as their own channel. Add Google Search Console and Bing Webmaster Tools if not done.
- Free listings ChatGPT reads: Product Hunt, G2, SourceForge/Slashdot, Capterra, AlternativeTo, Crunchbase, BetaList.
- Pages that match questions word-for-word: `/compare` vs Otterly / Peec / Profound, "Business Hub vs Spotlit", "best cheap AI visibility tools" (honest, dated, we include ourselves and say so).

**What we will not do:** buy links, fake reviews, mass AI pages (Trakkr withdrew ~2,500 weak pages), claim llms.txt or schema as proven levers.

## 4. Weekly scoreboard (fill every week)

| Week of | Questions | Named in | Who ChatGPT named most | Fix shipped this week | Business Hub mentions / clicks | GA4 AI visits | Sign-ups from AI |
|---|---|---|---|---|---|---|---|
| 30 Nov | ? (baseline not run) | ? | ? | — | not claimed | ? | ? |

## 5. Lessons and tests

- (Empty. Add dated lines: what we tried, what moved, what did not.)

## Decision history

- **29 Nov 2026:** File created. Founder made "use Spotlit to win GEO for Spotlit" a standing mission. Web research on competitors done (sources below). Proposed position: founders without an SEO team, "who ChatGPT recommends instead of you + what to fix", Business Hub companion. Founder to decide. Source: GEO tab, 29 Nov.

## Sources (29 Nov research)

- Roundups: [Zapier](https://zapier.com/blog/best-ai-visibility-tool/), [SE Ranking](https://visible.seranking.com/blog/best-ai-visibility-tools/), [Position Digital](https://www.position.digital/blog/best-ai-visibility-tracking-tools/), [Surfer](https://surfer.ai/blog/best-ai-visibility-tools/)
- Funding: [ValueAdd VC](https://valueaddvc.com/blog/ai-search-optimization-startups-2026-geo-aeo-funding-investors), [srocket](https://www.srocket.eu/blog/geo-startups-profound-peec-ai-funding-agent-marketing-2026/), [EPR](https://everything-pr.com/capital-behind-ai-communications)
- Pricing: [RankScope](https://rankscope.ai/blog/ai-visibility-tool-pricing), [Otterly vs Profound](https://otterly.ai/alternatives/pricing/otterly-vs-profound-pricing/), [agency comparison](https://toolsolved.com/guides/best-ai-search-visibility-reporting-tools-for-agencies-in-2026-otterly-peec-ai-profound-and-semrush-compared)
- Monitoring vs fixing: [ai-search-tools.com report](https://ai-search-tools.com/guides/the-2026-geo-platform-report-which-ai-visibility-tools-moved-from-monitoring-to-optimization), [Aeolo](https://www.aeolo.io/blog/best-geo-tools-2026-monitoring-vs-optimization)
- Business Hub: [Search Engine Watch](https://searchenginewatch.com/chatgpt-business-hub-claim-profile-mentions-clicks/), [Foundation](https://foundationinc.co/lab/vol-318)
- Local: [BrightLocal](https://www.brightlocal.com/local-seo-tools/local-ai-visibility/), [Orbator](https://www.orbator.io/best-ai-visibility-tools-for-local-businesses)
- Language: [Search Engine Journal](https://searchenginejournal.com/lost-in-translation-how-language-changes-which-brand-ai-recommends/591585)
- AI referral traffic: [Mission Growth](https://missiongrowth.io/blog/ai-referral-traffic-statistics), [Visionary Marketing](https://visionary-marketing.co.uk/blog/chatgpt-ai-search-referral-statistics-2026)
