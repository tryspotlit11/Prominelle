# Execution tools: who does the AI-visibility work, and how (30 Nov 2026)

Research note for the Spotlit optimisation system and agent. Public sources only. No sign-ups, no logins, no forms.

**How to read the labels**

- **O** = Observed on the vendor's own page. Seen 30 Nov 2026 unless another date is given.
- **R** = Reported by a third party (press, review site, competitor). Competitor reviews are biased, and I say so.
- **Unknown** = I looked and could not find it. I did not guess.
- `[S12]` = source number. The full list is at the end.

---

## 1. Comparison table

| Tool | What it executes | Main mechanism | Auto or approval | Price seen (Nov 2026) | Main buyer |
|---|---|---|---|---|---|
| **Outrank** | Daily SEO articles, backlinks, paid placements on other blogs, refreshes, internal links | CMS connectors (WordPress, Webflow, Shopify, Framer, Wix, Notion, Ghost, Next.js, webhook) + free hosted blog + backlink exchange network + MCP/CLI | Auto-publish by default; 7-day preview queue; exchange links placed with no per-link approval | $99/mo for 30 articles (O) | Indie founders, niche sites, small agencies |
| **Search Atlas OTTO** | Titles, meta, canonicals, schema, internal links, alt text, redirects, indexing pings, content, citation outreach | JS pixel in site head; Cloudflare Worker or DNS; CMS connectors; GitHub/Vercel/Netlify | Autopilot by default; approval mode optional; rollback | $99 to $999+/mo (O, pricing page) | SEO agencies, SMBs |
| **Relixir (Rex)** | GEO content with schema and FAQs, 30 to 60 day refreshes, technical fixes, backlink outreach, PR | "Forward-deployed" agent run by Relixir staff; integrations "powered by browser agents" | Says "autonomous" and "24/7"; approval rules not stated | Custom, after a demo (O). One listing says $2,000 (R, unverified) | B2B startups and mid-market |
| **AirOps** | Content creation and refresh, bulk publish, offsite placements, outreach | Workflows + Quill agent + headless CMS syncs + Offsite (platform or managed service) | Quill: all publishing needs human approval (R) | Not public. Estimates $1,000 to $5,000/mo (R) | Mid-market and enterprise content teams |
| **Bluefish** | "Agentic Campaigns", content and data tactics, paid media briefs, Agentic Ads | Enterprise platform plus services; mechanism not published | Unknown | Not public | Fortune 500 (about 10% of it, per vendor) |
| **Evertune** | Briefs and drafts (Content Studio), next steps (GEO Manager), ChatGPT ad campaigns (Ads Manager) | Tracker data to drafts; OpenAI Ads API key; MCP | Briefs are approved before drafting; ads approval Unknown | Starter $60/mo billed yearly (O, search snippet); Ads Manager in beta | Enterprise brands and holding-company agencies |
| **daydream** | SEO and AI-search work, programmatic SEO | AI-native agency: agents plus a human Growth Lead | Human-led | Not public | Funded startups (Notion, Replit, Clay, Perplexity logos) |
| **Gauge** | Briefs, articles, publishing; scheduled agent tasks; agent-experience tests | Webflow, Framer, GitHub, Sanity publishing; Ask Gauge agent; CLI | "Your team decides which changes to ship" | $599/mo Growth; Agents Pro $499/mo (O) | Developer-tool and AI companies |
| **Searchable** | AI-readiness fixes, articles, staged GitHub PRs | In-app agent; GitHub; Notion | Articles show "In Review"; rules not stated | $125 to $999/mo (O) | SMBs and agencies |
| **Promptwatch** | Content agent (create or optimise from cited content) | Webflow, Framer, WordPress integrations; MCP and API | Unknown | $95 / $245 / $579 per month (O) | SMBs and agencies |
| **Alli AI** | Titles, schema, internal links; prerendered HTML for 50+ AI crawlers | Snippet or WordPress plugin; edge/CDN (Cloudflare, Akamai, CloudFront, Nginx) | "Auto deploy" shown; review step not described | $299 / $599 per month (O) | Agencies, SMBs |
| **Knowatoa** | Daily research and article drafts | Two named agents (Sam, Connie) on a schedule | Review, or "auto-approve at 10 AM" | $59 / $199 per month (O) | Small teams |
| **Waikay** | Metered "Action Plans" (guidance only) | Plans capped per tier; buy extra | Nothing executed | $24.95 to $199.95/mo (O) | Site owners, freelancers |
| **Geoptie** | Content drafts with a GEO score; ranked action list | Writer + MCP for Claude Code, Cursor, Codex | User clicks publish | $49 / $99 / $249 per month (O) | Small agencies |
| **Superlines** | Recommendations; execution "through UI, in-app agent, API and MCP" | MCP to Claude, ChatGPT, Cursor, n8n | Unknown | Not shown | SMBs, agencies |
| **Rankscale** | Nothing executed. Audits, content suggestions | Read-only Cloudflare connection for AI visits | n/a | From EUR 20/mo (O) | Freelancers, agencies |
| **LLMrefs** | Nothing executed. Free llms.txt generator, Reddit thread finder | Tracking only | n/a | $79/mo (R) | Founders, SEOs |
| **Theo (YC F2026)** | Rebuilds a small business site, then a new page or fix every week | Owns the website (hosted rebuild) | Automatic weekly | $69.99/mo (O) | Local and small businesses |
| **Profound (context)** | Briefs, competitor watch, claim fixes, reports, Amazon listing updates | Agents on schedules or events; Slack, Gmail, Drive, MCP | Human-in-the-loop is "a choice" | Not public | Enterprise |
| **Scrunch AXP (context)** | AI-only version of each page | Cloudflare snippet routes AI bots to a Scrunch origin | Pass-through until content is approved | Not public; waitlist | Enterprise |
| **Adobe Optimize at Edge (context)** | Prerender, AI summaries, FAQs served only to AI agents | CDN routing rules | User deploys each opportunity | Not public | Enterprise |
| **Ahrefs Agent A (context)** | GitHub PR fixes, WordPress drafts, internal links | Repo access, WordPress, Slack | "Nothing ships until you approve" | Free for a month for Ahrefs users | Ahrefs customers |

---

## 2. Outrank (deepest)

### What it executes and how

- **Articles on autopilot.** It builds a 30-day plan with one key phrase per day. It writes one article a day in your brand voice, with AI images, in 150+ languages. (O, [S1])
- **Publishing.** Integrations listed: WordPress, WordPress.com, Webflow, Shopify, Framer, Wix, Notion, Ghost, Next.js blog and a generic webhook. The FAQ lists fewer platforms than the homepage. (O, [S1])
- **Hosted blog.** If you have no blog, Outrank gives you a free hosted one. (O, [S1])
- **Cadence.** Daily by default. You can set 8, 30, 60 or 90 articles a month. (O, [S1])
- **Refreshes.** It finds underperforming articles, rewrites and republishes them. It adds internal links. (O, [S1], [S5])
- **Fact layer.** A "knowledge" toolset stores business facts. Articles are checked against them. (O, [S4])
- **Free tools.** A toolset builds free tools for keywords. (O, [S4])

### Backlink exchange: exact rules (page updated 23 Nov 2026)

All of this is **O** from [S2]:

- Both sites need the exchange turned on and a paid plan. Trials get no links.
- The host site needs Domain Rating 5 or more. Shared platforms (wordpress.com, Medium, Substack) cannot host links.
- Same language only.
- An AI check scores the relevance of the host site and article. Under 4 out of 10 is skipped.
- "Competitor-safe mode" screens out host sites that look like direct competitors.
- No direct swaps. A site you linked to cannot link back within 14 days. The same site cannot link to you again within 30 days. The database refuses repeat pairs.
- A daily credit ceiling makes links arrive slowly.
- Max 3 exchange links per article. Never two to the same domain. One per section, inside body text.
- Links are rechecked up to 3 times over 30 days. A lost link gets its credits back.
- Placement is automatic once checks pass. There is no per-link approval.
- The page says Google's spam policies name "excessive link exchanges" as link spam and that no service can guarantee how Google treats a link.
- Dofollow or nofollow: **Unknown** (not stated).

### Paid placements and "get mentioned by LLMs"

- It places **full articles on other blogs** that have Google traffic, with a section about your product. In roundups, it says "your product takes first place". (O, [S5])
- Product catalogue items appear in relevant sections, "at most 2 per article". Links are re-checked for 90 days. (O, [S5])
- MCP toolsets include **marketplace-buyer / marketplace-seller** (buy and sell placements) and **ai-cited-lists** ("lists that ChatGPT cites for a category", so you can pursue spots on them). (O, [S4])
- The Backlinks service is $899/mo on the Scale plan. (O, [S5]) Another review lists Backlink Premium $199/mo and Enterprise $899/mo. (R, [S7], seen 18 Aug 2026)
- A "Directory Submission" page is linked in the footer. Its page returned 404. Details **Unknown**.

### GEO / AI-visibility features (yes, it added them)

- Pages: AI Visibility, Get Mentioned by LLMs, AI Visibility Checker, AI Citation Analyzer. (O, [S1], [S3])
- Engines named: ChatGPT, Perplexity, Gemini, Copilot, Google AI Overviews, AI Mode. (O, [S3])
- Citation counts on its page are **tracked by Ahrefs**, not by Outrank. Outrank itself tracks rankings, indexed pages and backlinks. It does **not** describe tracking individual prompts. (O, [S3])
- Its own study: 74% of 2,671 cited sources were blog posts, across 96 questions. Benchmark run 20 Oct 2026. (O, [S5], [S6])

### MCP server and CLI (new)

- `outrank-cli` npm package. MCP exposes "260+ tools" to Claude, ChatGPT, Cursor, Codex. (O, [S1], [S4])
- Toolsets: core, integrations, gsc (Search Console), linking, backlinks, keywords, articles, improvements, marketplace, billing, blog, knowledge, ai-cited-lists, free-tools, seo-research. (O, [S4])
- Rule: "Anything paid waits for your OK." Purchases and cancellations need explicit confirmation. If the client auto-approves every tool, that safeguard is gone. (O, [S4])

### Approval

- Drafts can be previewed up to 7 days ahead and edited before auto-publish. Drafts can be saved to the CMS for review. (O, [S1])
- Terms section 7.2: "no manual preview or approval step is provided" for exchange links. Section 7.3 puts penalty risk on the customer. (R, [S7])

### How it decides

- Keyword research (volume and difficulty), competitor keyword gaps, Search Console data, and the business facts store. (O, [S1], [S4])
- It maps "questions buyers ask AI" into the 30-day plan you approve. (O, [S3])

### Proof

- Vendor claims: 750m+ organic views, 10,000+ ChatGPT mentions secured, 750,000+ articles, 25,000+ backlinks, median 2.0x clicks in about 7 months for named customers. (O, [S1])
- Case studies: Rip Van 0 to 5,000 monthly blog visitors; Joyfull Pet DR 1 to 21. (O, [S5])
- No per-prompt before/after. AI citation proof relies on Ahrefs numbers. (O, [S3])

### Pricing (Nov 2026)

- Organic Growth $99/mo, struck through from $199, 30 articles, cancel anytime, free trial with watermark. (O, [S1])
- Multi-site discounts 10% to 20%. (O, [S1])
- Seen 18 Aug 2026: $999/yr; Human Curated Service $1,399/mo; +60 articles +$85/mo; +90 articles +$160/mo. (R, [S7]) Another review says Upgrade 60 about $149 and Upgrade 90 about $199. (R, [S8]) Numbers conflict.

### Traction

- Founders Eugene Zolotarenko and Tibo. Reported 7-figure ARR. An Indie Hackers index lists $83K+ MRR. Growth came from dogfooding Outrank, their own backlink marketplace, free tools, paid ads and affiliates. (R, [S10], self-reported)

### Complaints and risks

- Trustpilot 3.4 (71 reviews) on 18 Aug 2026 and 3.7 (87) on 30 Sep 2026. Of the 20 newest, 13 were 1-star. Most complaints are billing, cancellation and support. (R, [S7])
- Another review reports about 3.2/5 and "substantial editing time" for tone and factual errors. (R, [S9])
- A customer said exchange links "look like spam". (R, [S7])
- A competitor review: quality 3/5, "needs review for brand pages". One anonymised customer turned the exchange off after two weeks for brand risk. (R, [S8], competitor)
- No verified case of an Outrank user being deindexed was found. **Unknown**.

### Why indie founders like it

- One flat price ($99) for "set-it-and-forget-it". About $3.30 per article. (R, [S8])
- "Grow Organic Traffic on Auto-Pilot". "#1 Product of the Day on Product Hunt". "107 founders sharing real results". Cancel anytime. Free hosted blog removes the "I have no blog" blocker. (O, [S1])
- Built by indie founders who sell to indie founders on X and Indie Hackers, and they dogfood it. (R, [S10])
- Now it sells "get recommended by ChatGPT" with the same $99 plan. (O, [S1])

---

## 3. Search Atlas OTTO (deep)

### What it executes

- Titles, meta descriptions, canonicals, Open Graph and Twitter cards, Organization and FAQPage schema, internal link graph, alt text, redirects, broken links. It can optimise existing content and generate content. (O, [S11])
- Indexing: it submits changed URLs to Google (Instant Indexing) and Bing (IndexNow). (O, [S11])
- Content Genius writes a full article from a brief and publishes it to the CMS. SCHOLAR grades drafts on 12 dimensions first. (O, [S14])
- QUEST "targets the sources AI engines cite" and scores each target before sending the pitch. (O, [S14])

### Mechanism

- Main: "a single lightweight JavaScript snippet" in the site header (the OTTO Pixel). (O, [S11])
- Also: Cloudflare DNS install, Cloudflare Worker ("at the edge"), reverse proxy, CMS connectors (WordPress, HubSpot, Webflow, Shopify, Contentful, Duda), and GitHub, Vercel, Netlify pipelines. (O, [S11])
- Whether a given fix is rendered server-side or injected in the browser is **not stated** by the vendor. (O, [S11])
- Search Atlas says JavaScript changes are still seen by Google. (O, [S18])
- A competitor says OTTO applies changes at render time with JavaScript and that the changes go away when you cancel. (R, [S16], competitor)
- AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot) were found **not** to run JavaScript. (R, [S19]) One developer's logs suggest this may be changing. (R, anecdotal, conflicting)
- Result: a pure JS pixel probably helps Google, but may be invisible to ChatGPT's crawler. Not directly tested for OTTO. **Unknown**.

### Auto vs approval

- Default: "runs on autopilot and deploys optimizations on its own". Approval mode lets you review each change. You can enable by category, edit items, roll back, add custom instructions. (O, [S11])
- **Deep Freeze**: free feature that keeps fixes live after you cancel, "as long as the OTTO Pixel stays installed". It does not downgrade billing; you must do that yourself. (O, [S12])

### How it decides

- Site audit crawl, keyword tracking, LLM Visibility (daily, by prompt, with sources and citations). (O, [S14])
- It tracks how "LLMs and search engines" crawl the site. (O, [S11])

### Proof

- Vendor: "30K+ websites optimized", "99% reduction in manual SEO tasks". Time savings are an "engineering estimate". (O, [S11])
- May 2026 press release: OTTO AI automates SEO across 2,000+ agency accounts. (R, [S15], press release)

### Pricing (O, [S13])

- Starter $99, Growth $199, Pro $399, Agency from $999 per month.
- OTTO sites: 1 / 2 / 4 / 10. AI Visibility credits: 500 / 3,500 / 20,000 / 50,000.
- Pro covers 7 AI platforms (ChatGPT, Gemini, AI Mode, Copilot, Perplexity, Claude, Muse).
- A review reports OTTO metered at $99 per site per month. (R, [S17])

### Complaints

- Shopify app: 12 reviews, most 1-star. Refund refusals, "very buggy" script that "created issues for a client". (R, [S17])
- Billing complaints beyond refunds. (R, [S17])

---

## 4. Relixir / Rex (deep, but thin evidence)

- **What it is:** "Rex", an "autonomous GEO employee". YC (Spring/X25 batch). $2M seed. (O, [S20]; R, [S21])
- **Executes:** GEO content with JSON-LD, "semantic chunking", citations and FAQs; CMS-wide refreshes every "30–60 day" cycle; broken links, meta tags, Core Web Vitals; backlink outreach; "Reddit citation identification"; PR campaigns. (O, [S20])
- **Mechanism:** "one-click integrations powered by browser agents that can connect to anything" (CMS, GA, Search Console, CRM, Slack). Workflows are "skills". It is "forward-deployed": Relixir's team sets it up and manages it. (O, [S20])
- **Auto vs approval:** "24/7", "autonomously". Which actions need sign-off: **Unknown**. A competitor calls it "black-box autonomous". (R, competitor)
- **Decides from:** tracked prompts and keywords, extracted LLM answers, citation patterns, competitor share of voice with alerts. (O, [S20])
- **Proof:** a benchmark of "1,200 production GEO workflows" (94.2% Pass@1 vs 61.4%) with no method or dates. (O, [S20]) Seed release: "10k+ inbound leads" for "200+" brands. (R, [S21]) Homepage: "400+" B2B teams. YC jobs page: "40+ B2B companies". (O, [S20]; R, [S22]) Numbers conflict widely.
- **Pricing:** custom after demo. (O, [S20]) One marketplace lists $2,000 "Growth". (R, unverified)
- **Reviews:** G2 has not enough reviews. (R, [S24])
- **Note:** "browser agents" logging into a customer CMS is powerful but fragile and a security risk.

---

## 5. AirOps (deep)

- **Positioning:** "content engineering" and AI-search visibility. Logos: Upwork, Ramp, Webflow, Chime, HubSpot, Carta, Wiz. (O, [S25])
- **Funding:** about $55.5M raised; 140 staff. (R, [S26], 13 May 2026)
- **Quill agent (13 May 2026):** tracks content across eight AI engines (including ChatGPT, Claude, Perplexity, Rufus, AI Mode). Flags gaps and stale facts. Drafts updates or new pages. "All final publishing decisions currently require human approval." Small updates (seasonal FAQs) may be automated later. Free for existing customers. (R, [S26])
- **Decides from:** analysis of "over 2.5 billion AI search responses"; customer materials (videos, transcripts, past writing); alerts when citation share drops. (R, [S26])
- **Offsite (launched 3 Feb 2026):** finds third-party publishers that shape AI answers, ranks them with an "AirOps Influence Score" (citation frequency, relevance, authority), drafts outreach "with ready-to-use publisher copy". A managed service does "daily publisher outreach and inbox management", negotiation and "payment management". (O, [S27]; R, [S28])
- AirOps claims "nearly 90%" of third-party citations come from listicles, buying guides and comparisons. (O, [S27])
- **Proof:** tracks mention rate, share of voice and sentiment, and shows "which placements drive citations by topic and prompt". "Initial placements within 30-45 days and measurable visibility lift within 60-90 days". (O, [S27]) One customer: +165% citations, +42% share of voice. (R, [S26])
- **Publishing:** bulk Grid syncs to Webflow, Contentful, Sanity, Strapi, Storyblok, Framer, Builder.io, Ghost, Shopify, HubSpot CMS. (R, [S29], competitor, checked 25 Nov 2026) Another competitor says WordPress, Webflow, Shopify. (R, [S30]) Conflict on WordPress.
- **Crawler proof:** "Agent Analytics" reads AI crawler hits from Cloudflare, CloudFront, Netlify and Vercel logs. (R, [S29])
- **Pricing:** not public. Solo free (ChatGPT only), Pro usage-based, Enterprise custom; tasks priced per use ($0.025 overage). Estimates $1,000 to $5,000/mo; one competitor cites about $2,000/mo for Pro. (R, [S29], [S30])
- **Complaints (G2 sample of 29):** steep learning curve (16), workflows breaking after LLM updates (10), opaque task costs (6). G2 4.7/5. (R, [S29], competitor)

---

## 6. Bluefish (deep, but mechanism is private)

- **Funding:** $43M Series B, 14 Apr 2026, co-led by Threshold and NEA (Amex, TIAA, Salesforce Ventures in). Total $68M (one source says $63M). (R, [S32], [S33])
- **Customers:** "over 10% of the Fortune 500". Adidas, American Express, Hearst, LVMH, Ulta named. (O, [S31]; R, [S33])
- **Growth:** revenue grew "10x" in six months (as of Aug 2025). (R, [S36])
- **"Control, not observation":** I did **not** find this exact phrase. The homepage says "Depth, transparency, and control built for Fortune 500 complexity". The 2025 round was framed as helping brands "take control". (O, [S31]; R, [S37]) One summary notes the round does not show the product can control AI outputs. (R)
- **What it executes:** monitoring, optimisation, orchestration, measurement suites. (O, [S31])
  - **Agentic Campaigns (19 Jun 2026):** you set "AI performance targets" and channels. Agents diagnose drivers and "generate targeted AI content and data tactics" with a rationale. The system "automatically tracks the KPI impact of each change". (R, [S34])
  - **Paid Media Briefs (27 Oct 2026):** turns gaps in Google and ChatGPT recommendations into ad targeting, creative and landing-page suggestions. (R, [S35])
  - **Agentic Ads (26 Oct 2026):** paid media "built for the agentic funnel". (O, [S31])
  - Covers ChatGPT, Google AI, Claude, Perplexity, Amazon Rufus, Alexa for Shopping. "10+ LLMs tracked daily". (O, [S31]; R, [S32])
- **Mechanism:** not published. "static prompts, model-drift controls, MCP, and Agents" is the only technical line. Edge, schema, feeds, CMS: **Unknown**. Services (audits, strategy, execution) are sold too. (O, [S31])
- **Approval:** **Unknown**.
- **Pricing:** quote only. (O, [S31]; R, [S38])
- **Lesson:** at the top end, "execution" means orchestrating the brand's own teams (content, PR, retail, paid) with briefs and KPI tracking, not auto-editing websites.

---

## 7. Evertune

- **Funding:** $15M Series A (Aug 2025, Felicis). Total about $19M to $20M. (R, [S42])
- **Agentic GEO (28 Oct 2026):** (O, [S39])
  - **GEO Manager** answers "why did visibility drop?" and returns evidence and next steps: content to create, **domains to pursue for placement**, ad topics.
  - **Content Studio** turns a visibility or citation gap into a strategy, a writer-ready brief, then a draft "from an approved brief". It scores pages before and after.
  - **Evertune MCP** lets you query Evertune data from Claude and ChatGPT.
  - Prompts are "sampled 100 times per model".
  - CMS publishing: not mentioned. Cadence: not stated.
- **Ads Manager (ChatGPT ads):** connect an existing OpenAI Ads account "via API key". Ad groups are built "from your tracker insights as user intents", ad copy "directly from your brand's gaps", matched landing pages. Strategy: target where you are missing, grow where inconsistent, protect where winning. Beta, waitlist. (O, [S40]) "Visibility Boost" ad agent announced 19 May 2026. (O, [S41])
- **Pricing:** Starter $60/mo billed annually (O, search snippet of [S43]; page not opened).
- **Buyer:** a "Big Six" holding company runs a GEO practice on it. (O, Evertune customer story, search result)

---

## 8. daydream

- **What:** "AI-native agency" for organic and AI search. Agents do execution; a human "Growth Lead" does strategy and quality control. (R, [S45]; O, [S44])
- **Funding:** $15M Series A, Apr 2026, led by WndrCo. Total $21M. (R, [S45])
- **Executes:** examples only (drafts, briefs, internal links, technical fixes, test backlogs). Programmatic SEO appears in an award entry. (R, [S45]; O, [S44])
- **Free hook:** an "AI Visibility Dashboard". (O, [S44])
- **Proof (vendor):** OpenArt 1M monthly visits in 8 months; Final Round AI "10x LLM traffic in 5 months". (O, [S44])
- **Pricing:** not public. One outlet reported $70M ARR; I could not confirm it and doubt it. (R)
- A company figure said they removed every "GEO" acronym from the site. (R)

---

## 9. Gauge

- **Executes:** "Generate briefs, outlines, and articles, then publish them." Publishes to Webflow, Framer, **GitHub** or Sanity. "Send approved articles from Gauge to your CMS or code-based blog." (O, [S46])
- **Ask Gauge agent:** analyses GA4, Search Console, DataForSEO, PostHog data and creates content. "Memory" stores company facts; "Skills" store reusable task instructions. Scheduled tasks send results to Slack or email. (O, [S46])
- **Action Center:** "Review, assign, and track recommended actions." "Your team decides which changes to ship." (O, [S46])
- **Reddit:** shows which posts and subreddits AI cites. No posting. (O, [S46])
- **New direction:** "Gauge Agents" and an open-source CLI test "Agent Experience" and "Agent Preference": does a coding agent (Claude Code, Codex) pick your developer tool? (O, [S46]; R, [S47])
- **Proof:** PostHog 41x LLM-referred traffic; Braintrust 18x visibility in 6 months. Managed clients: Perplexity, Mintlify, OpenRouter. (O, [S46])
- **Pricing:** Growth $599/mo (600 daily prompts, 18 articles/mo). Agents Pro $499/mo for 5,000 credits. Free agent tier. (O, [S46])

---

## 10. Searchable

- **Agent:** "An AI search agent, trained for your brand." Example tasks: stage a **GitHub PR** to fix top on-page issues; pull a draft from Notion. (O, [S48])
- **Fixes:** "Fix Issues with AI" in the AI Readiness panel. Meta title, description and schema can be generated. (O, [S48])
- **Content Studio:** drafts show "In Review" and Export. (O, [S48])
- **Approval:** implied (staged PR, In Review), not stated. (O, [S48]) A competitor says every fix still needs a person to implement it. (R, competitor)
- **Pricing:** Pro $125, Scale $400, Enterprise $999 per month. (O, [S48], [S30])
- **Proof:** "Ranking improvements typically begin within 2-4 weeks." G2 4.7 from 141 reviews. (O, [S48])

## 11. Promptwatch

- Content Agent builds content "based on the content currently being cited" for your tracked prompts. Two modes: create, or optimise an existing URL. (O, [S50]; R)
- Integrations include Webflow, Framer, WordPress. What publishing they enable: **Unknown**. (O, [S49])
- Pricing: Essential $95, Professional $245 (adds content writing and refresh, agent analytics), Business $579 (adds hourly tracking, shopping insights, Ads Radar, fact check). Black Friday banner on 30 Nov. (O, [S49])

## 12. Rankscale

- Executes nothing. Page Audit V2 (90+ checks), content suggestions with side-by-side versions, "AI Visits" via a "read-only Cloudflare connection". From EUR 20/mo. Ships often (Sep to Oct 2026: fan-out insights, local results, follow-up forms). (O, [S51])

## 13. LLMrefs

- Tracking only. Free standalone tools: AI crawlability checker, Reddit threads finder, fan-out generator, ChatGPT query extractor, llms.txt generator. $79/mo for 500 prompts, weekly refresh. (R, [S52], competitor, 26 Nov 2026) Homepage fetch failed. **Unknown** beyond this.

## 14. Waikay (metered Action Plans)

- Action Plans are guidance, "by topic". Nothing executed. Capped: 8 / 30 / 90 per month at $24.95 / $69.95 / $199.95. Extra plans "Buy extra as you go". How plans are generated: **Unknown**. (O, [S53])
- Lesson: metering the "what to do next" output is a clean way to price recommendations.

## 15. Knowatoa (agents)

- Two named agents: "Sam (SEO Analyst)" runs daily research ("Research content gaps to find new questions"). "Connie (Content Writer)" drafts articles. (O, [S54])
- Approval: "Review, approve, or let it auto-approve at 10 AM." Then "You approve and ship." (O, [S54])
- Outreach and site fixes: not mentioned. (O, [S54])
- Pricing: Starter $59/mo, Growth $199/mo (adds API, MCP). (O, [S54])

## 16. Superlines

- Recommends "what to publish, what to update, and what to fix technically". Execution "through the UI, in-app agent, API and MCP server". MCP to Claude, ChatGPT, Cursor, n8n. Prices not shown. 7-day trial. (O, [S55])

## 17. Geoptie

- Writer drafts content "built on the sources AI already trusts", with a GEO score before you publish. Actions "ranked by impact", grouped Engage / Optimize / Create / Outreach. MCP lets Claude Code, Cursor or Codex "Write an article for our top recommendation". (O, [S56])
- $49 / $99 / $249 per month. "No credits or usage fees." "500+ brands and agencies". (O, [S56])

## 18. Alli AI

- **Mechanism:** snippet or WordPress plugin; integrations with Cloudflare, Nginx, Akamai, AWS CloudFront. "No source code modifications." Rules apply site-wide, for example Product + Offer schema on `/products/*`, "Live in 47s". (O, [S57])
- **AI crawlers:** "Every AI crawler gets pre-rendered, static HTML". "Your JavaScript-heavy site remains unchanged for users." It also auto-configures security tools to let AI crawlers in. (O, [S58], 22 Sep 2025) It identifies GPTBot, ClaudeBot, PerplexityBot and 50+ crawlers by user agent. If Alli is down, requests pass to origin. (R, vendor marketing via search)
- **Content parity** (are bots shown the same content as humans?): not stated. **Unknown**. (O, [S58])
- **Research:** May 2026 report: "46% of the Fortune 100 return blank pages to ChatGPT" (275,571 pages, 387 domains). (O, [S57])
- **Approval:** "Auto deploy" shown. Review step not described. (O, [S57])
- **Pricing:** Business $299/mo (5 sites), Agency $599/mo (15 sites), Enterprise by demo. 10-day trial. (O, [S59])
- **Complaints:** high price; gains lost after cancelling. (R)

---

## 19. New agentic GEO startups and launches in 2026

- **Theo (YC Fall 2026):** "rebuilds a small business's website in minutes", then "works on it every week so customers find it on Google and ChatGPT": a new page, a Q&A post, or a fix. $69.99/mo. Claims 10,000+ sites built since July, average traffic +50%. Solo founder. (O, [S66])
- **Armature (YC P2026, Paris):** "Agent-Led Growth". Tests coding agents in real repos and shapes docs so agents pick your developer tool. (O, [S67])
- **Omnia Agent (Product Hunt, 28 Sep 2026):** drafts page rewrites and new pages; flags outdated entity data on G2, LinkedIn, Crunchbase; drafts PR pitches to publications AI already cites; stages updates in Webflow. "Every proposed edit, external pitch, or live deployment requires explicit human approval." Claims agents do 95% of the work. (R, [S68])
- **Dageno AI 2.0 (Product Hunt, 3 Nov 2026):** agent tools for missed citation opportunities and content. Does not publish; feeds data to your own publishing workflows via MCP and API. (R, [S69])
- **SEOBrain (Product Hunt, 17 Jun 2026):** autopilot keyword research, writing, optimisation and publishing, plus AEO/GEO. (R, [S70])
- **Align (2026):** scans site and repo, then opens "safe, reviewable GitHub PRs" for meta/OG, canonicals, schema, robots, sitemaps, llms.txt. Next.js supported. (O, [S65])
- **Ahrefs Agent A (blog 5 Jun 2026):** "Fix with Agent A" opened a GitHub PR, then re-crawled after merge to confirm the fix. Builds WordPress drafts and emails preview links. Approval gate is user-set ("Approve all", per change, Slack ping). Cloud-hosted schedules. (O, [S64])
- **Profound agents (16 Oct 2026):** agents run on a schedule or on events, for example "a drop of more than 10% in ChatGPT visibility", a new top-cited page, or a competitor post. Human-in-the-loop is "a choice, not a blocker". Agents can update Amazon listings via a PDP integration. (O, [S60])

## 20. OpenAI in 2026: what a tool could act on

- **Businesses in ChatGPT (beta, 10 Nov 2026; updated 19 Nov):** (O, [S71])
  - Claim your business in Business Hub. Once verified, "update key details" and add "self-service product feeds with pricing and availability".
  - Insights: mentions, website clicks, "discovery topics". Only shown above thresholds.
  - **Business Agents:** answer customer questions from the business's profile. Can be sponsored and used "as a ChatGPT Ads destination". US-first; from 19 Nov, ecommerce and online-service businesses outside the US are eligible.
  - OpenAI does not share user conversations with businesses.
  - No API for third-party tools is mentioned. **Unknown**.
- **Details from a guide (R, [S72], 17 Nov 2026):**
  - Editable fields: website, description, category, logo, delivery and return policies, cover photo. OpenAI reviews every change.
  - Verify by business phone, business email, DNS TXT record or Shopify. Then Persona ID check. Without Persona you cannot edit, add a feed or see Insights.
  - Insights cover only the last 28 days. A mention counts when ChatGPT references the business website. "a blank doesn't mean zero". No history kept, so log it weekly.
  - Agency access can be granted. No central multi-brand view.
  - Feed: Shopify connects; others upload a CSV following OpenAI's spec ("48 fields and nine required", per a third party).
  - Claiming does not move you up in answers. (R, guides)
- **Shopping / merchants:** feeds by SFTP, API or commerce platforms; Shopify and Etsy catalogues already integrated. OpenAI is "moving away from a standalone Instant Checkout experience". Purchases happen on merchant sites. No fees. Shopping live for US users. (O, [S73])
- **ChatGPT ads:** testing began 9 Feb 2026 (R, Evertune). Self-serve Ads Manager beta 5 May 2026, with CPC bidding. (R, [S74]) $1B annualised run rate in under 200 days; self-serve opened in India, Europe, MENA on 31 Aug 2026. (R, search summary of [S75]) Evertune already builds campaigns through an OpenAI Ads API key. (O, [S40])
- **Apps in ChatGPT:** submissions opened 17 Dec 2025 via the Developer Platform with MCP details; directory at chatgpt.com/apps; apps may later be "recommended by ChatGPT". (R, [S76]) 2026 changes: **Unknown**.

## 21. Rules of the road in 2026 (Google, Reddit, evidence)

- **Google spam policy (15 May 2026):** spam policies "apply to all of Google Search, including generative AI responses". Named: scaled content abuse, inauthentic mentions, cloaking, link spam, site reputation abuse, doorway abuse. "Seeking inauthentic 'mentions' across the web isn't as helpful as it might seem." (R, [S78]; O, [S77])
- **Google AI guide (May 2026):** no need for llms.txt, AI text files, chunking, AI-specific writing or special schema. Google renders JavaScript if not blocked. (O, [S77])
- **Spam updates:** June 2026 (from 24 Jun) and August 2026. Case studies show big programmatic sites (one 250K+ URLs) losing visibility. Deindexing not proven by that data. (R, [S86])
- **Reddit:** uses its own AI to catch brand "slop"; removes about 25,000 spammy posts and comments a day (Q1 2026, Reddit's own figure). Moderators flag posts made to sway AI answers. (R, [S79], [S87]) Bought accounts, upvotes and ghostwritten threads are sold as AEO; one vendor advertised "an army of agents" for Reddit content. (R, [S80]) One test: the effect "disappears the moment you stop". (R)
- **Self-promotional content works, narrowly (Ahrefs, Feb to May 2026):** for a new brand (Evolve), 72 new mentions appeared and 82% of those answers cited the new pages. For an established brand, only 6% of new mentions came from its own pages; 94% came from third parties. 43% of answers that cited a conference page did not recommend Evolve. About a quarter of pages were cited once and never again. (R, [S81])
- **Listicles:** "best X" lists were 43.8% of page types ChatGPT cited (Dec 2025 study). (R, [S83]) ChatGPT listicle citations fell about 30% from Dec 2025 to Jan 2026; old lists purged; pages with "2026" grew; deeper lists (10 to 20 items) did better. (R, [S82]) Self-ranked lists give a small lift (Scrunch, Sep 2026). (R, [S85])
- **Schema:** matched study (1,885 pages vs 4,000 controls): no major citation uplift from adding JSON-LD. (R, [S84])

---

## 22. Catalogue of execution mechanisms

Build difficulty is for a small team like Spotlit. Risk covers Google, platform bans, brand and legal liability.

| # | Mechanism | Who uses it | How hard to build | Risk | Evidence it moves AI visibility |
|---|---|---|---|---|---|
| 1 | **CMS connector auto-publish** (WordPress, Webflow, Shopify, Framer, Ghost, Notion, Wix, webhook; headless: Sanity, Contentful, Strapi, Storyblok) | Outrank, Search Atlas, AirOps, Gauge, Promptwatch, Ahrefs Agent A, SEOBrain | Medium. Each connector is days of work. Webhook covers the long tail. | Medium to high if volume is high (scaled content abuse, 2026 spam updates) | Medium. Works for new brands in empty answer slots; weak for established brands; citations often short-lived (Ahrefs) |
| 2 | **Review queue with timed auto-publish** | Outrank (7-day preview), Knowatoa (auto-approve 10 AM), Ahrefs ("Approve all") | Low | Low if default is "ask"; high if default is auto | Indirect (controls quality) |
| 3 | **GitHub pull requests** (code-based sites) | Gauge, Searchable, Ahrefs Agent A, Align, 4SEO, Search Atlas (GitHub/Vercel/Netlify) | Medium (GitHub App, repo parsing, framework rules like Next.js metadata) | Low. A human merges. | Indirect. Fixes crawlability, meta, schema. Ahrefs re-crawls after merge to prove the fix |
| 4 | **JS pixel / overlay that rewrites the page in the browser** | Search Atlas OTTO, Alli AI | Medium to high | High: live-site liability, buggy scripts, changes vanish on cancel, likely invisible to AI crawlers that do not run JS | Weak for ChatGPT. Google can see it |
| 5 | **Edge / CDN worker serving AI-bot-specific HTML** (prerender, AI summaries, FAQs, same URLs) | Scrunch AXP, Adobe Optimize at Edge, Alli AI, OTTO Cloudflare Worker | High (one integration per CDN, user-agent lists, parity checks) | High: cloaking-adjacent. Vendors exclude Googlebot to stay safe. Parity rules not published | Vendor claims only. Real problem exists: 46% of Fortune 100 return blank pages to ChatGPT (Alli) |
| 6 | **Schema injection** | OTTO, Alli, Relixir, Searchable | Low | Low | Weak. No uplift in a matched study; Google says no special schema needed |
| 7 | **llms.txt generation** | LLMrefs (free tool), Align | Trivial | Low | None found. Google ignores it |
| 8 | **Hosted blog, subdomain or full site rebuild** | Outrank (free hosted blog), Theo (rebuild + weekly page), Search Atlas Website Studio | Medium to high | Medium (lock-in; low-quality pages under your brand) | Vendor claims only (Theo +50% traffic) |
| 9 | **Backlink exchange network** | Outrank (others exist, for example BabyLoveGrowth) | High (needs a big customer network) | High: Google names excessive link exchanges as link spam; customer carries the risk in Outrank's terms | Unknown for AI. Indirect via Google rankings |
| 10 | **Paid placements / guest articles in third-party listicles** | Outrank marketplace ("your product takes first place"), AirOps Offsite managed, Search Atlas QUEST | Medium (marketplace) or a services team | Medium to high: "inauthentic mentions" in Google policy; disclosure issues | Medium (correlational): listicles are heavily cited; AirOps claims lift in 60 to 90 days |
| 11 | **Citation-target outreach** (find the pages AI cites, draft pitches, track replies) | AirOps Offsite, Evertune GEO Manager, Omnia, Relixir, Search Atlas QUEST | Medium (contact finding, email drafting; sending needs user's mailbox) | Low to medium if the founder sends; higher if the tool sends | Medium (correlational). Earned third-party mentions drove 94% of new mentions for an established brand (Ahrefs) |
| 12 | **Reddit / UGC: find threads** | Gauge, Relixir, LLMrefs, AirOps | Low | Low | Reddit is heavily cited; finding threads is safe |
| 13 | **Reddit / UGC: post or seed** | Grey/black-hat services ("army of agents") | Low technically | Very high: Reddit AI removal, bans, moderators flag AEO; effect stops when you stop | Short-lived at best |
| 14 | **Content refresh loop** (find stale cited pages, rewrite, republish) | Relixir (30 to 60 days), AirOps Quill, Outrank, Profound, Promptwatch | Medium | Low to medium | Medium: fresh "2026" pages grew while old listicles were purged (Seer) |
| 15 | **Entity and profile data fixes** (G2, LinkedIn, Crunchbase, Wikidata, Wikipedia talk pages) | Omnia (flags), Adobe (Wikipedia analysis) | Low as a checklist | Low for own profiles; high for Wikipedia (conflict of interest) | Unknown (no tests found) |
| 16 | **Directory submissions** | Outrank (footer page, details unknown) | Low to medium | Medium (spammy directories) | Unknown |
| 17 | **Paid ChatGPT ads built from visibility gaps** | Evertune Ads Manager (OpenAI Ads API key), Bluefish Agentic Ads and Paid Media Briefs | Medium (OpenAI Ads API) | Low to medium (spends money; needs approval) | Direct for the paid slot only. Not organic |
| 18 | **OpenAI first-party surfaces** (Business Hub profile, product feed, Business Agent) | No tool found yet. Shopify helps with feeds | Low as a guided checklist; no API, so no automation | Low | OpenAI gives mentions and clicks for 28 days; claiming does not change rankings |
| 19 | **MCP server / CLI so the user's own agent executes** | Outrank (260+ tools), Evertune, Geoptie, Superlines, Promptwatch, Knowatoa, Gauge CLI | Low to medium | Low if paid actions need OK | Indirect |
| 20 | **Scheduled and event-triggered agents** | Profound (more than 10% drop), Ask Gauge to Slack/email, Knowatoa daily, Ahrefs cloud schedule | Low to medium | Low | Indirect (speed of response) |
| 21 | **AI crawler logs as proof** | AirOps (Cloudflare, CloudFront, Netlify, Vercel logs), Rankscale (read-only Cloudflare), Alli (live bot monitor), Promptwatch | Medium (one integration per host) | Low | Proves bots read the page, not that answers changed |
| 22 | **Human plus agent managed service** | daydream, Relixir, AirOps Offsite managed, Gauge managed, Outrank Human Curated ($1,399/mo) | Needs people | Low to medium | Strongest vendor case studies come from this model |

---

## Sources

All seen 30 Nov 2026 unless noted.

- [S1] Outrank homepage: https://www.outrank.so/
- [S2] Outrank backlink exchange safety (updated 23 Nov 2026): https://www.outrank.so/backlink-exchange-safety
- [S3] Outrank AI Visibility: https://www.outrank.so/ai-visibility
- [S4] Outrank MCP: https://www.outrank.so/mcp
- [S5] Outrank Get Mentioned by LLMs: https://www.outrank.so/get-mentioned-by-llms
- [S6] Outrank AI Citation Analyzer (benchmark 20 Oct 2026): https://www.outrank.so/ai-citations
- [S7] Ryan Doser, Outrank review (18 Aug, updated 30 Sep 2026; seller of a competing product): https://ryandoser.com/outrank-review/
- [S8] theStacc, Outrank review (updated 10 Jul 2026; competitor): https://thestacc.com/reviews/outrank/
- [S9] Discovered Labs, Outrank review (search snippet): https://discoveredlabs.com/blog/outrank-ai-review
- [S10] Indie Hackers, Outrank 7-figure ARR post (search snippet; page blocked): https://www.indiehackers.com/post/hitting-a-7-figure-arr-with-a-strategic-partnership-X24fPTUbecnDtg56zTRB
- [S11] Search Atlas OTTO SEO: https://searchatlas.com/otto-seo/
- [S12] Search Atlas help, Deep Freeze: https://help.searchatlas.com/hc/searchatlas-help/articles/1786755539-what-is-otto-deep-freeze
- [S13] Search Atlas pricing: https://searchatlas.com/pricing/
- [S14] Search Atlas vs Otterly: https://searchatlas.com/search-atlas-vs-otterly/
- [S15] OTTO AI press release, May 2026 (search snippet): https://www.streetinsider.com/Press+Releases/OTTO+AI+Automates+SEO+Across+2%2C000%2B+Agency+Accounts/26467355.html
- [S16] Alli AI, OTTO alternatives (competitor): https://www.alliai.com/competitors/otto-seo-alternatives
- [S17] Search Atlas Shopify app reviews (search snippet): https://apps.shopify.com/search-atlas/reviews
- [S18] Search Atlas help, JavaScript rendering: https://help.searchatlas.com/en/articles/9833904-understanding-javascript-rendering-and-search-atlas-site-auditor
- [S19] Vercel, The rise of the AI crawler: https://vercel.com/blog/the-rise-of-the-ai-crawler
- [S20] Relixir homepage: https://relixir.ai/
- [S21] Relixir $2M seed release: https://www.einpresswire.com/article/866012958/relixir-announces-oversubscribed-2m-seed-round
- [S22] Relixir YC jobs page: https://www.ycombinator.com/companies/relixir/jobs
- [S23] Rex directory listing: https://ecommerceguide.com/apps/rex/
- [S24] Relixir on G2: https://www.g2.com/sellers/relixir
- [S25] AirOps homepage: https://www.airops.com/
- [S26] SiliconANGLE on AirOps Quill (13 May 2026): https://siliconangle.com/2026/05/13/exclusive-airops-targets-emerging-ai-search-market-autonomous-content-optimization-agent/
- [S27] AirOps, Introducing Offsite (11 Jun 2026): https://www.airops.com/blog/introducing-offsite
- [S28] Business Wire, AirOps launches Offsite (3 Feb 2026): https://www.businesswire.com/news/home/20260203347763/en/AirOps-Launches-Offsite-Extending-AI-Search-Visibility-Beyond-Owned-Content
- [S29] Rankability, AirOps review (checked 25 Nov 2026; competitor): https://www.rankability.com/blog/airops-review/
- [S30] Searchable vs AirOps (updated 29 Apr 2026; competitor): https://www.searchable.com/compare/searchable-vs-airops
- [S31] Bluefish homepage (published 25 Nov 2026): https://www.bluefishai.com/
- [S32] ContentGrip, Bluefish Series B (18 Apr 2026): https://www.contentgrip.com/bluefish-series-b-agentic-marketing/
- [S33] Built In, Bluefish $43M Series B: https://builtin.com/articles/bluefish-raises-43m-series-b-20260417
- [S34] MarTech Series, Bluefish Agentic Campaigns (19 Jun 2026): https://martechseries.com/sales-marketing/bluefish-launches-agentic-campaigns-to-power-ai-optimization-workflows-for-the-fortune-500/
- [S35] ContentGrip, Bluefish paid media briefs (Oct 2026): https://www.contentgrip.com/bluefish-paid-media-briefs/
- [S36] NEA on Bluefish (20 Aug 2025): https://www.nea.com/blog/bluefish-the-ai-marketing-platform-for-the-agentic-era
- [S37] SiliconANGLE, Bluefish $20M (20 Aug 2025): https://siliconangle.com/2025/08/20/bluefish-raises-20m-help-enterprise-marketing-take-control-era-ai-chatbots
- [S38] Writesonic, Bluefish review (updated 4 May 2026; competitor): https://writesonic.com/blog/bluefish-ai-review
- [S39] Evertune, Introducing Agentic GEO (28 Oct 2026): https://www.evertune.ai/resources/insights-on-ai/introducing-agentic-geo
- [S40] Evertune Ads Manager: https://www.evertune.ai/platform/ads-manager
- [S41] Evertune Visibility Boost (search snippet): https://www.evertune.ai/resources/insights-on-ai/evertune-launches-visibility-boost-ad-agent
- [S42] Built In, Evertune Series A (Aug 2025): https://builtin.com/articles/evertune-raises-15m-series-a-20250814
- [S43] Evertune Starter plan (search snippet): https://www.evertune.ai/lp/starter-plan
- [S44] daydream homepage: https://www.withdaydream.com/
- [S45] ContentGrip, daydream Series A (6 Apr 2026): https://contentgrip.com/daydream-15m-ai-seo-agency
- [S46] Gauge homepage: https://www.withgauge.com/
- [S47] Gauge CLI listing: https://www.everydev.ai/tools/gauge-cli
- [S48] Searchable homepage: https://www.searchable.com/
- [S49] Promptwatch pricing: https://promptwatch.com/pricing
- [S50] Promptwatch vs Profound (search snippet): https://promptwatch.com/blog/promptwatch-vs-profound
- [S51] Rankscale facts: https://rankscale.ai/facts
- [S52] Rankability, LLMrefs review (26 Nov 2026; competitor): https://www.rankability.com/blog/llmrefs-review/
- [S53] Waikay homepage: https://waikay.io/
- [S54] Knowatoa homepage: https://knowatoa.com/
- [S55] Superlines homepage: https://www.superlines.io/
- [S56] Geoptie homepage: https://geoptie.com/
- [S57] Alli AI homepage: https://www.alliai.com/
- [S58] Alli AI, AI Search Visibility Engine (22 Sep 2025): https://www.alliai.com/product-updates/introducing-the-ai-search-visibility-engine
- [S59] Alli AI pricing: https://alliai.com/pricing
- [S60] Profound, next generation of marketing agents (16 Oct 2026): https://www.tryprofound.com/blog/introducing-the-next-generation-of-marketing-agents
- [S61] Profound help, Agents overview: https://help.tryprofound.com/articles/9762251986-agents-overview
- [S62] Scrunch help, How AXP serves content (15 Nov 2025): https://intercom.help/scrunchai/en/articles/12845899-how-axp-serves-content-to-ai-agents
- [S63] Adobe, Optimize at Edge: https://experienceleague.adobe.com/en/docs/llm-optimizer/using/resources/optimize-at-edge/overview
- [S64] Ahrefs, Automated SEO and Agent A (5 Jun 2026): https://ahrefs.com/blog/automated-seo/
- [S65] Align SEO agent: https://alignagent.vercel.app
- [S66] YC, Theo: https://www.ycombinator.com/companies/theo
- [S67] YC SEO companies list: https://www.ycombinator.com/companies/industry/SEO
- [S68] AIToolly, Omnia Agent (2 Oct 2026): https://aitoolly.com/ai-news/article/2026-10-02-omnia-agent-launches-on-product-hunt-to-automate-generative-engine-optimization-and-brand-ai-visibil
- [S69] AIToolly, Dageno AI 2.0 (10 Nov 2026): https://aitoolly.com/ai-news/article/2026-11-10-dageno-ai-20-launches-on-product-hunt-agent-powered-generative-engine-optimization-for-modern-brand
- [S70] Product Hunt, SEOBrain: https://www.producthunt.com/products/seobrain-io
- [S71] OpenAI, Introducing Businesses in ChatGPT (10 Nov, updated 19 Nov 2026): https://openai.com/index/introducing-businesses-chatgpt/
- [S72] Foundation, Businesses in ChatGPT guide (17 Nov 2026): https://foundationinc.co/lab/businesses-in-chatgpt/
- [S73] OpenAI merchants page: https://chatgpt.com/merchants/
- [S74] Axios, OpenAI self-serve ads (5 May 2026): https://axios.com/2026/05/05/openai-self-serve-ad-platform
- [S75] OpenAI, Expanding access with ChatGPT ads (search summary): https://openai.com/index/expanding-access-to-ai-with-chatgpt-ads/
- [S76] OpenAI, Developers can now submit apps (17 Dec 2025): https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/
- [S77] Google, Optimizing for generative AI features: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- [S78] PPC Land, Google spam policies cover AI Overviews and AI Mode (16 May 2026): https://ppc.land/google-spam-policies-now-officially-cover-ai-overviews-and-ai-mode-in-search
- [S79] The Star, Reddit cracks down on AI marketing slop (7 Jul 2026): https://www.thestar.com.my/tech/tech-news/2026/07/07/reddit-is-cracking-down-on-ai-marketing-slop-with-its-own-ai
- [S80] Search Engine Journal, Buying Reddit is the new link farm (29 Jun 2026): https://www.searchenginejournal.com/buying-reddit-to-win-ai-citations-is-the-new-link-farm/578016/
- [S81] Ahrefs, Self-promotional content experiment (2026): https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/
- [S82] Seer Interactive, The listicle window is closing (25 Feb 2026): https://www.seerinteractive.com/insights/the-listicle-window-is-closing-in-ai-search-30-decline-mom
- [S83] Ahrefs, Self-promotional best lists study: https://ahrefs.com/blog/best-lists-research/
- [S84] Ahrefs, Schema and AI citations (May 2026): https://ahrefs.com/blog/schema-ai-citations/
- [S85] PPC Land, Scrunch self-ranked brands study (Sep 2026): https://ppc.land/self-ranked-brands-gain-ai-recommendations-from-4-to-7-scrunch-finds
- [S86] GSQi, August 2026 spam update case studies: https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/
- [S87] eMarketer, Reddit's GEO crackdown: https://www.emarketer.com/content/reddit-geo-crackdown-could-raise-stakes-ai-visibility-strategies
