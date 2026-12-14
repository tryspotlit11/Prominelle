# Spotlit SEO mission context

**Updated:** 14 December 2026
**Purpose:** The durable record for one mission: **get found on Google and Bing (classic search plus Google's AI Overviews and AI Mode) so people reach tryspotlit.com and sign up.** Every SEO tab reads this first and updates it at the end of each task. The sister mission for ChatGPT and other AI apps lives in [GEO_CONTEXT](GEO_CONTEXT.md); marketing rules in [MARKETING_CONTEXT](MARKETING_CONTEXT.md); product in [PRODUCT_CONTEXT](PRODUCT_CONTEXT.md). Labels: **Founder direction**, **Working decision**, **Observed**, **Open**, **Unknown**.

## 0. Start here

- **Founder direction, 14 Dec:** Use distinct, relevant covers and authentic imagery across articles and comparison pages, with concise, natural writing and useful sources. Study strong competitor articles for presentation and apply the lessons selectively. Identify historical captures honestly and do not claim unmeasured SEO or GEO results.

- **Founder direction, 29 Nov 2026:** SEO is its own mission next to GEO. We find out what really works for SEO, test it on our own site, learn what is the same and what is different from GEO, and feed those lessons back into the Spotlit product and into marketing.
- **Founder direction, 14 Dec 2026:** Prioritize classic SEO alongside GEO and AEO for SaaS, B2B products, web apps and online businesses. Learn from competing sites, apply the basics on Spotlit first, and feed measured lessons into Improve. Use Search Console and Bing for organic-search results.
- **Rules:** Start with free measurement and tight 80/20 tests that fit nights-only founder time. The founder wants to invest over time as evidence accumulates. The proposed spending order is reliable data, first-hand research or editorial work, and proven tools. Record measured search results with dates and sources from Search Console or GA4.
- **Status (14 Dec, observed):** Search Console Web, worldwide, 14 Nov–11 Dec showed 10 clicks, 378 impressions, 2.6% CTR and average position 33.6. Homepage had 4 clicks / 55 impressions, pricing 3 / 48, and llms.txt tool 0 / 143. The query `llms.txt checker` had 0 clicks / 108 impressions. Current indexed-page count and conversion attribution remain unknown. All 39 live sitemap URLs previously returned 200 with matching canonicals and unique titles.
- **Next step (proposed):** The checker and Otterly article are live and Peec has been refreshed. Inspect indexing for these and Profound, verify scan and signup attribution, then check the `llms.txt checker` intent signal and refresh one existing SaaS guide with a real example. See §3 and the [14 Dec follow-up](../../marketing/research/2026-12-14-seo-geo-start/research-notes.md#follow-up-14-dec-80-20-after-the-first-pages-shipped).

## 1. SEO, AEO and GEO in plain words

- **SEO** = rank on Google/Bing and get the click. Measured in positions, impressions, clicks.
- **AEO** = make the direct answer to a buyer question easy to find and verify. Use a clear opening answer, steps, sources and relevant conditions. AEO and GEO overlap.
- **GEO** = get named or cited inside an AI answer (ChatGPT, AI Overviews, AI Mode). Measured in mentions and citations.
- **They overlap a lot but are not the same:**
  - Google says its AI features use its normal index and ranking, so for Google, "optimizing for AI is still SEO" (Google guidance, May 2026). Good SEO is the base for AI Overviews and AI Mode.
  - ChatGPT is different: it mixes Google, Bing, its own index and other sources, then re-ranks. Ahrefs found most ChatGPT picks are not in Google's top 10 for the same query. So ranking on Google helps ChatGPT a bit, not fully.
  - AI Overviews cut clicks to websites by about 40% when they show (randomized test). Pages cited inside the Overview get about 2x the click rate of pages that are not. So the goal is "rank **and** be the cited page".
  - Only about 38% of pages cited in AI Overviews also rank top 10 (Ahrefs, Mar 2026; was 76% in 2025). Ranking alone no longer guarantees the citation.
  - AI answers lean hard on Reddit, YouTube, LinkedIn and review sites. Off-site mentions now matter for both SEO and GEO.
- **What this means for us (Working decision):** one set of pages serves both missions. A page that matches the buyer's exact question, is honest and complete, and is talked about on other sites wins in Google, AI Overviews and often ChatGPT. Where the two differ, we track both and learn (§6).

## 2. What the site already has (Observed from code, 29 Nov 2026)

- **Built:** `app/sitemap.ts` (21 public pages + blog + docs), `app/robots.ts` (blocks /app, /api, /auth, /report), canonical URLs from `app/layout.tsx`, page titles and descriptions on 27 public pages, JSON-LD on blog posts and FAQs, blog RSS, `llms.txt` and `/ai-facts`, Open Graph share image, GA4 (commit beea2ea).
- **Content (14 Dec, live):** The blog has three foundational guides plus Peec and Otterly alternatives. The tools hub has four utility tools and a dedicated ChatGPT visibility checker. The comparison hub and Profound head-to-head are live.
- **Discovery (14 Dec, observed):** The checker and Otterly article are among 41 current sitemap URLs. The scan flow is intentionally `noindex, follow`. The sampled guide and research page can gain a contextual checker link. Google index status for the new pages, Bing ownership and attribution from search to completed scan are still open.

## 3. The plan

**14 Dec follow-up (proposed):** Prioritize four tests now that the checker and two alternatives articles are available. Inspect index and canonical for the core routes and verify the scan funnel. Examine query-to-page and position for `llms.txt checker` before testing a validator. Add evidence and relevant checker links to an existing guide. Publish one repeatable SaaS test with dated prompts and cited sources. Use rolling 28-day checks and log success, failure or insufficient data. Scale formats only where buyer intent and evidence support them. See the [test details](../../marketing/research/2026-12-14-seo-geo-start/research-notes.md#follow-up-14-dec-80-20-after-the-first-pages-shipped).

**14 Dec priority order (proposed):** Start with English/US B2B SaaS for the first measurement cohort. Existing audience positioning covers more business types.

1. **Week 1:** Export the last 28 days by query and landing page, inspect index status and Google's chosen canonical for key pages, confirm Bing ownership, and verify first-scan and signup attribution. Publish a useful indexable ChatGPT checker entry page with a real sample and a link into the current scan.
2. **Week 2:** Strengthen the live Peec alternatives article with relevant internal links and verified decision criteria. Consider Otterly alternatives next. Keep the Profound head-to-head for direct comparison while testing demand for a distinct multi-tool alternative page.
3. **Weeks 3–4:** Publish one evidence-led SaaS guide or benchmark using actual buyer questions and citations, and pursue one or two relevant editorial sources at a time. Review index coverage, relevant impressions, completed scans and placements at 30 days, then clicks and conversion over rolling 28-day windows. Expand to other business types when distinct questions and evidence justify it.

**Original plan, 29 Nov (reference):**

**Step 1. One-time setup (about 1 hour, free):**
- Confirm the existing **Google Search Console** property and `/sitemap.xml` submission, and check current indexed pages.
- Add **Bing Webmaster Tools** (can import from Search Console in one click). Bing feeds Copilot and is one of ChatGPT's sources, so this also helps GEO.
- Add **Ahrefs Webmaster Tools** (free on your own site: backlinks, site issues).
- Run PageSpeed Insights on the home page and one blog post.
- Write the first scoreboard row (§5).

**Step 2. Money pages first (one per week):** small search volume, but the searcher is already choosing a tool, so they sign up. These are the same pages GEO needs.
- `/compare/otterly`, `/compare/peec`, `/compare/profound`: honest, dated, say where they are better.
- "Best cheap AI visibility tools 2026" (we include ourselves and say so).
- "ChatGPT Business Hub vs Spotlit: what Business Hub does not show".
- "How to check if ChatGPT recommends your business" (point to the free scan).

**Step 3. Free tools as link magnets:** the free scan and the 4 tools are pages people link to and search for. Give each one a clear title that matches how people search ("free AI visibility checker", "does ChatGPT recommend my business").

**Step 4. Get mentioned on other sites (free):** directories (Product Hunt, G2, Capterra, AlternativeTo, SaaSHub, SourceForge, BetaList, Crunchbase), the listicles in [the 26 Oct research note](../../marketing/research/2026-10-26-marketing-system/research-and-plan.md), helpful Reddit/LinkedIn/X answers with a link where it fits, podcast or guest-post invites. These are backlinks for SEO and sources for GEO.

**Step 5. One useful article a week** from real questions: what people asked in outreach replies, what Search Console shows we almost rank for, what scans reveal. Original data from Spotlit scans (dated, small, honest) is the best thing we can publish because others cite it.

**Weekly loop (about 1 hour):** check Search Console (15 min) → ship one page or one fix → get one outside mention → record in §5 and §6.

## 4. Keyword map

**14 Dec US Semrush estimates, monthly volume / difficulty:** Peec AI alternatives 260 / 20, Profound alternatives 320 / 24, Otterly AI alternatives 90 / 3, ChatGPT visibility checker 260 / 7, and AI visibility tools 1,900 / 54. Search Console validates our own performance. The exact SaaS “how to get recommended” phrase had no reported volume. See [demand and sampled results](../../marketing/research/2026-12-14-seo-geo-start/research-notes.md#us-demand-and-search-results).

| Group | Example searches | Intent | Page |
|---|---|---|---|
| Alternatives | otterly alternative, peec ai alternative, profound alternative | Ready to buy | `/compare/<name>` |
| Cheap / small | best cheap AI visibility tool, AI visibility tool for small business / startups | Ready to buy | Best-tools page, home |
| Check myself | does ChatGPT recommend my business, check AI visibility free | Try now | Free scan, tools |
| How-to | how to get recommended by ChatGPT, how to rank in AI Overviews | Learning | Blog |
| Business Hub | ChatGPT Business Hub, what Business Hub shows | New, low competition | Business Hub page |
| Category | AI visibility tools, GEO tools | Research, hard | Later, once we have links |

- **Observed (vendor data, US, May 2026):** "generative engine optimization" ~13k searches/month, "AI visibility tools" ~2.6k, "answer engine optimization" ~3.8k (Searchbloom from Ahrefs). Directional only.
- New domains rank first on long, specific searches; broad terms like "AI visibility tools" take months and links.

## 5. Scoreboard (fill every week, from Search Console + GA4)

| Week of | Indexed pages | Impressions | Clicks | Top query | Avg position (top 5 queries) | Backlinks (Ahrefs WMT) | Page shipped | Sign-ups from search |
|---|---|---|---|---|---|---|---|---|
| 30 Nov snapshot | 34 | ? | 2 to date | ? | ? | ? | — | ? |
| 2 Dec snapshot | ? | 111 | 3 | ? | ? | ? | — | ? |
| 14 Dec | ? | ? | ? | ? | ? | ? | [Peec alternatives](https://tryspotlit.com/blog/peec-alternatives), [Spotlit vs Profound](https://tryspotlit.com/compare/profound) | ? |

The historical snapshots are from the 30 Nov Search Console check below and the 2 Dec [marketing review](MARKETING_CONTEXT.md#0-start-here-the-30-day-test-27-oct--25-nov-2026). The 2 Dec Search Console date filter was not recorded. Use the Google AI report where available. AI impressions and clicks can already be included in Search totals. Track first scans and sign-ups by landing page and source where verified.

## 6. Lessons, tests and SEO-vs-GEO learning

**Questions to answer with our own data (Open):**
1. When a page ranks on Google for a question, does ChatGPT start naming us for the same question? (Compare §5 here with GEO §4.)
2. Do our pages get cited in AI Overviews, and do cited pages get more clicks for us?
3. Which outside mentions (directory, listicle, Reddit, LinkedIn) move both missions?

**Product idea (Open, not built):** if we keep seeing "ranks on Google but ChatGPT ignores it" (or the reverse), Spotlit could show that to customers as a simple fix hint. Decide only after we see it in our own data.

- (Add dated lines: what we tried, what moved, what did not.)

## 7. What we will not do

Buy links, link swaps or PBNs; mass AI-written or template pages (Google's 2025–2026 core updates hit thin AI and programmatic pages hardest); fake reviews; keyword stuffing; claiming schema or llms.txt as proven ranking levers.

## Decision history
- **14 Dec 2026 (editorial and cover correction):** Reviewed five guides, clarified unsupported assertions about AI answers and added historical Spotlit captures to the three explanatory guides. Checked primary Google, OpenAI, FTC and competitor pricing sources. Otterly's current price could not be rechecked directly and the comparison disclosures now say so. [PR #7](https://github.com/tryspotlit11/Spotlit/pull/7) contains responsive, uncropped covers and spacing above the scan section. Build passed and desktop layout checked locally. Production blog and all five articles returned 200, with the updated cover and spacing in production HTML. Search impact is unknown.
- **14 Dec 2026 (blog visuals):** [PR #6](https://github.com/tryspotlit11/Spotlit/pull/6) adds distinct covers for all five guides using historical Spotlit product captures, and softens unsupported claims about how AI selects brands. Production blog HTML includes all five distinct covers, and the Otterly article and image returned 200. Search impact remains unknown. Reviewed [Zapier](https://zapier.com/blog/best-ai-visibility-tool/), [Profound](https://www.tryprofound.com/blog/best-ai-visibility-tools-for-marketing-agencies) and [SE Ranking](https://seranking.com/blog/profound-alternatives/). Source: founder feedback and attached blog screenshot.
- **14 Dec 2026 (80/20 follow-up):** Rechecked the live checker and comparisons after publishing. Identified a checker-versus-generator intent hypothesis from the 28-day Search Console baseline and proposed index, conversion, article and evidence tests. The founder wants phased investment and product learning as outcomes become measurable. Source: [follow-up research](../../marketing/research/2026-12-14-seo-geo-start/research-notes.md#follow-up-14-dec-80-20-after-the-first-pages-shipped).
- **14 Dec 2026 (Week 2 comparisons):** Updated [Peec alternatives](https://tryspotlit.com/blog/peec-alternatives) with team-fit guidance, a real ChatGPT screenshot and the dated Spotlit baseline. Published [Otterly alternatives](https://tryspotlit.com/blog/otterly-ai-alternatives) with dated vendor pricing, team fit, the same separately labelled screenshot and links to the Profound comparison. Shipped in [PR #5](https://github.com/tryspotlit11/Spotlit/pull/5). Verified both pages, screenshot and sitemap entry in production. Otterly pricing page could not be fetched in this research round; $29 was supported by prior 14 Dec checks and recent third-party comparison, while prompt allowances were checked in Otterly's help center. Search indexing and results remain pending.
- **14 Dec 2026 (checker live):** Published [ChatGPT Visibility Checker](https://tryspotlit.com/tools/chatgpt-visibility-checker) through [PR #4](https://github.com/tryspotlit11/Spotlit/pull/4). Verified HTTP 200, dated real sample, scan link, canonical and production sitemap entry. Indexing and search performance pending.
- **14 Dec 2026 (Week 1 baseline):** Read Search Console's 28-day Web performance report directly, including top queries and pages. 10 clicks and 378 impressions for 14 Nov–11 Dec, worldwide. Checker page implementation is in progress in an isolated worktree. Source: Search Console, founder request.
- **14 Dec 2026 (SEO-first research):** Audited every public sitemap URL, sampled US keyword volumes and search results, and reviewed official platform guidance. Proposed baseline → checker landing → improve live comparison pages → first SaaS evidence asset. Fresh owner data and performance after launch are pending. Source: founder direction and [working notes](../../marketing/research/2026-12-14-seo-geo-start/research-notes.md).
- **14 Dec 2026 (comparison page):** Published [Spotlit vs Profound](https://tryspotlit.com/compare/profound) through [PR #3](https://github.com/tryspotlit11/Spotlit/pull/3). Verified the server-rendered HTML, self-canonical, sitemap entry, and links from the footer and comparison hub. Indexing and search performance are pending.
- **14 Dec 2026 (buyer-intent content):** The Peec alternatives page is public, self-canonical and listed in the production sitemap. Search indexing, impressions and clicks are pending. Source: [GitHub PR](https://github.com/tryspotlit11/Spotlit/pull/1) and production response.
- **14 Dec (80/20 website SEO):** Clarified page titles, descriptions, headings and buyer-intent copy on core public routes. Added accurate docs last-modified dates to the sitemap and made `/llms.txt` use the same absolute origin as the sitemap. Search impact is unknown. Source: founder website request and [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **14 Dec 2026:** Confirmed a separate classic SEO workstream alongside the Spotlit-on-Spotlit and B2B SaaS GEO loop. No new search baseline or result was reported. Source: founder chat.
- **13 Dec 2026 (audience broadened):** Home and About metadata in code reflect SaaS, B2B products, web apps, and online businesses. For future SEO work, use specific buyer-intent pages by segment and track their results. Why: the founder broadened the market while excluding agencies and mobile apps. The 14 Dec website release includes those metadata changes and dated docs sitemap entries. Source: founder positioning discussion, `app/layout.tsx`, `app/about/page.tsx` and `app/sitemap.ts`.
- **12 Dec 2026 (SaaS-only site, live 12 Dec, commit 1e188d3):**
  - New home title: "Spotlit — AI Visibility for SaaS | Get Recommended by ChatGPT".
  - The meta description now leads with B2B SaaS and app teams.
  - Product page titles and descriptions now use SaaS wording.
  - /agencies now 301-redirects to / and was removed from the sitemap.

  After deploy, check Search Console for the redirect and watch impressions on "AI visibility for SaaS".

- **5 Dec (research: SEO founders we follow on X; all numbers self-reported, unverified):** Studied Nevo David/Postiz, Kourosh Ghaffari (romeoseo, Voicy), Hridoy Reh (SEO Wins), Marc Lou, Kaya Ismail, Mehrab (SEO Mode), Christopher Woggon (TinyLaunch), Florian Darroman (Distribb), getborvis. **80/20 they agree on:** (1) vs / alternatives pages are the top B2B lead source and get cited by AI (Kaya, Hridoy); (2) ~10 starter backlinks from launch sites/directories are enough to begin ranking (Marc Lou); Product Hunt gives a followed link whatever the votes; TinyLaunch dofollow needs its badge embedded; (3) free tools and integrations as distribution: Postiz has ~250 tool pages, 450+ compare pages, n8n node, MCP, agent skill; Kourosh got a high-DR link + ~50 installs/day from a Chrome Web Store listing and gives away free Claude SEO skills; (4) pitch authors of "best X tools" lists (`intitle:best ... tools`); (5) Search Console mining: queries with impressions but no matching content → new page or refresh; (6) Reddit 90% value / 10% promo (Kourosh got banned posting daily); (7) Bing Webmaster + IndexNow, let AI crawlers in; (8) traffic takes ~3–6 months. **Failed:** Nevo paid ~$12k for SEO freelancers on a low-authority domain: "useless". Programmatic page sets came after authority. Action list for Spotlit given in chat (5 Dec); founder decides.

- **30 Nov (Search Console check; Observed):** 34 indexed, 16 not. Sitemap OK (39 URLs, read 23 Nov). Not indexed on purpose: /app, /auth (robots), /scan, /demo (noindex), redirects, the OG image. Real gap: 8 pages "Discovered, not indexed" (/product/sources, /tools/llms-txt, docs quick-start, core-concepts, method, prompts, site-checks, fix-results). Indexing requested for 7; daily quota hit before /docs/fix-results (request it next session). /demo removed from the sitemap (noindex + sitemap = mixed signal). Search Console already linked to GA4 (12 Nov). 2 web clicks so far.

- **29 Nov 2026:** File created. Founder made SEO its own mission next to GEO, to learn what works and feed it into product and marketing. Web research done (sources below) and site code checked. Proposed: setup → money pages → tools → outside mentions → weekly article, one shared page set for SEO and GEO. Founder to decide. Source: SEO tab, 29 Nov.

## Sources (29 Nov research; mostly vendor blogs, numbers approximate)

- SEO vs GEO and AI Overviews clicks: [RevScope](https://revscope.co/blog/search-seo-geo-2026/), [Onely](https://www.onely.com/blog/geo-vs-seo/), [Launchcodex on Google I/O 2026](https://launchcodex.com/blog/seo-geo-ai/google-io-ai-search-seo-update/), [CiteClip](https://citeclip.com/blog/geo-vs-seo-2026)
- AI Overview citations vs top 10: [Ahrefs](https://ahrefs.com/blog/ai-overview-citations-top-10), [Search Engine Journal](https://www.searchenginejournal.com/google-ai-overview-citations-from-top-ranking-pages-drop-sharply/568637/)
- ChatGPT and Google: [Ahrefs fan-out study](https://ahrefs.com/blog/is-chatgpt-really-powered-by-google/), [Search Engine Land](https://searchengineland.com/chatgpt-using-google-search-tests-460101), [Semrush](https://www.semrush.com/blog/chatgpt-definitely-uses-google)
- What AI cites: [Search Engine Land (Reddit, YouTube, LinkedIn)](https://searchengineland.com/ai-search-engines-cite-reddit-youtube-and-linkedin-most-study-473138), [Digiday](https://digiday.com/marketing/in-graphic-detail-llms-keep-citing-youtube-in-search-results/)
- SaaS SEO playbooks: [LoudFace](https://www.loudface.co/blog/saas-seo-strategy), [Winston Digital](https://www.winstondigitalmarketing.com/playbooks/seo-for-saas-companies/), [Searchmaxxed](https://www.searchmaxxed.com/research/saas-seo-strategy)
- Core updates and AI content: [Hobo Web](https://www.hobo-web.co.uk/the-google-helpful-content-update-and-its-relevance-in-2026/), [Digital Applied](https://www.digitalapplied.com/blog/google-march-2026-core-update-impact-analysis-recovery)
- Keyword volume: [Searchbloom](https://www.searchbloom.com/strategy/best-ai-seo-tools/)
- Free tools: [Buffer](https://buffer.com/resources/free-seo-tools/), [Ahrefs on Google's tools](https://ahrefs.com/blog/google-seo-tools-explained)
