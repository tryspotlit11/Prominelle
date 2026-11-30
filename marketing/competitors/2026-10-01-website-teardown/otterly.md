# Otterly.AI — website teardown (1 Oct 2026)

_Scope: the public marketing website of otterly.ai and its satellite sites (blog, free tools, benchmarks, marketplace, research hub), not the app (the app was covered in [otterly-vs-trakkr-teardown.md](../otterly-vs-trakkr-teardown.md)). **Method and a limit to know:** otterly.ai, benchmark.otterly.ai and insights.otterly.ai answer automated visits with a SiteGround anti-bot challenge (`/.well-known/sgcaptcha/`). We did not try to get past it. Instead, main-site pages were studied from their latest **Wayback Machine captures** (12 May to 27 Sep 2026; homepage 20 Sep, pricing 25 Sep), with live Otterly hosts blocked inside the browser so the challenge was never triggered. The free tools on geo.otterly.ai (no challenge) were probed live on 1 Oct 2026. Some third-party pieces did not load inside the archive (webfont on some captures, charts, a few logo images, the testimonial wall, calendar and form embeds); design values below come from the archived CSS, not only from screenshots. Nothing was submitted, no account was created, no cookie banner was accepted. Marketing copy is paraphrased; a few short exact phrases are in quotes. Navigation labels, page names, prices, counts and design values are recorded exactly. Screenshots: [`marketing/competitors/screenshots/otterly/website-2026-10-01/`](../screenshots/otterly/website-2026-10-01/) (hero, Features and Resources menus, pricing top, a live free-tool result, the research report; the homepage hero capture shows a fallback font instead of Bricolage Grotesque because the webfont did not load in that archive copy; the Solutions menu has only 2 items and was not saved)._

## 1. Snapshot

| Item | Finding |
|---|---|
| Positioning (paraphrased) | Otterly now calls itself a "Content Intelligence Platform for AI Search": it shows where your brand is mentioned and your website is cited in AI answers (ChatGPT, Google AI Overviews, AI Mode, Gemini, Perplexity, Copilot, Claude), then helps you research prompts, audit content and optimize. The hero is a pun on the brand name ("We otter know" …). |
| Shift since August | The August teardown framed Otterly as "AI search monitoring". The site now sells three pillars (Prompt Research, AI Search Analytics, AI Search Optimization) plus newer add-ons: Agent Analytics (AI bot traffic), ChatGPT Ads Tracking, MCP and API. |
| Who it targets | Marketing, SEO and content teams at SMEs and mid-market brands (Lite and Standard), agencies (Premium + Agency Partner program), enterprise (custom). Logo walls show Roche, Opera, BenQ, Yamaha, Avis Budget Group, Publicis Sapient, MSF, IQVIA, Visma, Check24, F-Secure and others. |
| Business model | Self-serve SaaS. **7-day free trial, no credit card** (14 days if you book a demo). Monthly or annual (15% off). Price is set by the number of tracked prompts; extra engines and prompt packs are add-ons. Enterprise is "Talk to us". Agencies subscribe first, then apply for partner benefits. |
| Cheapest paid entry | **Lite: $29/month** ($25/month billed annually) for 15 prompts, 4 engines, daily tracking, unlimited seats. |
| Theme | Light. White canvas, brand pink `#e40072` with a purple `#7928ca` accent, big pink gradient bands behind the product shot, mid-page CTA and footer. |
| Stack | Main site: **Webflow**, built from **Relume** components (Client-First class names like `navbar2_component`), behind a SiteGround nginx proxy with the anti-bot challenge. Blog: **WordPress** at `/blog` (Site Kit by Google) with its own theme. Benchmarks: a legacy "Otterly.AI Ranking App" at `/ranking` and `benchmark.otterly.ai`. Marketplace and the alternatives hub: separate static builds. Free tools: an app on Heroku (`geo.otterly.ai`). Help center (`help.otterly.ai`) and API docs (`docs.otterly.ai`) behind Cloudflare. Scripts seen: GSAP 3.12, jQuery 3.5, ApexCharts, Popper, Phosphor icons, Google Tag Manager, Meta pixel. |
| Scale signals (their claims) | "40,000+ marketing pros" (also "30,000+" on other pages), G2 4.8/5, Gartner Cool Vendor 2025 (AI in Marketing), founders with earlier exits (About page). |

Overall impression:
- **A content and SEO machine first.** About 4,400 indexable URLs, 85% of them programmatic industry benchmark pages, plus 124+ blog posts built around weekly "GEO experiments", 7 free tools, 9 comparison pages, a 105-item workflow marketplace, a guide, an email course and a flagship data report. Reach comes from breadth.
- **The homepage itself is good.** A memorable pun headline, rating and Gartner proof right under the buttons, and a **clickable HTML copy of the real dashboard** in the first scroll. Proof appears in half of the sections.
- **Not consistently premium.** Six different visual systems across the main site and subdomains, plain text dropdowns, 4px corners and flat cards, plus many contradictions and typos (7 vs 14-day trial, 30k vs 40k users, 4.8 vs 4.9 rating, a broken footer link). It reads like a fast growth team, not a luxury brand.

## 2. Site map and page count

**Declared sitemap:** robots.txt (archived 6 May 2026) points only to `www.otterly.ai/sitemap.xml`, an index with two child sitemaps: the main site (**42 URLs**, hand-grouped with comments) and the WordPress blog (**124 posts** + index + 18 categories + 6 authors). That is **191 declared URLs**. On top of that sit undeclared or newer estates, which bring the total to **about 4,400 URLs**. The live sitemap could not be read (anti-bot challenge), so counts come from the latest archived copies (dates in the table).

| Section | Count | What it is for | Type |
|---|---|---|---|
| Core commercial: `/`, `/pricing`, `/features`, `/demo` | 4 | Conversion | Hand-built |
| Product and lead-magnet pages: `/ai-search-monitoring-semrush-app/`, `/ai-search-referral/`, `/geo-tools`, `/ai-visibility-checker`, `/agents-analytics`, `/search` | 6 | Product, integrations, free resources | Hand-built |
| Feature pages `/features/<name>`: prompt-research, ai-search-analytics, ai-search-optimization, agent-analytics, chatgpt-ads-tracking, mcp (+ overview) | 7 | One SEO page per feature (new since May, seen Aug–Sep) | Template |
| Audience pages: `/agencies`, `/marketing-teams`, `/agencies-ai-search-monitoring`, `/enterprise-ai-search-visibility-tool` | 4 | Solutions | Hand-built |
| "Best tool for X" keyword pages: `/best-ai-search-analytics-tool-for-seo-teams`, `/ai-search-analytics-tool-leader`, `/best-geo-and-ai-visibility-platforms-compared-2026/` | 3 | Rank for "best AI search tool" queries | SEO landing |
| Education and lead magnets: `/geo-guide/`, `/geo-email-course/`, `/promptcalc/` | 3 | Email capture and sizing | Lead magnet |
| Alternatives hub + `otterly-vs-*` pages (Semrush, Profound, ScrunchAI, PeecAI, Rankscale, Writesonic, Conductor AI, Promptwatch; the hub also shows HubSpot AEO) | 1 + 8 (hub lists 9) | Comparison SEO | Template |
| Case studies: `/case-studies` + 2 dedicated stories (Videoloft, Instant); the other stories live as blog posts | 3 | Proof | Mixed |
| Company and partners: `/about`, `/agency-partners`, `/technology-partners`, `/ambassadors`, `/careers` | 5 | Trust, partner programs | Hand-built |
| Support and legal: `/helpcenter`, `/security`, `/privacy`, `/terms`, `/imprint` | 5 | Hygiene | Hand-built |
| Newer main-site pages seen in the archive (Jun–Sep 2026): `/mcp`, `/llm-info`, `/innovation`, `/enterprise-demo`, `/referral`, `/onboarding`, `/tetris` | 7+ | AI-facing info, demo routes, referral, easter egg | Hand-built |
| Blog (WordPress) `/blog/<slug>` | 124 posts, 18 categories, 6 authors | Content engine: GEO experiments, studies, guides, case stories, "best tools" lists, podcast, team posts | CMS |
| `/ranking/<id>/[c-REGION/]<industry>` (sitemap archived 8 Apr 2026) | **3,732** = 622 industries × 6 (global, US, UK, EU, AUS, APAC) | "Most visible brands on AI search" per industry | Programmatic |
| `benchmark.otterly.ai/dir/<id>/<industry>` | ~689 industry links on the index | Same benchmark data on a newer host | Programmatic |
| `/marketplace/<slug>` | 105 items (70 prompts, 19 tools, 9 agents, 7 resources) | Library of GEO workflows; each item is a page with a view count | Programmatic-ish |
| `geo.otterly.ai/geo/<tool>` | 7 tools + shareable result URLs | Free tools | App |
| `insights.otterly.ai` | Not checked | Research hub: industry reports, AI news | CMS |
| `/dirlinks/<id>/<tool>` (sitemap archived Aug 2025) | 408 | Legacy AI-tool directory from Otterly's earlier life; still linked as "AI Tool Directory" in the blog footer; live status not checked | Legacy |
| `help.otterly.ai` (with zh-cn, ja, hi locales), `docs.otterly.ai` | Many | Help center, public API docs | Docs |

Content engines, in order of scale:
1. **Programmatic industry benchmarks**: 622 industries × 6 regions. Each page is a top-10 list of brands with a "visibility %" (see §6).
2. **GEO Experiments blog**: weekly "we tested X" posts with numbers, plus a public experimentation sheet. 67 of 124 posts were updated in 2026; about 1–2 new posts a week in September.
3. **Free tools subdomain** with shareable results and usage counters.
4. **Marketplace** of 105 prompts, agents and tools, filterable, with view counts and a "Get featured" option.
5. **Comparison and "best tool for" pages**, plus FAQ schema on the homepage (10 Q&As).
6. **Flagship research report** (The AI Search Index, August 2026) on insights.otterly.ai.
7. **AI-facing assets**: `/llms.txt`, an `/llm-info` page written for AI assistants, and "Ask AI about us" buttons in the footer.

## 3. Header

- **Announcement bar:** none (20 Sep 2026 capture).
- **Logo:** otter-head mascot icon + "Otterly.AI" wordmark with ".AI" in pink, left.
- **Top level, in order:** Features ▾ · Solutions ▾ · Resources ▾ · Pricing · Get a demo (a plain text link, not a button).
- **Right side:** "Log In" (white, outlined) + "Start Free Trial" (filled pink). Both stay on every main-site page.
- **Behaviour:** white bar, 64px tall, 1px light-grey border (`#f0f0f0`). **Not sticky** (it scrolls away; no scrolled shot shows it) and not transparent. Three-column grid: logo left, links centred, buttons right; nav container 75rem. Links are Inter 14px / 500.
- **Menus:** there are **no mega menus**. All three are plain single-column dropdowns (Relume "Navbar 2" on Webflow), opened on hover: a white box, 1px black border, 4px radius, about 180–240px wide, text-only links (no icons, no descriptions, no featured card). On the archive they were opened by adding Webflow's own open class, so the look matches a real hover.

**Features ▾** (8 items; Otterly gives no descriptions, the right column is our note on the destination)

| Item | Goes to | What it is (our note) |
|---|---|---|
| Feature Overview | `/features` | All features on one page |
| Prompt Research | `/features/prompt-research` | Find the prompts buyers ask AI |
| AI Search Analytics | `/features/ai-search-analytics` | Mentions, citations, share of voice tracking |
| AI Search Optimization | `/features/ai-search-optimization` | Recommendations and GEO audit |
| Agent Analytics | `/features/agent-analytics` | AI crawler and agent traffic on your site |
| ChatGPT Ads Tracking | `/features/chatgpt-ads-tracking` | Which citations inside ChatGPT are paid ads |
| MCP | `/features/mcp` | Use Otterly data inside Claude or ChatGPT |
| API | docs.otterly.ai | Public API docs |

**Solutions ▾** (2 items): For Agencies (`/agencies`) · For Marketing Teams (`/marketing-teams`).

**Resources ▾** (12 items, one flat list that mixes resources, company and partner pages)

| Item | Goes to |
|---|---|
| Blog | `/blog/` (WordPress, different header) |
| Help Center | help.otterly.ai |
| API Documentation | docs.otterly.ai |
| Marketplace | `/marketplace/` (separate build, different header) |
| Contact Us | `/about#contact` (no contact page) |
| Agency Partners | `/agency-partners` |
| Technology Partners | `/technology-partners` |
| Case Studies | `/case-studies` |
| Industry Reports | insights.otterly.ai |
| Ambassadors | `/ambassadors` |
| Optimize for AI Search (Guide) | `/geo-guide/` |
| Free GEO Tools | `/geo-tools/` |

- **Mobile menu (from the CSS only; a 390×844 homepage screenshot was not checked because the archived mobile render lost its styles):** collapses at 991px and below into a hamburger; the menu opens as a full-width panel with a bottom border; links grow to 18px; dropdowns expand inline like accordions; Log In / Start Free Trial sit inside the panel.
- **Satellite headers differ:** the blog and benchmark pages use an older floating white pill header (Home, Features, Pricing, About, Blog, Optimize for AI Search Guide, Sign in, pink "TRY NOW" pill). The marketplace uses a breadcrumb header ("Otterly.AI / Marketplace", Blog, Free GEO Tools, Get featured, Log in, Start free trial). The alternatives hub has only a logo and "Try for Free →". The tools app has a left sidebar. A visitor sees five different headers.

## 4. Footer

Layout: a pink gradient band (`#e40072` → `#b01254`, faint grid lines) with a white CTA card on top, then four columns and a bottom bar.

| Column | Links in order |
|---|---|
| Brand | White logo · "Ask AI about us" + 5 icons (ChatGPT, Claude, Perplexity, Gemini, Copilot) |
| Company | About Us · Contact Us · Get a Demo · Ambassadors · Referral program · Careers · Blog |
| Free GEO Tools | AI keyword research · AI Referral Traffic · Query Fan Out · GEO Content Check · AI Crawler Simulation · All Free GEO Tools |
| Resources | Industry benchmarks · GEO Email Course · Free GEO Guide · What is GEO? · Best AI Search Monitoring Tool for Agencies · Best AI Search Monitoring Tool for Marketing Teams · Enterprise AI Search Visibility Tool · Best AI Search Analytics Tool for SEO Teams · Alternatives to ai search monitoring solutions · "Experiments" dropdown (Discover Our Weekly GEO Experiments · Hey, AI, learn about us · LLMs.txt · GEO Tool Alternatives) |
| Bottom bar | © 2026 OtterlyAI · "You made it to the footer. Reward: Tetris" · Privacy Policy · Terms of Use · Security · Imprint |

Extras worth noting:
- **CTA card above the columns** on every page: pun headline ("It's Otterly Awesome."), a one-line list of engines, "Try for Free".
- **"Ask AI about us":** each icon opens ChatGPT, Claude or Perplexity with a pre-written question asking how OtterlyAI helps track mentions, citations and share of voice, with its newest features in a comparison table. Gemini and Copilot (no query parameter) show a small toast instead. Cheap, AI-native, and a GEO tactic in itself.
- **SEO keyword links** ("Best AI Search Monitoring Tool for …") sit in the footer to pass internal links to those landing pages.
- **Easter egg:** a playable Tetris page as a "reward" for reaching the footer.
- **Bug:** the "AI Crawler Simulation" link points to the landing-page-creator tool.

## 5. Homepage

Capture of 20 Sep 2026. About 8,000px tall at 1440 wide in the archive render (the testimonial wall and some images did not load, so the live page is longer), about 2,500 words including FAQ answers and reviews, 12 sections.

| # | Purpose | Headline formula (paraphrase) | Supporting content | Visual type | CTA |
|---|---|---|---|---|---|
| 1 | Hero | Brand pun + promise: we know where your brand appears in AI search ("your brand" in a pink gradient) | 3 pillar chips above the H1 (Prompt Research, AI Search Analytics, AI Search Optimization); sub-line: get mentioned and cited on 6 named engines, "It's otterly simple." | Centred display type, 80px | Book a Demo (secondary) + Start Free Trial (primary); proof row: G2 stars 4.8/5 · Gartner Cool Vendor |
| 2 | Show the product | None, the product is the message | Pink gradient band holding a **hand-built, clickable HTML replica** of the Brand Report: Adidas vs Nike, HOKA, ASICS; working filters for date range, tags (branded, non-branded, funnel), 7 engines, country, "Me + top 5 competitors"; coverage-over-time chart, brand mentions, average position, "report based on 200 prompts" | Interactive UI replica | — |
| 3 | Social proof | Trusted by 40,000+ marketing pros | Dashed-line logo grid: top row is 4 case-study cells (Bacula, Chatarmin demos up 1% → 10%, Instant, Stella Rising), then about 16 customer logos | Logo wall + story teasers | Read Full Story → (×4) |
| 4 | Before / after | "From this" (a pain quote: no idea how to show up in ChatGPT) → "To this" (named customer: 2x visibility and traffic) | Handwritten accent font for the labels; customer photo, name and role | Quote cards + AI-style illustration of a stressed marketer | — |
| 5 | Mid CTA band | Question: does AI recommend you? | Sentence listing the 7 engines, each with its icon | Full-width pink gradient band | Watch Video (YouTube lightbox) + Start for Free → |
| 6 | Platform overview | Otterly is the content intelligence platform for AI search | 5-item accordion: AI Prompt Research, AI Search Analytics, Content Audit, GEO Optimization, Multi-AI engine coverage (1–2 lines each); turns into tabs on mobile | Accordion + product image | — |
| 7 | Buyer questions | What marketing pros asked before signing up | Bento grid of 5 cards, each titled with a buyer question (Will AI crawl and cite my content? Is AI recommending us or competitors? What does AI get asked about our industry? …) and answered with a feature | Bento cards, one with a product table image | — |
| 8 | Recognition | A witty line about being impossible to ignore + Gartner Cool Vendor 2025 | Award marquee: G2 "Loved by users", Tekpon Top SEO Software Q4 2025, G2 High Performer in AEO, OMR Top Rated GEO tool, OMR Leader in AI Search Optimization | Navy banner + scrolling badges | Read Press Release → |
| 9 | Thought leadership | We ran dozens of GEO experiments; here is what we learned | 4 blog cards (Markdown vs HTML, does schema matter, sentiment tracking, top voices) | Article cards | View all articles |
| 10 | Testimonials | What users say about Otterly | 44 short reviews with name and role (one even mentions their own brand not ranking) | Review wall (did not render in the archive) | — |
| 11 | FAQ | Frequently Asked Questions | 12 questions: what is it, free trial (7 days, no card), LLM monitoring vs AI search monitoring, why results differ from a manual search, benefits, how to start (from $29), how to track mentions, best tools, what an AI visibility tracker is and how it works, API | Title left, accordion right | — |
| 12 | Final CTA + footer | Start optimizing for AI search, "It's Otterly Awesome." | Engines line | White card on pink band | Try for Free |

**Hero analysis.** The pun is memorable but says little on its own; the sub-line does the real work (the job, mention + citation, and the 6 engine names). Two buttons side by side with the trial as the primary, then one line of proof (G2 rating + Gartner) directly under them. The three chips above the H1 preview the product pillars and match the Features menu. The strongest move is section 2: real product UI in the first scroll, built in HTML so it is crisp, fast and clickable rather than a screenshot or video.

**Social-proof placement.** Proof appears in 6 of 12 sections: hero rating row → logo wall with outcome teasers (3) → before/after quote (4) → Gartner + award marquee (8) → 44 reviews (10) → FAQ claims about user numbers and awards (11). Outcome numbers (1% → 10% of demos, 2x traffic) sit next to the logos, which makes the wall feel earned.

**How they show the product.** The coded dashboard replica (section 2), a product table image inside the bento (7), a YouTube demo video behind "Watch Video", and charts on feature and agency pages. The replica uses real brand names (Adidas, Nike) as sample data, without a "sample" label.

## 6. Key page templates

**Pricing** (`/pricing`, capture 25 Sep 2026)
- Section order: eyebrow ("pick your plan, start tracking today") + H1 "Pricing of OtterlyAI" → 5 logos → Monthly / Annually toggle with a "15% off" tag → 4 plan cards → 4 "Includes" cards → "need help choosing?" links to a prompt calculator and a pricing calculator → Agency box → Add-ons tables → 11-logo wall → FAQ (6) → "Still have questions?" contact → final CTA.

| Plan | Monthly | Annual (per month) | Prompts | Key extras |
|---|---|---|---|---|
| Lite | **$29** | $25 | 15 | 4 engines (ChatGPT, Google AI Overviews, Perplexity, MS Copilot), daily tracking, unlimited seats, ChatGPT Ads Tracking, 1 workspace, 3 recommendations/week, 1,000 GEO audits/month, group onboarding |
| Standard ("Most Popular") | **$189** | $160 | 100 | + API, MCP, Agent Analytics, unlimited workspaces and recommendations, Looker Studio connector, 5,000 GEO URL audits, 2,000 API + 2,000 MCP requests, 200k agent events/month |
| Premium | **$489** | $422 | 400 | + 10,000 audits, 5,000 API + 5,000 MCP requests, 1M agent events/month, personal onboarding |
| Enterprise | Custom ("Talk to us") | — | from 1,000 | + customizable prompt tracking, SSO, custom payment and terms, quarterly GEO health check, dedicated CSM |

- **Add-ons:** +100 prompts $99/month or $1,020/year (Standard and Premium only; Standard can add at most 300 before being moved to Premium). Extra engines priced per tier: Google AI Mode and Gemini $9 / $59 / $149 per month (Lite / Standard / Premium), Claude $29 / $109 / $439 per month; annual versions $93–$4,400.
- **Agency box:** partners get 150 prompts on Standard (vs 100) and 500 on Premium (vs 400), unlimited workspaces, "Pitch Workspaces" to audit prospects before they sign, branded Looker Studio reports, co-marketing, one invoice. You subscribe first, then apply.
- **No full comparison matrix:** each plan repeats a long "Includes" list instead (about 13–16 lines per card, mostly identical).
- **FAQ (6):** monthly/annual, free trial, how to cancel, payment methods (cards), hidden fees (none; no OpenAI subscription needed), how many prompts you need (links the calculator).
- What works: one simple pricing unit (prompts) with a calculator; a clear "Most Popular" card; a transparent add-on table; agencies addressed inside pricing. Weak spots: the trial length is not stated on the pricing page, lists are repetitive, and extra engines get expensive fast on higher tiers.

**Feature page** (`/features/prompt-research`, capture 1 Sep 2026)
- Order: hero (keyword + colon + benefit H1, e.g. "AI Prompt Research Tool: discover what buyers ask AI"; a bold 5-word problem lead-in, then one explaining sentence; Watch Video + Start Free Trial; rating row) → "What is AI Prompt Research?" definition with 4 bullets + visual → "What makes it different" grid of 6 cards (built for AI not Google, prompts from a brand entity check, fan-out included, 65+ countries, an estimated intent score because OpenAI shares no volumes, Search Console workflow) → "Trusted by 40,000+" logos + 3 stat tiles (7 engines, 65+ countries and languages, 8x citation growth in 12 months with an asterisk) + testimonial carousel → Related features (6 cards, "Learn more") → pink CTA (Book a Demo + "Start Your Free 14-Day Trial →") → Real results (4 story cells) → FAQ (3) → final CTA.
- What works: an SEO definition block, a differentiation grid, and strong cross-linking. Two CTA blocks back to back near the end feel heavy.

**Solutions page** (`/agencies`, capture 23 Aug 2026; older template)
- Order: hero (H1 paraphrase: turn our AI-search insights into GEO services your clients love; CTAs "Apply to become a partner" + "Book a demo") → agency logo wall (14) → problem question (are clients asking how they show up in ChatGPT?) → engines covered → "Why us" copy + chart → "Are your services ready for AI search?" with a Gartner traffic-decline stat and a vertical timeline of partner benefits (Amplified Exposure, Co-Selling & Marketing, Early Access to Insights, Simple Onboarding) → "Launch GEO services clients will pay for" → Gartner block → **With vs Without OtterlyAI** comparison table → featured agency-founder quote → Read / Watch / Learn resource cards → Apply form beside stock 3D abstract art → agency FAQ → contact + final CTA.
- Visually different from the homepage (pink headings, black-bordered cards, stock art), so the site feels stitched together.

**Customer story** (`/case-studies` index, capture 23 Aug 2026; `/instant-geo-case-study`, capture 12 May 2026)
- Index: eyebrow + H1 (GEO case studies and AI search success stories) → "Try OtterlyAI for free" + "Get your brand featured" → logos → 9 story cards, each with a segment label (B2B SaaS, Agency, Enterprise), an outcome headline ("10% of Demos from ChatGPT", 30% more inbound leads, 8x more citations, 500% more ChatGPT sessions), a one-line summary and "Watch Video" or "Read full story" → big quote → 5-star review wall → "Scrapbook" culture section → final CTA.
- Story page: outcome H1 ("Instant Commerce doubles AI search traffic with OtterlyAI") → about the customer → challenge (🚨) → from zero visibility to growth → pull quote → why Otterly (their SEO suite's GEO features were inaccurate and updated less often) → implementation and daily use → 📈 results → CTA ("Try OtterlyAI free for 14 days"). Three of the four homepage stories are blog posts, so story layouts vary.

**Blog** (WordPress, captures 20 Sep and 13 Sep 2026)
- Index: floating pill header, 2-column cards with designed cover images, purple category pill, title, date, excerpt, red "READ MORE"; one very long list (about 33,000px). September titles are data-first: tracking 252,407 AI answers across seven engines, a 17-industry citation index, 610 sliced videos and 3.4x citations.
- Post ("GEO Experiment: Markdown vs HTML, which format do AI crawlers prefer?", about 2,700 words): title card + designed cover, author, "last updated" date, category pill → intro → Key Findings (TL;DR) in 3 columns → why it matters → scope → method in 4 steps → results per test → what it means → "the honest version" playbook → closing question → related posts. The product CTA is weak (header "TRY NOW" and inline links only).

**Free tools** (`geo.otterly.ai`, live 1 Oct 2026; hub `/geo-tools/`, capture 1 Sep 2026)
- Tool template: an app shell with a left sidebar grouped as AI PROMPT RESEARCH (Simple, Advanced, Query Fan Out), CRAWLABILITY (AI crawler simulation), GEO AUDIT (GEO content check), GEO CONTENT (Content Creator, Landing page Creator), then "Back to Otterly.AI" → one form card (input + options + a pink "Start … →" button) → a live counter ("Used 21,507 times and counting" on Fan-Out) → a "How it works" + "What is …" text block → one text link to OtterlyAI → small footer → chat bubble.
- Result page (a public shared fan-out result): summary tiles (query, mode, expanded queries, target count, status), engine tabs (Google AI Mode, AI Overview, ChatGPT), "Export all prompts", "New query fan-out", then a table (query, type, user intent, reasoning). **No email gate** on the shared result and **no product CTA** beyond the text link.
- Tool meta descriptions use a sharp problem hook first: "There's no Keyword Planner for ChatGPT." / "Robots.txt checkers miss server-level blocks."
- Hub page: H1 "Free GEO tools & resources" (italic word + gradient word) → Start Free Trial + rating row → 5 groups of cards, each card with a pink line icon, title, one line and a pink button: Education (7-step email course, Free GEO Guide), Prompt Research (Simulate Query Fan-Out, Prompt Calculator, CustomGPT for basic prompt research, AI Prompt Research), Content Optimization (GEO content score, AI crawlability, "Your GEO agent" CustomGPT), Referral traffic (GA4 / Looker Studio template), Benchmarks (industry benchmarks, AI Brand Authority Check) → logos + 3 stat tiles + testimonial → final CTA.

Full catalogue of free tools and lead magnets:

| Asset | Where | Gate | Hand-off to product |
|---|---|---|---|
| AI Prompt Research (simple / advanced; from a brand, SEO keywords or a website) | geo.otterly.ai | None seen on the start screen | Text link |
| Query Fan-Out (AI Overview, AI Mode, ChatGPT modes) | geo.otterly.ai | None on shared results; export button | Text link |
| AI Crawler Simulation (sends real requests as GPTBot, ChatGPT-User, OAI-SearchBot, Googlebot, GoogleOther, ClaudeBot, PerplexityBot …) | geo.otterly.ai | Not checked (we did not submit forms) | Text link |
| GEO Content Check (URL or pasted text, output in 40+ languages) | geo.otterly.ai | Not checked | Text link |
| Content Creator, Landing page Creator | geo.otterly.ai | Not checked | Text link |
| Prompt Calculator: countries × languages × categories × depth (basic 50 or extensive 100 prompts per category) | `/promptcalc/` | None | Linked from pricing FAQ |
| AI Search Referral Traffic ("free report": GA4 / Looker Studio template) | `/ai-search-referral/` | Embedded form (probably email; not checked) | "Try now yourself" + Sign up now |
| 2 CustomGPTs (basic prompt research bot, "Your GEO agent") | ChatGPT | ChatGPT account | — |
| AI Brand Authority Check | from the hub | Not checked | — |
| Industry benchmarks (622 industries × 6 regions) | `/ranking`, benchmark.otterly.ai | None | "TRY FOR FREE" band |
| GEO Guide ("70-pages") | `/geo-guide/` | Embedded form (blank in the archive; probably email, not checked) | Guide text on the page + CTAs |
| GEO Email Course (7 steps, promises to teach ranking #1 on ChatGPT) | `/geo-email-course` | Embedded form (probably email, not checked) | Sign up now |
| GEO Experimentation Sheet | blog | None | — |
| Marketplace (105 prompts, agents, tools) | `/marketplace/` | Browse free | "Start free trial" in header |
| The AI Search Index report | insights.otterly.ai | Charts and whitepaper download | "See this for your own brand" |

**Programmatic benchmark** (`benchmark.otterly.ai/dir/`, capture 31 Aug 2026; detail pages from search snippets)
- Index: H1 "Brand visibility benchmark in global AI-searches and LLMs (ChatGPT)" → about 120 groups titled "Most visible brands in <industry>" in 3 columns, linking about 689 sub-industries → a short pink band ("Why marketers love OtterlyAI … TRY FOR FREE") → legacy footer. Different design (Open Sans, floating pill header, cookie bar) and a title bug ("(SaaS) (SaaS)").
- Detail page (per search snippets): "<Industry> – most visible brands on AI search ChatGPT – by Otterly.AI", a ranked top-10 with one visibility % per brand, plus region variants. The figures look rounded (95, 90, 88, 85 …), no method shows in the snippets, and Otterly lists itself 6th in its own "AI search monitoring" category.

**Comparison hub** (`/alternatives/`, capture 5 Aug 2026)
- A badge ("#1 GEO Platform – Gartner Cool Vendor 2025") → H1 claiming to be the best alternative to every GEO tool → Start Free Trial + Book a Demo → agency names as text logos → 9 "OTTERLYAI VS <name>" cards, each with a one-line jab, pink "win" chips (e.g. "$16/mo cheaper", "Unlimited workspaces") and a grey chip naming the rival's limit, "See full comparison →" → "Why OtterlyAI wins" 6 emoji cards (GEO-native, actionable, built for agencies, accessible pricing, **real web-scraped data**, Gartner) → at-a-glance block → CTA.

**Research report** (insights.otterly.ai, capture 9 Sep 2026): a dateline pill (index · industry report · August 2026) → H1 (the 100 most visible brands in AI search) → one-paragraph summary with the headline finding → byline with the sample (5.85M citations, 1,750 tracked prompts, United States, 2 Jul – 16 Aug 2026) → "Show me" industry picker → numbered contents → 5 KPI tiles → a filterable table (engine, industry, rows) with per-engine columns and "Download CSV" → chapters → Methodology → "See this for your own brand". Poppins headings. **The most premium page Otterly has.**

**Demo and contact** (`/demo`, capture 27 Sep 2026): eyebrow + H1 "Get a Demo of OtterlyAI" → 5 logos → left: "You can choose" → book a personal demo (45 minutes, English, German on request) + a "special benefit" of 7 extra trial days (14 total) + "Schedule a demo now"; right: a calendar embed in a thick pink frame → logo wall with story cells → testimonial → final CTA ("7-Day Free Trial – Full Access, No Credit Card Required", "Missing out is otter madness!"). The meta description says a 30-minute call. There is **no contact form page**: "Contact Us" goes to an email address (hello@otterly.ai) on About. A separate `/enterprise-demo` exists.

**About** (`/about`, capture 1 Sep 2026): H1 "We are OtterlyAI" + Learn More / Try OtterlyAI → founding story beside a team photo in a pink-to-purple frame with paw prints → 3 founders with roles, past exits and LinkedIn icons → hiring → original idea and product launch story → "leader in AI search analytics" → Get in touch (email) → final CTA.

## 7. Copywriting system

**Headline formulas**

| Formula | Example (paraphrased unless quoted) | Where |
|---|---|---|
| Brand pun + promise | "We otter know" where your brand shows up; refrain "It's Otterly Awesome." on every final CTA; "It's otterly simple."; "Missing out is otter madness!" | Home, all footers, demo |
| Keyword: benefit | "<Feature> Tool: discover what your buyers ask AI search"; GEO case studies and AI search success stories | Feature pages, title tags |
| Buyer-anxiety question | "Do you know if AI is recommending you?"; bento cards titled with real pre-purchase questions | Home |
| Outcome number | "10% of Demos from ChatGPT"; 8x more citations in 12 months; doubles AI search traffic | Case cards, story H1s |
| "We measured / we tested" | We measured how stable citations are across 252,407 answers; GEO experiment: A vs B, which wins? | Blog |
| Problem hook in meta copy | "There's no Keyword Planner for ChatGPT."; "Robots.txt checkers miss server-level blocks." | Tool pages |
| Superlative | best alternative to every GEO tool; "#1 rated" in the meta description | Alternatives, home meta |

- **Sub-headline pattern:** one sentence naming the job (get mentioned, get cited) + the full engine list + a short pun tag. Feature pages open with a bold 4–6 word problem statement, then one explaining sentence.
- **Positioning label:** "Content Intelligence Platform for AI Search" (homepage section 6), a category name they are trying to own.
- **CTA labels and frequency:** homepage conversion CTAs: Start Free Trial ×2 (header, hero), Book a Demo / Get a demo ×3 (nav, hero, footer), Start for Free → ×1 (mid band), Try for Free ×1 (final). Content CTAs: Read Full Story → ×4, Read more → ×4, View all articles, Watch Video, Read Press Release →. The same action has at least 8 labels across the site (Start Free Trial, Start for Free, Try for Free, Sign up now, Try OtterlyAI, Try now yourself, TRY NOW, Start Your Free 14-Day Trial).
- **Tone:** friendly, playful, confident; sometimes salesy ("#1", "best"). The otter persona appears everywhere (puns, paw prints, "paws on the keyboard", an otter astronaut on the guide cover).
- **Jargon level:** medium-high (GEO, AEO, prompts, fan-out, citations, share of voice, MCP, agent analytics). It assumes an SEO-literate buyer but adds explainers (What is GEO?, what is an AI visibility tracker?).
- **Feature naming:** plain category names (Prompt Research, AI Search Analytics, Content Audit, Agent Analytics, ChatGPT Ads Tracking, Brand Visibility Index, Domain Ranking, Link Citations Analysis, GEO Audit, Pitch Workspaces). Easy to search for, not ownable.
- **Proof claims and how they are backed:**

| Claim | Backing seen | Consistency |
|---|---|---|
| 40,000+ marketing pros | None | "30,000+" in the homepage FAQ and on the tools hub |
| G2 4.8/5 | G2 badge | Schema markup says 4.9 from 250 ratings |
| Gartner Cool Vendor 2025 | Press-release link | Consistent |
| Award badges (G2, OMR, Tekpon) | Badge images | Consistent |
| Customer outcomes (1% → 10% demos, 2x traffic, 8x citations) | Named case studies and video interviews | Consistent; "8x" carries an asterisk with no visible footnote |
| Free trial | FAQ and demo page | 7 days (home FAQ, demo page) vs 14 days (schema, feature CTA, a story page) |

## 8. UI design system

- **Colours:** brand pink `#e40072` (`--otterly`); gradient ends `#b01254` and `#c90366`; button pink `#ff2d81` (Webflow) and `#e91f8a` (tools app); accent purple `#7928ca` (`--otterly2`) in gradients and review stars; text `#202024`, secondary text `#202024` at 60% (`#20202499`); neutrals `#eee #ccc #aaa #666 #444 #222 #111`; light-grey section backgrounds; one navy banner for the Gartner block; success `#027a48` and error `#b42318` (Relume defaults). The dashboard replica reuses Ant Design tokens from the app (32px controls, `#d9d9d9` borders, 6px radius).
- **Typography:** headings in **Bricolage Grotesque**; homepage H1 80px / weight 500 / 88px line height / normal tracking; inner-page H1s 56px / 700 (pricing, about, demo, agencies); H2 2.5rem / 500; H3 2rem / 500. Some headings set one or two words in italic (tools hub) or in a pink gradient (hero, feature pages). Body in **Inter** 16px, grey. Handwritten accents ("Just Another Hand", Caveat) for "From this / To this". Satellites use other fonts: Plus Jakarta Sans (blog, marketplace), Open Sans (benchmarks), Poppins (research report), system-ui (tools).
- **Spacing and density:** container 80rem (1280px), nav 75rem; section padding 4–6rem (64–96px); centred heroes; 3-column card grids; medium density.
- **Radius:** mostly 4px (59 of about 120 radius rules), some 2px and 8px; buttons 4px. Only the newer marketplace uses soft ~12px cards.
- **Borders and shadows:** flat. 1px borders (`#f0f0f0`, `#d9d9d9`), inset 1px outlines on buttons (pink on primary), dashed grid lines on logo walls; almost no drop shadows.
- **Imagery:** the HTML dashboard replica, product screenshots, many real customer logos, founder photos, an otter mascot, one AI-style illustration (stressed marketer surrounded by AI chat bubbles), stock 3D abstract art on the agency page, engine icons.
- **Animation and interaction:** GSAP 3.12 (award marquee, reveals), accordions, a testimonial carousel, working filter dropdowns in the replica, a YouTube lightbox. No signature motion beyond that.
- **Icons:** Phosphor (regular weight), engine logos, pink line icons on hub cards, emoji icons on the alternatives page.
- **Premium signals:** big confident display type, the live product replica, pink gradient bands, Gartner/G2 proof, a consistent brand pink.
- **What breaks the premium feel:** six visual systems (Webflow main, older agency template, alternatives static page, marketplace, legacy benchmark app, tools app), plain text dropdowns, 4px corners and flat cards that read as a template, typos ("onChatGPT", "Multi-Al", "competiors", "how's leading", "a AI"), a broken footer link, a duplicated page title, no dark mode.

## 9. Conversion and trust

- **Where CTAs repeat:** header Start Free Trial + Get a demo on every main-site page; hero (trial + demo); mid-page pink band; feature pages (Watch Video + trial at the top, demo + 14-day trial in the middle); a final "Try for Free" card above every footer. Content blocks end in Read Full Story / Read more.
- **Three parallel paths:** (1) **trial**, the main self-serve path (7 days, no card, straight to app sign-up); (2) **demo**, pushed with an incentive (+7 trial days) and a 45-minute call; (3) **free tools**, on a separate subdomain with a weak hand-off (a text link and a chat bubble). Agencies get a fourth path: apply to become a partner.
- **Lead magnets:** 70-page GEO guide, 7-step email course, experimentation sheet, prompt calculator, Looker Studio referral template, 2 CustomGPTs, industry benchmarks, marketplace, research report with downloadable charts and whitepaper.
- **Trust elements:** big-brand logos, G2 rating, Gartner Cool Vendor, award marquee, 9 case studies with outcome numbers, 44 testimonials, founders with exits on About, security page, imprint (an Austrian company), an honest FAQ answer on why results differ from your own manual search (personalisation and memory), "no extra OpenAI subscription needed", an `/llm-info` page headed "AI INSTRUCTIONS: READ THIS PAGE" that gives assistants canonical answers about Otterly.
- **Friction points:** contradictory trial length and user counts; the pricing page never states the trial length; free tools do not say what the paid product adds; too many CTA labels for one action; the header is not sticky, so the trial button disappears on long pages; agencies must pay before applying; five different headers across subdomains break orientation.

## 10. 80/20 for ReachRadar

Copy or adapt (at our scale, inside our claim boundary: simulated web-search answers, no invented logos, stats or testimonials):

1. **A clickable product window right under the hero.** Otterly's best idea is the coded dashboard replica in the first scroll. We can do it with our existing labelled sample data (`lib/demo-data.ts`, fictional brand), rendered as real HTML: 2–3 working filters (question type, competitor set, date) and one visible "Sample report, fictional brand, simulated answers" label. It shows the product faster than any copy, and stays honest.
2. **A "questions buyers ask" section.** Replace a feature list with 4–5 cards titled by real buyer questions (Is AI naming us or our competitors? Which pages does AI read about us? What should we fix first? Did the fix work?), each answered by one real product view. Very short copy, which fits the simplicity rule.
3. **Make every free tool a funnel.** Our 4 tools at `/tools` should end with a result card that offers the next step in one line ("Track this every week, free account, no card"), give each result a shareable URL, and offer an export. Add a usage counter only once the real number is meaningful (same rule as the hidden scan count, 500+).
4. **One research engine, in Otterly's experiment format.** Run the "One AI visibility check" series on `/research` as dated, small experiments: TL;DR, scope, method, results, limits, the honest takeaway. Later, one flagship report built like Otterly's AI Search Index (sample size and dates in the byline, method section, downloadable data), but only with data we really measured and clearly labelled as our simulated engine.
5. **AI-facing basics (about an hour of work).** "Ask AI about ReachRadar" deep links in the footer (ChatGPT `?q=`, Claude `new?q=`, Perplexity `search?q=`) with a neutral, factual prompt; `/llms.txt`; a plain factual "About ReachRadar for AI assistants" page. Frame it as facts, not "instructions", and never claim it changes rankings.
6. **Compare pages later, with facts.** After launch, a `/compare` hub of "ReachRadar vs X" cards using checkable facts only (free plan, price, data source, before/after proof), and stating where rivals are stronger (they read real AI apps; we simulate).
7. **One pricing unit, one label, one source of truth.** When Pro is priced, price by tracked questions with a small "how many questions do I need?" helper, state free-plan terms on the pricing page itself, use one CTA label everywhere ("Scan free"), and keep every number (copy, FAQ, schema, `llms.txt`) in one constants file so they can never disagree.

Do not copy:

1. **Inconsistent or unsourced numbers** (30k vs 40k users, 4.8 vs 4.9 rating, 7 vs 14-day trial, "8x*"). They undercut trust, break our claim boundary, and AI engines read schema and `llms.txt` too.
2. **Self-ranking programmatic pages with rounded "visibility %" and no method** (3,732 pages). For us this would mean publishing simulated numbers as if measured, and it risks thin-content penalties. If we ever publish benchmarks: real measured data only, with date, sample size and method.
3. **Many subdomains and templates.** Six visual systems (and five headers) make Otterly look less premium. Our single Next.js codebase is an advantage: one header, one footer, one design system across tools, blog and research. If we add menus, group items under labels with a short description each, not a flat 12-item list. Also skip the pun-heavy voice: it fits an otter mascot, not our dark, crisp radar brand.

## Sources

Archived pages (Wayback Machine, toolbar-free `if_` captures; live Otterly hosts blocked during rendering):

| Page | Capture |
|---|---|
| Homepage | [20 Sep 2026](https://web.archive.org/web/20260920213919/https://otterly.ai/) |
| Pricing | [25 Sep 2026](https://web.archive.org/web/20260925145229/https://otterly.ai/pricing/) |
| Feature: Prompt Research | [1 Sep 2026](https://web.archive.org/web/20260901080827/https://otterly.ai/features/prompt-research) |
| Agencies | [23 Aug 2026](https://web.archive.org/web/20260823101735/https://otterly.ai/agencies) |
| Case studies / Instant story | [23 Aug 2026](https://web.archive.org/web/20260823101733/https://otterly.ai/case-studies) / [12 May 2026](https://web.archive.org/web/20260512032231/https://otterly.ai/instant-geo-case-study) |
| About | [1 Sep 2026](https://web.archive.org/web/20260901081001/https://otterly.ai/about) |
| Blog index / post | [20 Sep 2026](https://web.archive.org/web/20260920213935/https://otterly.ai/blog/) / [13 Sep 2026](https://web.archive.org/web/20260913205756/https://otterly.ai/blog/geo-experiment-html-vs-markdown/) |
| Demo | [27 Sep 2026](https://web.archive.org/web/20260927143132/https://otterly.ai/demo) |
| Free GEO tools hub | [1 Sep 2026](https://web.archive.org/web/20260901080823/https://otterly.ai/geo-tools/) |
| GEO guide | [9 Sep 2026](https://web.archive.org/web/20260909183157/https://otterly.ai/geo-guide/) |
| Alternatives hub | [5 Aug 2026](https://web.archive.org/web/20260805140916/https://otterly.ai/alternatives/) |
| Marketplace | [1 Sep 2026](https://web.archive.org/web/20260901081002/https://otterly.ai/marketplace/) |
| Benchmark index | [31 Aug 2026](https://web.archive.org/web/20260831212406/https://benchmark.otterly.ai/dir/) |
| Research report | [9 Sep 2026](https://web.archive.org/web/20260909183116/https://insights.otterly.ai/industry-reports/) |
| LLM info / prompt calculator | [5 Aug 2026](https://web.archive.org/web/20260805140912/https://otterly.ai/llm-info/) / [1 Aug 2026](https://web.archive.org/web/20260801185904/https://otterly.ai/promptcalc/) |
| Sitemaps and robots.txt | main + blog sitemaps 5–7 May 2026; `/ranking/?action=sitemap` 8 Apr 2026; `/app/?page=dirlinks&action=sitemap` 6 Aug 2025; robots.txt 6 May 2026 |
| Webflow stylesheet | `otterlyai.webflow.shared.51523b82a.min.css` via the 20 Sep 2026 homepage capture |

Live (1 Oct 2026): [Query Fan-Out tool](https://geo.otterly.ai/geo/ai-query-fan-out/) and a [public shared result](https://geo.otterly.ai/geo/ai-query-fan-out/?result=MTA2NDE=), [AI Prompt Research](https://geo.otterly.ai/geo/ai-prompt-research/), [AI Crawler Simulation](https://geo.otterly.ai/geo/ai-crawler-simulation/), [GEO Content Check](https://geo.otterly.ai/geo/ai-content-check/).

Search snippets (for pages not archived): benchmark detail pages such as [AI search monitoring in the United States](https://otterly.ai/ranking/655/c-US/ai+search+monitoring) and [Pharmaceuticals](https://benchmark.otterly.ai/dir/159/pharmaceuticals); comparison slug [otterly-vs-peecai](https://otterly.ai/alternatives/otterly-vs-peecai/).
