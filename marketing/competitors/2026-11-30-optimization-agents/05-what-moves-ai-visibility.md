# What actually moves AI visibility: an evidence review (30 Nov 2026)

Purpose: decide which levers Spotlit's optimisation agent should push. Main focus is ChatGPT, then Perplexity, Google AI Overviews / AI Mode, Gemini and Claude.
Method: public web sources only (WebSearch and WebFetch). No sign-ups, no logins, no forms. Reddit, G2 and Indie Hackers pages refused automated fetches. Buyer quotes therefore come through secondary pages that compiled them. Each one is labelled.

## How to read this

- **Strong** means an official platform document, a controlled test, or many independent studies that agree.
- **Medium** means large studies that show correlation and broadly agree. Most of them come from vendors.
- **Weak** means one vendor, a small sample, an anecdote, or studies that conflict.
- **Unknown** means no usable evidence was found.
- Almost every study here comes from a company that sells GEO tools or services: Ahrefs, Semrush, Seer, Profound, Peec, AirOps, Muck Rack, Stacker, G2 and agencies. Read every number as "this vendor found", not "this is true". Only two items are academic: a University of Toronto preprint and a 2026 critical survey. Neither has been peer reviewed.
- Correlation is not causation. Big brands win on almost every signal at once, so many "factors" are really just brand size.
- Buyer complaints are paraphrased, and the original is one click away. Only one direct quote is used (copyright limits).

---

## 1. Lever table

Effort is for a small company with no SEO team. Speed means time to show up in **search-grounded** ChatGPT answers. Answers from the model's memory change only when OpenAI trains a new model, which takes many months (see section 4).

| # | Lever | Evidence | Effort | Speed | Risk | Agent verdict |
|---|---|---|---|---|---|---|
| 1 | Get named on the **third-party pages ChatGPT already cites** for your prompts (category lists, comparisons, niche blogs, roundups) | **Medium** | Medium (outreach) | Days to weeks after the page updates | Low if genuine | **Core lever** |
| 2 | **Own-site "official facts" pages**: pricing, features, who it is for, honest "X vs Y" comparisons, docs and FAQ in plain HTML | **Medium** | Low | 1–4 weeks | Low | **Core lever** (fastest owned lever) |
| 3 | Make **page titles and opening paragraphs match the real question** and its fan-out sub-queries; answer first | **Medium** | Low | 1–4 weeks | Low (if not mass-produced) | **Core lever** |
| 4 | **Review profiles** (G2 / Capterra for SaaS, Trustpilot for B2C) with a modest number of real reviews | **Medium** | Low–Medium | Weeks | Low (fake reviews are illegal in the US) | **Core lever** |
| 5 | **Earned brand mentions** (press, podcasts, guest posts, newsletters, partner pages) | **Medium** (correlation) | High | Weeks (search); months (memory) | Low | Long-term; agent suggests targets |
| 6 | **Real, disclosed community participation** (Reddit, Quora, niche forums) | **Weak–Medium** for ChatGPT in late 2026; **Medium** for Perplexity and AI Overviews | Medium | Can be fast, but unstable | **High** if fake or automated | Selective. Never automate posting |
| 7 | **Real content updates** with visible dates (freshness) | **Medium** (mixed) | Low | Weeks | Medium if dates are faked | Yes, for real updates only |
| 8 | **Crawler access**: OAI-SearchBot, Googlebot, Bingbot and others allowed | **Strong** (as a gate) | Very low | About 24 h (OpenAI doc) | None | **Must-check hygiene** |
| 9 | **Server-rendered HTML** (key text not hidden behind JavaScript) | **Weak–Medium** | Low–Medium | Weeks | None | Hygiene check |
| 10 | **ChatGPT Business Hub** profile (beta since 10 Nov 2026) | **Unknown** effect | Low | Unknown | Low | Claim it and keep facts right; do not promise lift |
| 11 | YouTube mentions | **Medium** correlation, but ChatGPT rarely cites YouTube | High | Slow | Low | Not for agent v1 |
| 12 | Wikipedia / Wikidata | **Weak** for small companies | High | Slow | Medium (notability and conflict-of-interest rules) | Skip |
| 13 | Bing Webmaster / IndexNow for ChatGPT | **Weak** | Very low | Unknown | None | Optional hygiene (helps Copilot reporting) |
| 14 | Schema markup "for AI" | **Strong evidence of no lift** in citations | Low | n/a | None | Do not sell as an AI lever |
| 15 | llms.txt | **Strong evidence of no effect** | Low | n/a | None | Skip |
| 16 | Page speed as an AI lever | **Weak / no effect** within a site | Medium | n/a | None | Skip as AI lever |
| 17 | Princeton-style "GEO rewrites" (add stats, quotes, citations to win) | **Weak** in the real world | Low | n/a | Rewrites can even hurt retrieval | Add real data for humans only; do not promise lift |
| 18 | **Self-promotional "best X" lists** on your own blog (you rank yourself #1) | **Mixed, declining** | Low | n/a | **High** (Google demotions in 2026) | Avoid as a tactic. Honest comparison pages are fine |
| 19 | Mass AI pages / programmatic "alternatives" pages | Evidence points to **harm** | Low | n/a | **High** (scaled content abuse) | Never |

---

## 2. The core model: how ChatGPT decides to name a brand

There are two paths. The agent must treat them differently.

**Path A: model memory (no web search).**
- Most ChatGPT answers do not search the web. Estimates: **14.4%** of 66.6M logged-out free responses contained fan-out queries (Ahrefs, Aug–Sep 2026, model "GPT-5.6 Luna"). **34.5%** of queries searched the live web (Semrush clickstream, Feb 2026). For entity-comparison prompts it was about **58%** (Graphite, Aug 2026). About **7%** of US ChatGPT answers carried a link (Similarweb, cited by Graphite and Kevin Indig, May 2026). Numbers differ because the prompt sets differ. **Medium.**
- In the Toronto study, **46%** of mentions of brands the user did not name had **no cited page** behind them. The brand came from memory (Chen & Koudas, arXiv, Oct 2026; 158,099 answers). **Medium** (academic preprint, API models).
- When a brand is already in the model's memory, ChatGPT puts it into its own searches **67%** of the time, against **11%** when it is not. Known sites get **1.6×** the odds of a citation at the same position. In controlled tests, brand names reordered product rankings even when the facts were identical (same study). Memory compounds itself.
- BrightEdge reported that ChatGPT named **no brand** in 43.4% of its queries, and that ChatGPT leans on "trusted" brands even without search (date and method not confirmed; secondary coverage). **Weak.**

**Path B: search-grounded answers.**
- All 22,315 pages ChatGPT cited in the Toronto study came from its own searches. **Search rank explained 32%** of the variation in citations within a site. **All page features combined explained 2.8%.** ChatGPT cited 43.8% of the pages it ranked first, against 3.5% at positions 11–20 (Toronto). **Medium.**
- ChatGPT rewrites prompts into sub-queries ("fan-out"). These rarely match Google or Bing results: 97% of retrieved pages were outside Google's top 50 for the answer's queries (Toronto). 83% of ChatGPT's results did not appear in Google at all (Ahrefs, 118,931 fan-outs, Aug 2025). **Medium.**
- ChatGPT search draws on its own index plus several outside providers: scraped Google results, Microsoft "Web IQ", Yelp, TripAdvisor and more (Peec, Sep 2026, vendor, no shares given). **Weak–Medium.** Practical meaning: no single index (Bing or Google) is "the" lever.
- In 2026 ChatGPT moved toward **official and first-party sources**. In fan-outs, "2026" rose to 22.9%, "official" to 13.1% and "price" to 8.9%. 6.8% of fan-outs used `site:`, and 75.9% of the top `site:` searches targeted brand sites. Reddit citations fell 88%, Wikipedia 80% and YouTube 27% from March to September 2026 (Ahrefs, Oct 2026). **Medium.**

**What this means for the agent:** For the many prompts that never trigger search, citation tricks do nothing in the short term. Only broad, lasting brand presence on the web reaches the next model's memory. For prompts that do search, the levers are: be on the pages that get retrieved (third-party), and have retrievable first-party pages that match the sub-query.

---

## 3. Lever-by-lever evidence

### 3.1 Third-party "best X" lists and comparison pages (being listed by others)
- Position Digital (agency, data Jul 2026, 95 B2B SaaS brands, 278 prompts): the share of category listicles a brand appears in correlated with ChatGPT naming it at **r = +0.64**. Brands in 40%+ of listicles averaged 20.5 mentions; absent brands averaged 2.6. The agency sells listicle outreach (bias). **Medium.**
- Toronto (Oct 2026): a cited third-party page that mentions the vendor multiplied the odds of ChatGPT naming it by **39.7×** in a niche B2B market (4.2× in consumer). But listicles (odds 0.54), comparisons (0.34) and Reddit threads (0.30) were *consulted* often and *cited* rarely at the same position. So they feed the answer even when they are not the visible link. **Medium.**
- Lily Ray (17 Jun 2026, 100 B2B "best software" queries, Google AI Overviews): recommended brands were usually established leaders with more referring domains and more third-party mentions. **Medium** (one researcher, Google only).
- Ahrefs (4 Dec 2025, 26,283 source URLs, 750 prompts): "best X" blog lists were **43.8%** of the page types ChatGPT cited. Brands placed higher on third-party lists were more likely to be recommended (correlation; position bias noted). **Medium.**
- Counter-trend for ChatGPT: listicle citations fell about 30% Dec 2025→Jan 2026 (Seer, 2M+ citations). On one B2B SaaS prompt set they fell from 6.0% to 1.0% of citations after a March 2026 change in source policy (Discovered Labs, 291,607 citations, agency). Onely (16 Oct 2026, 31 agency prompts): ChatGPT cited listicles in only 22% of cases, against 48–77% for Perplexity, Gemini, AI Mode and AI Overviews. **Medium.**
- Seer: the lists that kept growing in 2026 were fresh, listed 10–20 options, disclosed their method, and used a numbered structure.
- **Bottom line:** Being listed by *others* still matters, mostly as a "read but not always cited" input, and more on Perplexity and Google than on ChatGPT. Target the specific third-party pages that already appear for your prompts.

### 3.2 Brand mentions vs backlinks
- Ahrefs (12 Dec 2025, ~75,000 brands, Spearman correlation): branded web mentions **0.664** with ChatGPT visibility (0.709 AI Mode, 0.656 AI Overviews). Domain Rating 0.266. Backlinks "very weak". The three assistants mostly name the same brands (overlap 0.779). **Medium** (vendor; driven by big brands).
- Toronto: more linking sites went with +22.7% citations within a site. Almost all of that was Gemini (+33.7%); ChatGPT showed +3.7%. Links were measured after the citations. **Weak–Medium.**
- AirOps (fan-out study, 2026, vendor): domain authority and backlinks showed no positive correlation with ChatGPT citations. **Weak.**
- **Bottom line:** Mentions beat links for ChatGPT. For a small company this means being *talked about* on relevant pages, not buying links.

### 3.3 Review sites (G2, Capterra, Trustpilot)
- Seer Interactive (14 May 2026; 804,491 AI responses; 1,926 brands; ChatGPT, AI Mode, Gemini, Perplexity; March 2026): brands with **no** Trustpilot profile had a median citation rate of **1%**. Brands with a **minimal** profile (as few as 1–13 reviews) had **53.5%**. Active profiles (median 81 reviews) added about 25 points more. The pattern held in a cohort matched on Domain Rating. Trustpilot promoted the study, so the relationship is close. Correlation only. **Medium.**
- G2 blog by Kevin Indig (27 Apr 2026; 84,623 products; 180 days; Profound data): paid G2 profiles out-cite free ones, and free listings that are 75%+ complete get about 12× the citations of listings under 25% complete. Vendor content from G2, which sells paid profiles. **Weak–Medium.**
- Position Digital: G2 review count r = +0.39 with ChatGPT mentions, with a plateau after about 500 reviews. **Star rating r = −0.07** (no effect). **Medium.**
- ChatGPT quoted the TrustScore or star rating in 59% of responses that cited Trustpilot (Seer). AI also amplifies negative reviews. Seer found one 2018 bad review, repeated across directories, echoed 67 times in branded answers (Seer, 24 Mar 2026). **Weak** (single case) but important.
- **Bottom line:** Going from "no profile" to "a real profile with a few honest reviews" is the cheapest big jump in the evidence. More reviews help up to a point. The rating matters less than existing.

### 3.4 Reddit, Quora and other user-generated content
- Correlation is still high: Reddit presence r = +0.57 with ChatGPT mentions in B2B SaaS (Position Digital, Jul 2026). **Medium.**
- But ChatGPT **citations** of Reddit collapsed: from 3.8% to 0.5% share in mid-August 2026 (Promptwatch data via Semrush, 26 Aug 2026, "provisional"), and −88% March–September 2026 (Ahrefs). Discovered Labs: Reddit is still *retrieved* on about a quarter of search turns, mostly for opinion questions, but rarely shown as a citation. **Medium.**
- Other engines still lean on Reddit. Perplexity: Reddit was 24% of citations. AI Overviews: Reddit was 44% of social citations. ChatGPT: about 5% (Tinuiti Q1 2026, Oct 2025–Jan 2026 data). **Medium.**
- An agency said client Reddit posts showed up in ChatGPT "within a day", but Reddit later removed some (The Next Web, 6 Jul 2026). **Weak** (anecdote).
- **Bottom line:** Real, disclosed answers in threads that already rank for your question are still worth some time, especially for Perplexity and Google. Fake accounts and bots are now a high-risk, low-durability tactic (section 7).

### 3.5 YouTube
- Ahrefs (Dec 2025 update to the 75k-brand study): YouTube mentions had the **highest** correlation of any factor (~0.737) across ChatGPT, AI Mode and AI Overviews. **Medium** (correlation; likely a proxy for brand size).
- But YouTube is "almost absent" from ChatGPT citations (Tinuiti, Jan 2026). Ahrefs saw ChatGPT YouTube citations fall 27% Mar–Sep 2026, and only 0.51% of retrieved YouTube URLs were cited (Ahrefs, 15 Apr 2026). **Medium.**
- **Bottom line:** Strong signal for big brands, but expensive for a small founder, with no direct evidence that a few videos move ChatGPT. Not an agent v1 lever.

### 3.6 Press, digital PR and earned media
- Muck Rack "What is AI reading?" (Jul 2025; Dec 2025 with 1M+ links; May 2026): non-paid sources are about 94–95% of AI citations. "Earned" is **82–84%**. Paid or advertorial content is 0.3% (May 2026). Journalism alone is about 20–30%. Press-release citations rose fivefold Jul→Dec 2025, but only from 0.2% to 1%. Muck Rack's "earned" bucket is very broad: it includes Wikipedia, academic, government and social sources. Muck Rack sells PR software. **Medium** for "third-party beats owned", **Weak** for "press releases work".
- Ahrefs (Oct 2026): the citation share of OpenAI partner publishers roughly doubled before settling. **Weak–Medium.**
- Stacker with Scrunch (Mar 2026, 87 stories, 30 clients): syndicated stories gave a median **239%** citation lift, and 64% of the citations pointed to the syndicated copy, not the brand site. Stacker sells syndication. **Weak.**
- **Bottom line:** Third-party coverage is the backbone of AI answers. For a small company, "PR" here means a few relevant niche publications, newsletters and podcasts, not wire releases.

### 3.7 Wikipedia and Wikidata
- Seer's "GEO Olympics" study (2026; 231,347 responses; 7 platforms): Wikipedia page views grew 3,064% with **zero** effect on AI answers. **Weak–Medium.**
- ChatGPT's Wikipedia citations fell 80% Mar–Sep 2026 (Ahrefs). Brand-level lift claims (for example "3.2× more mentions") come from vendors with unclear methods. **Weak.**
- Small companies usually fail Wikipedia's notability bar. Editing your own page breaks its conflict-of-interest rules (general knowledge, not re-checked today).
- **Bottom line:** Skip for small companies.

### 3.8 Own-site content: official facts, comparison pages, "best X for Y", FAQs
- ChatGPT leans on vendors' own sites far more than other engines: **57%** of citations went to the named agencies' own sites, against 4–14% on Perplexity, Gemini, AI Mode and AI Overviews (Onely, Oct 2026, 31 prompts, agency). On a B2B SaaS prompt set, vendor pages were 28% of what ChatGPT *read* and 36% of what it *cited*, and docs rose from 36.9% to 55.1% of citations (Discovered Labs, Sep 2026, agency). **Medium.**
- Toronto: at the same search position, a brand's own pages had **1.71×** the odds of a citation. **Medium.**
- Ahrefs (Oct 2026): "publish prices, specifications and support details in plain text on your own site." 84.4% of factual prompts cited at least one official source. **Medium.**
- Position Digital: 66% of ChatGPT brand recommendations happened *without* citing the brand's own site. Own-site citation correlates r = +0.46, weaker than listicle presence (r = +0.64). So own pages help but are not enough alone. **Medium.**
- **Bottom line:** Have clear, crawlable pages for pricing, features, "who it is for", integrations, and honest comparisons with named competitors. This is the cheapest owned lever, and the one ChatGPT in particular rewards.

### 3.9 Page structure: answer-first, title match, focus, stats and quotes
- The only on-page factor that survived all five statistical tests *within a site* was **the title and paragraphs matching the question**: +14.1% (title) and +15.5% (paragraph), and roughly +24–26% on third-party pages (Toronto). **Medium.**
- FAQ blocks, summary boxes, named authors, schema and page speed looked helpful *across* sites but vanished or turned negative *within* a site (Simpson's paradox) (Toronto). Most "GEO checklist" correlations are confounded by site strength. **Medium.**
- Title similarity to the prompt or fan-out was the strongest signal of citation among retrieved pages (Ahrefs, 1.4M prompts, 15 Apr 2026). Pages with 50%+ title-query overlap were cited at 20.1%, against 9.3% under 10% overlap (AirOps, 25 Mar 2026). Natural-language URL slugs were cited 89.8% vs 81.1% (Ahrefs). **Medium.**
- 44.2% of ChatGPT citations came from the first 30% of a page, the "ski ramp" (Kevin Indig, Feb 2026, 18,012 verified citations). Focused shorter pages beat "ultimate guides" (Indig with AirOps, 13 Apr 2026, 815k query-page pairs; paywalled). **Medium.**
- Princeton/IIT "GEO" paper (2023, "up to 40%" lift from adding stats, quotes and citations): a 2026 critical survey of 45 studies found the gains hold only when a source is *already* in a fixed context window. **No technique showed a stable, cross-platform effect** on being found. Citation-oriented rewrites can even *hurt* retrieval (Martinez, arXiv 2607.14035, 15 Jul 2026). An e-commerce follow-up found 10 of 15 human rewrite heuristics neutral or negative (via PPC Land). **Medium** (against GEO rewrites as a lever).
- **Bottom line:** Put the question in the title, answer it in the first lines, keep each page about one question, and use real numbers because they help readers. Do not sell "GEO rewriting" as a visibility fix.

### 3.10 Query fan-out coverage
- ChatGPT made 2+ fan-out queries on 89.6% of searches. **32.9%** of cited pages were found *only* through fan-outs. Only about 15% of retrieved pages were cited (AirOps, 2026). 95% of fan-out queries had zero search volume in keyword tools (AirOps, Mar 2026). **Medium.**
- Retrieval rank is the main driver (Toronto: 32% of variance). ChatGPT rewrote prompts into short keyword strings and often added "best", "official", "2026" and "vs" (Position Digital). **Medium.**
- **Bottom line:** The fan-out queries Spotlit already sees (if the scraper captures them) are the best content checklist. An r/SEO commenter said the same: fan-outs are the useful part of trackers (secondary, via search summary).

### 3.11 Freshness and dates
- 75% of cited pages were updated within the last year, and 88% within two years. ChatGPT: 73% within a year. Freshness came from *updates*: 72% fresh by update date, but only 42% published within the year (Seer, 24 Jul 2026, 7,683 pages, 4 brands). **Medium.**
- Listicles with 2026 dates grew in ChatGPT while 2020–2025 pages were purged (Seer, Feb 2026). "2026" is the most common fan-out term at 22.9% (Ahrefs, Oct 2026). **Medium.**
- AirOps: pages not updated for 3+ months were 3× more likely to lose citations (vendor, date and method not confirmed). **Weak.**
- Contradiction: among pages *retrieved* for the same prompt, cited search pages were *older* (median ~500 days) than non-cited ones. Only in news did younger pages win (Ahrefs, Apr 2026). **So freshness helps, but it does not trump relevance.**
- Risk: "aggressive year-based refreshes" were among the traits of sites hit in Google's January 2026 demotions (Lily Ray; Clearscope). Fake date bumps are risky.
- **Bottom line:** Make real updates (new prices, new data, new screenshots) to your top pages on a schedule. Do not fake dates.

### 3.12 Crawler access (OAI-SearchBot, GPTBot and others)
- OpenAI documentation (fetched 30 Nov 2026): sites that block **OAI-SearchBot** are not shown in ChatGPT search answers, apart from bare navigational links. **GPTBot** is for training only. **ChatGPT-User** fetches pages live for users and does not decide search inclusion. **OAI-AdsBot** checks ad landing pages. Robots.txt changes take **about 24 hours**. **Strong.**
- Odd finding: 7.1% of pages ChatGPT cited were blocking its search crawler when checked (Toronto). Blocking is not a perfect off switch.
- **Bottom line:** A must-check gate. Cheap. The agent should verify robots.txt and firewall/CDN bot rules (Cloudflare blocks AI bots by default on some plans; general knowledge, not re-checked today).

### 3.13 Bing and Google indexes
- Peec (Sep 2026): Bing visibility "shouldn't be treated as a proxy" for ChatGPT. ChatGPT still queries Google during grounding, and a Google ranking loss "carries into" ChatGPT (one observation). **Weak.**
- Bing Webmaster Tools "AI Performance" (public preview Feb 2026; more metrics in June 2026) shows citations in Copilot and Bing AI. It does **not** cover ChatGPT and shows no clicks. **Strong** (Microsoft's own docs) for what it covers.
- IndexNow → ChatGPT: **Unknown** (no evidence found).
- **Bottom line:** Be indexed in Google and Bing (basic hygiene, also needed for AI Overviews, AI Mode and Copilot). Do not expect Bing work alone to move ChatGPT.

### 3.14 Schema / structured data
- Ahrefs controlled test (2026): 1,885 pages that added JSON-LD (Aug 2025–Mar 2026) against 4,000 control pages. ChatGPT effect **+2.2%, not different from zero**. AI Overviews −4.6% (small). Limitation: all pages were already cited before the test. **Strong** (for "no lift on already-known pages").
- A searchVIU test found live-fetching AI systems read only visible HTML and ignored JSON-LD (via Ahrefs). Toronto: schema went −5.3% within a site. Google (15 May 2026 guide): no special schema is needed for its AI features. **Strong.**
- **Bottom line:** Keep basic schema for Google rich results. Do not sell it as an AI visibility lever.

### 3.15 llms.txt
- Ahrefs (May 2026, 137,210 domains): **97%** of llms.txt files got zero requests. AI bots tied to ChatGPT and Perplexity were 1% of fetches. SE Ranking (~300k domains): no link between llms.txt and citations. Google: Search ignores these files. **Strong.**
- **Bottom line:** Skip.

### 3.16 Page speed and JavaScript rendering
- Page speed: +11.7% across sites, −1.1% within a site, so no real effect (Toronto). **Medium.**
- JS rendering: most 2026 tests say OpenAI's bots do not run JavaScript. One German site claims some JS rendering began in Sep–Oct 2026 (unverified). Toronto: pages whose main text appears only after JS got 10.6% fewer citations **in Gemini only**; ChatGPT and Perplexity showed no significant gap. **Weak–Medium.**
- **Bottom line:** Make sure key text is in the server HTML (Spotlit's Next.js stack does this by default when pages are static or server-rendered). Speed is not an AI lever.

### 3.17 Self-promotional listicles ("Best X tools", with you at #1)
- Google AI Overviews cited self-promoters' lists 323 times, but in **69%** of those cases the publisher was **not** the brand recommended (Lily Ray, 17 Jun 2026). Her follow-up found 38% fewer such lists cited in September than in June (secondary coverage). **Medium.**
- Google appears to have demoted sites with many self-promotional lists from about 20–21 January 2026, often domain-wide, and the declines sped up in the May 2026 core update. Google never confirmed this. Ray looked at 40+ affected sites. Clearscope said promotional content explained only ~55% of its own drop. **Medium** (consistent reports, no official confirmation).
- ChatGPT cites these lists less than other engines do: 3.6% of ChatGPT citations, against ~10% for AI Mode and Perplexity, in software prompts (Peec, Mar 2026). Ahrefs (Dec 2025) saw "no clear downside" at that time. **Mixed.**
- **Bottom line:** For a small brand, ranking yourself #1 mostly helps competitors get named, and it carries Google risk. An honest comparison page ("Spotlit vs Otterly: who each is for") is different and is supported by 3.8.

### 3.18 New OpenAI surfaces in 2026 (Business Hub, product feeds, ads)
- **Businesses in ChatGPT / Business Hub** (beta, 10 Nov 2026): claim a profile, verify, update facts and product feeds, and see 28-day aggregates of mentions, clicks and topics. **Business Agents** are for US e-commerce and online services only. OpenAI says a claimed profile gives "no guarantee of better placement". Free at launch. **Effect on mentions: Unknown.**
- **Product discovery through the Agentic Commerce Protocol** (24 Mar 2026): merchants send product feeds; approved partners only. Ranking rules are not published. **Unknown** for software companies.
- **Ads** (test from 9 Feb 2026 on Free and Go tiers in the US; launched in the UK, Mexico, Brazil, Japan and South Korea by 11 Aug 2026): OpenAI says ads do not influence answers and are labelled separately. Independent check: **Unknown**.

### 3.19 Differences by engine (short)
- **Perplexity:** leans hardest on listicles (70% of citations in Onely's test) and Reddit (24%, Tinuiti). Fastest to cite new pages, but sources churn fastest: 0% of the citation set held after 10 weeks (Toronto).
- **Google AI Overviews / AI Mode:** built on Google ranking. Google's own advice is "it's still SEO" (15 May 2026 guide), plus Merchant Center and Business Profile for products and local businesses. Branded mentions correlate most strongly here (0.709 for AI Mode, Ahrefs). Most exposed to Google's 2026 listicle demotions.
- **Gemini:** the only engine where backlinks clearly correlated with citations (+33.7% within a site) and where JS-only content lost citations (Toronto).
- **Claude:** web search runs on Brave Search (Anthropic subprocessor list, Mar 2025). Third parties report ~87% overlap with Brave's top results (vendor, weak). A second provider (turbopuffer) has been listed since May 2026, role unclear. In Profound's data, sustained Claude citations last longer than ChatGPT's.

---

## 4. Speed and volatility

**How fast changes show up.**
- Robots.txt changes for OAI-SearchBot: about **24 hours** (OpenAI doc). **Strong.**
- New pages in ChatGPT search, best case (Semrush, 10 Dec 2025; 81 pages on one strong domain): **10% cited by day 1, 17% by day 7, 35% by day 14, 42% by day 30.** Google AI Mode was faster (36% on day 1) but less stable (26% by day 30). More than half of the pages were never cited by ChatGPT. **Medium** (one domain, vendor).
- Other vendor figures: median 7–11 days to a first citation for new pages (vendor blogs, weak). A new domain may need 60–120 days (vendor guidance, weak).
- **Model memory:** brands named without search depend on training data. GPT-5.5's documented knowledge cutoff is reportedly 1 Dec 2025 (eWeek, citing OpenAI's model page). Memory therefore lags reality by many months, and changes only when OpenAI ships a newly trained model. **Medium** (timing is not published per model).
- Platform changes can swing results overnight: Reddit's ChatGPT citation share fell 86% in a few days in August 2026, and listicle citations dropped after a March 2026 model and source-policy change.

**How volatile answers are.**
- Same brand list in less than **1%** of repeated runs; same list in the same order in less than 0.1% (SparkToro with Gumshoe, Jan 2026; 2,961 prompts; ChatGPT, Claude and Google AI). Brand *presence* is steadier: top headphone brands appeared in 55–77% of runs. Position or rank is close to meaningless. **Medium–Strong** (consistent with others).
- ChatGPT: two runs of the same question on the same day shared only **15%** of cited pages and 2.7% of queries. After 2 weeks, 40% of the citation set held; after 10 weeks, 14% (Toronto). **Medium.**
- Only about 30% of brands stayed visible from one run to the next, and about 1 in 5 from run 1 to run 5 (AirOps, Sep 2025, 800 queries). Brands that were both mentioned *and* cited were 40% more likely to resurface. **Weak–Medium.**
- Median page "citation half-life" was **11 days**. ChatGPT cites a page intensively for a few days. Pages cited by 5+ engines were 5.5× more likely to hold half their peak at 8 weeks. Comparison, listicle and review pages last longest (Profound, 30 Sep 2026, 883k pages, vendor). **Medium.**
- Monthly domain drift: about 54% for ChatGPT (Profound, 2025). SISTRIX found more stability (53% of prompts with no source change over 17 weeks; platform scope not fully clear). **Mixed.**
- **Forcing web search distorts tracking.** For prompts that never search on their own, forced-search visibility differed from natural visibility by about **20 points**. Noise alone was 3–4 points (Graphite, 20 Aug 2026). **Medium.** This applies directly to Spotlit's scraper.

**Rules for measuring "did the fix work".**
1. Measure presence rate (% of runs that name the brand) across many runs, never rank.
2. Let ChatGPT decide whether to search. Record each prompt's natural "grounding rate".
3. Judge a fix after 3–6 weeks with a before/after baseline, not after one run.
4. Report per engine. Engines barely agree (cross-engine page correlation 0.03–0.09, Profound).

---

## 5. What a small company can do in 1–2 hours a week

Ranked by evidence × effort. Assumes the one-time hygiene is done first.

**One-time setup (about 2 hours).**
1. Check robots.txt and CDN/firewall rules allow OAI-SearchBot, Googlebot, Bingbot, PerplexityBot and Claude's fetchers (**Strong**, ~24 h to apply).
2. Make sure key pages are server-rendered HTML (**Weak–Medium**).
3. Create or clean up the "official facts" pages: pricing, features, who it is for, integrations, and an honest comparison with the 2–3 competitors AI names most (**Medium**).
4. Claim the ChatGPT Business Hub profile and make the facts match the site (**Unknown** lift; low cost; also gives first-party mention data).
5. Open G2 and Capterra (SaaS) or Trustpilot (B2C) profiles and fill them in completely (**Medium**).

**Weekly loop (60–120 minutes).**
1. **About 30 min: third-party gap.** Pick one money prompt where competitors are named and you are not. Open the pages ChatGPT and Perplexity cite for it. Email the 1–2 most relevant authors with a short, honest reason to include you (a fact, a free account, a correction). (**Medium.**)
2. **About 30 min: one own-site page.** Write or fix one page for one real question. Use the question as the title. Answer in the first 2–3 sentences. Name competitors honestly. Show the update date. Use real numbers. (**Medium.**)
3. **About 15 min: reviews.** Ask 1–2 happy customers for an honest review. No incentives tied to a positive rating. (**Medium.**)
4. **About 15 min: one genuine community answer.** Write one disclosed, useful answer in a thread that already ranks for your question (Reddit, Quora or a niche forum). (**Weak–Medium** for ChatGPT; better for Perplexity and Google.)
5. **Monthly: refresh the top 3 pages** with real changes (**Medium**).

**Do not spend the hours on:** llms.txt, schema "for AI", page-speed work for AI, Princeton-style rewrites, self-ranking listicles, mass AI pages, fake reviews, or Reddit sock-puppets.

---

## 6. Buyer voice: what users say about the "fix" side of AI-visibility tools

Caveat: Reddit, G2 and Indie Hackers refused automated fetches. Most complaints below come through pages that compiled them, and some compilers are competitors (AirOps, Writesonic and others). Each item links to the page that shows the original wording. Paraphrased to respect quoting limits.

**Top complaint 1: recommendations are generic or abstract.**
- A Reddit user (r/GEO_Digital_Marketing, Sep 2025) said Profound's suggested actions were too broad. Another (r/GrowthHacking, Jan 2026) said its content feature gave generic advice (both via the [AirOps compilation of Profound reviews](https://www.airops.com/blog/profound-reviews), a competitor).
- A G2 reviewer said they did not yet trust Peec's recommendations. An r/SaaS user (2026) said Peec is good for presence checks but weak on "what should we change and why" (via [AirOps on Peec](https://www.airops.com/blog/peec-ai-reviews)). Another G2 reviewer said Peec does not say what content to write (via search summary of [G2 Peec reviews](https://www.g2.com/products/peec-ai/reviews)).
- Semrush's AI toolkit gave smaller brands sparse or erratic results ([Rankability review](https://www.rankability.com/blog/semrush-ai-toolkit-review/)).

**Top complaint 2: the tool tells me, but does not fix it ("so what" gap).**
- Agency leaders told Digiday the tools are a benchmark, not a source of truth. Ryan Mason (Markacy): "There's really not much an AI tool can do or tell you to do." ([Digiday, 1 May 2026](https://digiday.com/marketing/marketers-question-expensive-ai-visibility-tools-as-inconsistent-results-fuel-skepticism/))
- Tool reviewers summarise the most common user line as "I see the data but don't know what to fix" ([ZipTie](https://ziptie.dev/?p=1311); [Hackernoon](https://hackernoon.com/why-most-geo-tools-fail-at-ai-search-visibility-and-what-actually-works); [Trustmary](https://trustmary.com/blog/best-ai-search-visibility-tools/)). These are vendor-adjacent blogs.

**Top complaint 3: the numbers cannot be trusted, and there is no proof the work paid off.**
- Same prompts in three tools gave three different answers (Paul Dyer, /prompt, in Digiday). Point-in-time snapshots, and no link to sales (Heather Physioc, VML, in Digiday).
- Rand Fishkin called tools that report AI "rank" position nonsense and asked vendors to show their math ([SEJ, 30 Jan 2026](https://www.searchenginejournal.com/ai-recommendations-change-nearly-every-query-sparktoro/566242)).
- Founders said vendors present non-deterministic results as precise, with almost no link to pipeline ([PhantomRank on Product Hunt](https://www.producthunt.com/p/phantomrank/what-s-broken-with-today-s-ai-visibility-tools)). A Reddit user said ROI is unclear (via AirOps).
- Scores depend on the prompts chosen and are easy to inflate with branded prompts ([Ann Smarty, Practical Ecommerce, 6 Jul 2026](https://www.practicalecommerce.com/ai-visibility-scores-are-useless)).

**Top complaint 4: price, credits and limits.**
- Profound was called extremely expensive on Reddit (Jan 2026). One user said its brand-context limit ran out after about 10 articles (via AirOps). Digiday heard of services costing up to $1,000 a month.
- AthenaHQ's credit model can burn past the Starter allowance with one daily prompt across all models (competitor commentary: [Derivatex](https://derivatex.agency/blog/athenahq-pricing/)). AirOps G2 reviewers warn that its credits get expensive quickly ([G2 AirOps](https://www.g2.com/products/airops/reviews), via search summary). A Peec reviewer complained about a paywall between AI models (via AirOps).

**Top complaint 5: fear of auto-publishing and AI slop.**
- A hands-on reviewer said they did not trust Profound's content features enough to automate them ([Writesonic](https://writesonic.com/blog/profound-vs-writesonic-actions), a competitor, via search summary). SE Ranking's review said Profound's agents are usable only if you review the output and have the credits ([SE Ranking](https://visible.seranking.com/?p=3805)). Profound's own help docs say most teams start with a human review step before automating publishing ([Profound help](https://help.tryprofound.com/articles/9762251986-agents-overview)).
- Communities spot planted content. Reddit now uses its own AI to remove it ([TNW, 6 Jul 2026](https://thenextweb.com/news/reddit-ai-marketing-slop-geo-crackdown)).

**What buyers say they would value or pay for** (synthesis of the sources above):
- Presence % over many runs, trended over time, per engine, with the method shown.
- A specific next action with the reason and the source page behind it (for example "these 3 pages are cited for this prompt and you are not on them").
- Which wrong facts or negative reviews AI repeats, and where they come from. Sentiment was the most useful tracker feature for Harry Clarkson-Bennett ([SEJ, Oct 2025](https://www.searchenginejournal.com/are-llm-visibility-trackers-worth-it/558298/)).
- Better suggested prompts, and less manual prompt entry (Peec reviewers, via AirOps).
- Lower cost: some agencies are building their own trackers (Digiday). Done-for-you services are listed from about $299–349/month ([Airefs list](https://getairefs.com/blog/40-best-ai-search-tools-2026/), vendor).
- A link to real traffic, such as GA4 referrals tagged `utm_source=chatgpt.com` (OpenAI adds this tag, per its publisher FAQ as captured in search results).

---

## 7. Risks

- **Google scaled content abuse.** Google's 15 May 2026 AI guide says creating many pages mainly to manipulate rankings *or AI responses* violates this policy. The September 2026 spam update (from about 24 Sep) included scaled content abuse. **Strong** (official policy).
- **Self-promotional listicle demotions** from about 21 Jan 2026, often domain-wide, deepened in the May 2026 core update. Not confirmed by Google. **Medium.**
- **Site reputation abuse** (publishing on someone else's strong domain): still enforced outside the EEA. Manual actions stopped in the EEA from 30 Aug 2026 (Google Search Central blog, Aug 2026). **Strong.**
- **AI-written content.** Ahrefs (Jul 2025, 600k pages) found no penalty for AI use as such. Its Jul 2026 follow-up (331k pages) found low-AI pages got 2–3× the impressions of heavily AI pages. Google says it judges purpose and quality, not the tool. **Medium.** Conclusion: drafts are fine; mass unedited output is not.
- **Reddit astroturfing.** Reddit removed about 25,000 spam posts and comments a day in Q1 2026, uses LLMs to detect coordinated "chatbot-friendly" posts, screens new accounts, and some subreddits ban promotion outright (TNW Jul 2026; eMarketer). Removed posts stop helping, and the brand gets a reputation cost. **Strong** (platform action is documented).
- **Fake reviews.** The US FTC rule that bans buying or faking reviews took effect 21 Oct 2024, with civil penalties (about $51,744 per violation in 2024, inflation-adjusted). **Strong.**
- **OpenAI moving the ground.**
  1. Business Hub (10 Nov 2026) gives businesses **first-party mention analytics** inside ChatGPT. That competes with trackers like Spotlit, and it is also a new lever to manage.
  2. Ads are live in several markets. OpenAI says they do not affect answers, but there is no independent check.
  3. Product feeds via ACP shape shopping answers.
  4. Model and source-policy changes (Mar and Aug 2026) cut whole source types overnight. Any lever can lose value quickly.
- **Measurement risk.** If Spotlit forces web search or uses branded prompts, it may report visibility users never see (Graphite; Smarty).

---

## 8. What this means for Spotlit's agent (recommendation, not a result)

- Push only levers 1–4 and 7–8 from the table as "evidence-backed". Label 5–6 as longer-term. Label 10 as unknown.
- The highest-value agent outputs, each tied to a real prompt and real cited pages:
  1. A "pages that shape this answer, and you are missing from" list with an outreach draft.
  2. One own-site page brief (title = question, answer first, honest comparison) as a draft, never auto-published.
  3. A review-profile nudge.
  4. Wrong-fact and negative-sentiment sources to correct.
  5. Gate checks (crawlers, server HTML).
- Prove impact honestly: natural (not forced) runs, presence % over many runs, a 3–6 week window, grounding rate per prompt, and a "memory vs search" label per prompt.
- Do not build: an llms.txt generator, "schema for AI", bulk page generators, Reddit posting bots, or self-ranking listicle writers.

## 9. Unknowns

- Whether Business Hub profiles change mentions: **Unknown**.
- How OpenAI ranks merchant feeds and whether ads affect organic answers: **Unknown** (only OpenAI's claim exists).
- Whether IndexNow or Bing submission speeds up ChatGPT: **Unknown**.
- How long, in months, a new fact takes to enter ChatGPT's memory: **Unknown** (depends on unpublished training schedules).
- Causal (not correlational) proof for third-party listicles, reviews or mentions: **Unknown**. No controlled study was found. The Toronto paper comes closest with within-site comparisons.
- Firsthand Reddit, G2 and X/LinkedIn wording: partly **Unknown** (pages blocked; secondary compilations used).

---

## Sources

Studies and data
- Ahrefs, 75k brands, AI visibility correlations (12 Dec 2025): https://ahrefs.com/blog/ai-brand-visibility-correlations/
- Ahrefs, ChatGPT query fan-out, 15M fan-outs (12 Oct 2026): https://ahrefs.com/blog/query-fan-out-chatgpt/
- Ahrefs, Why ChatGPT cites one page over another, 1.4M prompts (15 Apr 2026): https://ahrefs.com/blog/why-chatgpt-cites-pages/
- Ahrefs, self-promotional "best" lists, 26,283 URLs (4 Dec 2025): https://ahrefs.com/blog/best-lists-research/
- Ahrefs, Is ChatGPT powered by Google? (20 Aug 2025): https://ahrefs.com/blog/is-chatgpt-really-powered-by-google/
- Ahrefs, schema and AI citations test (2026): https://ahrefs.com/blog/schema-ai-citations/
- Ahrefs, llms.txt study, 137k sites (2026): https://ahrefs.com/blog/llmstxt-study/
- Ahrefs, AI content and rankings (Jul 2025): https://ahrefs.com/blog/ai-generated-content-does-not-hurt-your-google-rankings/
- Ahrefs, Google doesn't punish AI content, 331k pages (Jul 2026): https://ahrefs.com/blog/google-doesnt-punish-ai-content/
- Chen & Koudas, "What Drives AI Citations?", arXiv 2610.15033 (10 Oct 2026): https://arxiv.org/abs/2610.15033 ; summary: https://usecontentor.com/en/blog/what-drives-ai-citations-study
- Martinez, Critical survey of GEO 2023–2026, arXiv 2607.14035 (15 Jul 2026): https://arxiv.org/abs/2607.14035 ; coverage: https://ppc.land/survey-of-45-studies-finds-geo-rewrites-can-cut-a-pages-ai-retrieval-16/
- Position Digital, ChatGPT ranking factors in B2B SaaS (Aug 2026): https://www.position.digital/blog/chatgpt-ranking-factors/
- Seer Interactive, listicle window closing (25 Feb 2026): https://www.seerinteractive.com/insights/the-listicle-window-is-closing-in-ai-search-30-decline-mom
- Seer Interactive, content recency 2026 (24 Jul 2026): https://www.seerinteractive.com/insights/study-content-recencys-impact-on-ai-visibility-in-2026
- Seer Interactive, 800k responses and review profiles (14 May 2026): https://www.seerinteractive.com/insights/study-of-800k-ai-responses-how-review-profiles-shape-brand-presence-in-ai-search
- Seer Interactive, one bad review experiment (24 Mar 2026): https://seerinteractive.com/insights/geo-experiment-how-ai-highlighted-the-1-bad-review-we-got-in-24-years
- Seer Interactive, GEO Olympics (2026): https://www.seerinteractive.com/insights/an-olympic-sized-view-into-how-llms-actually-think
- Lily Ray, self-promotional listicles (17 Jun 2026): https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could
- Lily Ray, is Google cracking down (2026): https://lilyraynyc.substack.com/p/is-google-finally-cracking-down-on
- Clearscope, not just listicles: https://www.clearscope.io/blog/bad-news-its-not-just-listicles
- Peec AI, self-promotional listicles, 232k citations (3 Mar 2026): https://peec.ai/blog/self-promotional-listicles-analysis-from-232k-citations
- Peec AI, ChatGPT search result providers (Sep 2026): https://docs.peec.ai/research/chatgpt-search-result-providers
- Discovered Labs, how ChatGPT retrieves in 2026 (Sep 2026): https://discoveredlabs.com/research/reddit-llm-retrieval-research
- Onely, how ChatGPT decides which brands to recommend (16 Oct 2026): https://www.onely.com/blog/how-chatgpt-decides-which-brands-to-recommend/ ; summary: https://obsurfable.com/resources/articles/chatgpt-vendor-pages-vs-listicles-by-engine-onely-october-2026
- Semrush, Reddit citations in ChatGPT fall (26 Aug 2026): https://www.semrush.com/blog/reddits-citations-in-chatgpt-fall/
- Semrush, how fast AI platforms cite new content (10 Dec 2025): https://www.semrush.com/blog/how-fast-do-ai-search-platforms-cite-new-content/
- Semrush clickstream 34.5% search rate (coverage, 20 Aug 2026): https://news.designrush.com/ai-search-visibility-matters-chatgpt-searches-345
- AirOps, long tail and fan-out (25 Mar 2026): https://www.airops.com/research/the-long-tail-where-visibility-in-ai-search-is-won
- AirOps, citations and mentions stability (23 Sep 2025): https://www.airops.com/research/how-citations-mentions-impact-visibility-in-ai-search
- AirOps, 2026 state of AI search: https://www.airops.com/report/the-2026-state-of-ai-search
- Kevin Indig, ski ramp coverage (Feb 2026): https://searchengineland.com/chatgpt-citations-content-study-469483
- Kevin Indig, shorter focused content wins (13 Apr 2026, paywalled): https://www.growth-memo.com/p/shorter-focused-content-wins-in-chatgpt
- G2 / Kevin Indig, G2 profiles and AI citations (27 Apr 2026): https://sell.g2.com/resources/success/g2-profile-ai-citations
- Profound, citation half-life 11 days (30 Sep 2026): https://www.tryprofound.com/blog/the-half-life-of-an-ai-citation-is-11-days
- Profound, AI search volatility: https://tryprofound.com/blog/ai-search-volatility
- SISTRIX, AI citation drift: https://www.sistrix.com/blog/ai-citation-drift/
- SparkToro / Gumshoe consistency study, SEJ coverage (30 Jan 2026): https://www.searchenginejournal.com/ai-recommendations-change-nearly-every-query-sparktoro/566242
- Graphite, do not force search in prompt tracking (20 Aug 2026): https://graphite.io/five-percent/research/do-not-force-search-prompt-tracking
- Tinuiti, AI Citation Trends Q1 2026: https://tinuiti.com/?p=25924
- Muck Rack, What is AI reading? (Jul 2025 PDF): https://media.muckrack.com/static/reports/2025/MuckRack-GenerativePulse2025-1.pdf
- Muck Rack, Dec 2025 release: https://markets.financialcontent.com/wss/article/gnwcq-2025-12-2-earned-media-still-drives-generative-ai-citations-as-press-release-visibility-grows
- Muck Rack, May 2026 (84% earned): https://aimagazine.com/globenewswire/3290268
- Stacker / Scrunch, earned distribution citation lift (2026): https://stacker.com/resources/how-earned-distribution-drives-ai-search-citations
- BrightEdge coverage, ChatGPT vs Google brand recommendations: https://searchengineland.com/google-ai-chatgpt-brand-recommendations-data-461423
- Wikipedia evidence roundup (vendor-heavy): https://presenc.ai/research/wikipedia-effect-on-ai-brand-visibility ; https://www.5wpr.com/research/wikipedia-brand-authority/
- Claude uses Brave (21 Mar 2025): https://techcrunch.com/2025/03/21/anthropic-appears-to-be-using-brave-to-power-web-searches-for-its-claude-chatbot/ ; https://xponent21.com/insights/claude-web-search-brave-turbopuffer/
- JS rendering and AI crawlers: https://www.gsqi.com/marketing-blog/ai-search-javascript-rendering
- Conductor 2026 AEO/GEO benchmarks: https://conductor.com/academy/aeo-geo-benchmarks-report/

Official platform documents
- OpenAI crawlers (OAI-SearchBot, GPTBot, ChatGPT-User, OAI-AdsBot): https://developers.openai.com/api/docs/bots
- OpenAI publishers and developers FAQ: https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- OpenAI, Businesses in ChatGPT (10 Nov 2026): https://openai.com/index/introducing-businesses-chatgpt/ ; coverage: https://venturebeat.com/technology/openai-lets-you-claim-your-business-in-chatgpt-and-set-up-a-custom-agentic-ai-customer-sales-rep
- OpenAI, testing ads in ChatGPT (9 Feb 2026, updated to Aug 2026): https://openai.com/index/testing-ads-in-chatgpt/
- OpenAI, powering product discovery in ChatGPT (24 Mar 2026): https://openai.com/index/powering-product-discovery-in-chatgpt/
- GPT-5.5 cutoff report (eWeek): https://www.eweek.com/news/gpt-5-6-openai-coding-agent-rumors-neuron/
- Google, Optimizing for generative AI features (15 May 2026): https://developers.google.com/search/docs/fundamentals/ai-optimization-guide ; coverage: https://www.seroundtable.com/google-optimize-generative-ai-mythbusting-41335.html
- Google, site reputation policy update (Aug 2026): https://developers.google.com/search/blog/2026/08/update-site-reputation-policy
- Google September 2026 spam update coverage: https://seroundtable.com/google-september-2026-spam-update-done-42235.html
- Bing Webmaster Tools AI Performance (Feb 2026): https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview ; June 2026 update: https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare
- FTC fake reviews rule (Aug 2024): https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials

Risk and community enforcement
- Reddit crackdown on AI marketing slop (6 Jul 2026): https://thenextweb.com/news/reddit-ai-marketing-slop-geo-crackdown
- eMarketer, Reddit GEO crackdown: https://www.emarketer.com/content/reddit-geo-crackdown-could-raise-stakes-ai-visibility-strategies

Buyer voice
- Digiday, marketers question AI visibility tools (1 May 2026): https://digiday.com/marketing/marketers-question-expensive-ai-visibility-tools-as-inconsistent-results-fuel-skepticism/
- AirOps compilation of Profound reviews (competitor): https://www.airops.com/blog/profound-reviews
- AirOps compilation of Peec reviews (competitor): https://www.airops.com/blog/peec-ai-reviews
- G2 Peec AI reviews: https://www.g2.com/products/peec-ai/reviews
- G2 Profound reviews: https://www.g2.com/products/profound/reviews
- G2 AirOps reviews: https://www.g2.com/products/airops/reviews
- PhantomRank on Product Hunt: https://www.producthunt.com/p/phantomrank/what-s-broken-with-today-s-ai-visibility-tools
- Practical Ecommerce, AI visibility scores are useless (6 Jul 2026): https://www.practicalecommerce.com/ai-visibility-scores-are-useless
- SEJ, are LLM visibility trackers worth it? (15 Oct 2025): https://www.searchenginejournal.com/are-llm-visibility-trackers-worth-it/558298/
- Rankability, Semrush AI toolkit review: https://www.rankability.com/blog/semrush-ai-toolkit-review/
- Writesonic, Profound vs Writesonic actions (competitor): https://writesonic.com/blog/profound-vs-writesonic-actions
- SE Ranking, Profound review: https://visible.seranking.com/?p=3805
- Profound help, agents overview: https://help.tryprofound.com/articles/9762251986-agents-overview
- Derivatex, AthenaHQ pricing and credits (competitor commentary): https://derivatex.agency/blog/athenahq-pricing/
- ZipTie, Otterly alternatives: https://ziptie.dev/?p=1311
- Hackernoon, why most GEO tools fail: https://hackernoon.com/why-most-geo-tools-fail-at-ai-search-visibility-and-what-actually-works
- Trustmary, AI search visibility tools: https://trustmary.com/blog/best-ai-search-visibility-tools/
- Airefs, AI search tools and done-for-you pricing (vendor): https://getairefs.com/blog/40-best-ai-search-tools-2026/
