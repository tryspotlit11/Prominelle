# Spotlit SEO mission context

**Updated:** 29 November 2026
**Purpose:** The durable record for one mission: **get found on Google and Bing (classic search plus Google's AI Overviews and AI Mode) so people reach tryspotlit.com and sign up.** Every SEO tab reads this first and updates it at the end of each task. The sister mission for ChatGPT and other AI apps lives in [GEO_CONTEXT](GEO_CONTEXT.md); marketing rules in [MARKETING_CONTEXT](MARKETING_CONTEXT.md); product in [PRODUCT_CONTEXT](PRODUCT_CONTEXT.md). Labels: **Founder direction**, **Working decision**, **Observed**, **Open**, **Unknown**.

## 0. Start here

- **Founder direction, 29 Nov 2026:** SEO is its own mission next to GEO. We find out what really works for SEO, test it on our own site, learn what is the same and what is different from GEO, and feed those lessons back into the Spotlit product and into marketing.
- **Rules:** zero budget, free tools only, 80/20, small fast tests, nights-only founder time (batch the work). Never claim a ranking or traffic number we have not seen in Search Console or GA4. Write "On [date], Search Console showed…".
- **Status (29 Nov):** mission started. The site has good technical basics (§2). No Search Console baseline in this file yet, so rankings, clicks and indexed pages are **Unknown**.
- **Next step:** do the one-time setup in §3 step 1, then record the first row of the scoreboard (§5).

## 1. SEO vs GEO in plain words (web research, 29 Nov 2026)

- **SEO** = rank on Google/Bing and get the click. Measured in positions, impressions, clicks.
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
- **Content:** 3 blog posts (`lib/guides/`: how AI picks brands, mentions vs citations, get on the pages AI cites). 4 free tools (AI crawler check, llms.txt, robots.txt, schema generator). One `/compare` page covering all competitors at once.
- **Gaps:** no one-page-per-competitor comparisons ("Otterly alternative", "Spotlit vs Peec"), no "best cheap AI visibility tools" page, only 3 articles, no `lastModified` on main pages in the sitemap.
- **Unknown:** is Search Console verified? Bing Webmaster Tools? How many pages are indexed? Any backlinks? Does a search for "Spotlit" show us first, or other things with the same name?

## 3. The plan (Working decision, proposed 29 Nov; founder decides)

**Step 1. One-time setup (about 1 hour, free):**
- Verify tryspotlit.com in **Google Search Console**, submit `/sitemap.xml`, check indexed pages.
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

## 4. Keyword map (start; fill volumes from Bing Keyword Research and Search Console)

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
| 30 Nov | ? | ? | ? | ? | ? | ? | — | ? |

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
