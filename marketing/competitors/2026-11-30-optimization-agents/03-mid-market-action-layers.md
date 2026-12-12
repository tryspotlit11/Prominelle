# Mid-market action layers: how GEO tools turn tracking into fixes

_Research note, 30 Nov 2026. Part 03 of the optimization-agents research set._
_Scope: the layer **after** tracking (recommendations, actions, agents, delivery, proof of impact)._
_Deep: Peec AI, AthenaHQ, Scrunch, Writesonic, Otterly. Brief: Goodie, Semrush, Ahrefs, SE Ranking, Surfer, HubSpot._

**How to read the labels**
- **O** = Observed. Seen on the vendor's own page (or its acquirer's / its own press release) on **30 Nov 2026**. The page's own date is given when it has one.
- **R** = Reported. A third party said it (press, reviews, competitors). Competitor-written reviews are marked "(competitor)".
- **Unknown** = I could not find it. Nothing here is guessed.
- Numbers in square brackets, like [P3], point to the Sources list at the end.

---

## 0. Comparison table (Nov 2026)

| Tool | Action layer and launch | How items are ranked | Agent(s) | What it can actually execute | How it shows a fix worked | Price that unlocks actions / agents |
|---|---|---|---|---|---|---|
| **Peec AI** | "Actions", beta 10 Feb 2026; redesigned 21 Oct 2026 (O) | 5-level "Relative impact" (Very low to Very high), one scale for all types; formula not published (O) | **Peec Agent** (21 Oct 2026) in the sidebar, skills, memory, 25+ connectors; **Routines** (scheduled agent jobs, 25 Nov 2026) (O/R) | Through connectors (Webflow, Contentful, Wix, Linear, HubSpot, lemlist, Clay...). Content editor exports HTML/TXT. No native publish documented (O) | "Impact" page: amber/green day markers on the visibility chart. Says it "doesn't establish" cause. GA4 AI referrals, server-log bot visits (O) | All plans, from $95/mo. Agent credits 500 / 750 / 1,000 per month (O) |
| **AthenaHQ** | Insights queue + Content opportunities + Site Health fixes + Outreach + Oracle (O) | Impact and Effort bars; numeric relative score for content; **ACE** 0 to 1 citation-likelihood model (Enterprise) (O) | "Ask Athena" chat, content optimization agent, "Fix with Athena" (O) | Push approved page edits to a CMS (Sanity, Contentful), export, or dev ticket; **checks the live page ~24 h later** (O). Outreach drafts open your mail client; it does not send (O) | Site Health issues flip to Fixed / Verified only when a re-audit confirms; content metrics with publish-date markers (O) | Free Essential (300 credits); Starter $295/mo (3,600 credits); ACE and advanced agent Enterprise only (O). **Bought by Bloomreach, 16 Nov 2026** (R) |
| **Scrunch** (Sitecore) | Site Optimization, Optimizer, Citation Optimization (12 Nov 2026), Knowledge Studio, AXP / Agent Pages (O) | Pages with **high AI-bot traffic but low citations** first; cited third-party pages by "influence" and "ease of winning" (O) | Knowledge Studio review agents: Compliance, Fact Check, Conflict (O). "Adaptive Optimization" re-optimizes weekly (O) | **Serves an AI-only version of each page at the CDN edge** to AI retrieval bots. In SitecoreAI: stage a change, human approves, publish (O). Outreach via partners (Noble, Stacker, Getfluence) (O) | Akamai case: +364% brand presence, +218% citations on AXP pages vs non-AXP pages (vendor). Measure in 2 to 3 week windows (O) | Core $250/mo includes 10 Optimizer pages; **AXP is Enterprise only, custom price** (O) |
| **Writesonic** | "Action Center" (3 sections) (O); Outreach Agent 5 Nov 2026 (O) | ICE: Impact, Confidence, Effort (O). Docs show Impact tag + 1 to 3 effort bars (O) | **Outreach Agent**: finds the author, drafts, **sends**, tracks replies (O). "Agentic workflows" counted in runs (O) | One-click CMS push (WordPress listed), Article Writer, auto-fix drafts for technical issues, emails from a **pre-warmed Writesonic domain** (O) | Vendor says each action's lift is tracked; Citation Decay; AI traffic via Cloudflare Worker (O). Mechanism not documented | Action Center: Growth $499/mo (trial: 5 on-page + 5 off-page actions/mo), full on Enterprise; Outreach Agent Enterprise add-on (O) |
| **Otterly** | "Recommendations", 16 Apr 2026 (O) | High / Medium / Low "potential visibility gain"; 15 rule-based types (O) | No native agent. API, MCP, Claude Skill, ChatGPT plugin (19 Nov 2026), Marketplace of 100+ workflows (O/R) | Nothing. Advice only. GEO Audit checks, Query Fan-Out (O) | Completing a recommendation **must** add an annotation to the brand chart (O) | Lite €29 (3 recommendations/week), Standard €189, Premium €489 (O, EUR page) |
| **Goodie** | "Optimization Actions" + Content Studio; Goodie 2.0 on 6 May 2026 (O) | "Ranked by impact"; method not shown (O) | Goodie Agent (Skills + Artifacts added 2 Nov 2026), Outreach and Technical agents, Social Agent (Pro+) (O/R) | Content Studio writes and optimizes; publishing not described (O) | AI traffic, revenue attribution and agent analytics on Enterprise (O) | Core $295/mo with 50 agent actions/mo; Pro $999 with 100 (O). Conflicting older figures (R) |
| **Semrush** | AI Visibility Toolkit; Enterprise AIO (O) | Gaps vs competitors; "AI-generated strategic recommendations" (O) | None in the toolkit (O) | Enterprise AIO: content recommendations with live scoring; execution via Adobe Brand Visibility (O) | Log file analysis, GA4 / Adobe Analytics (O) | Toolkit $99/mo; Enterprise AIO custom (O). Adobe owns Semrush since 28 Apr 2026 (O) |
| **Ahrefs** | Brand Radar is data only; "Insights report" listed as coming (R) | Unknown | **Ask Ahrefs** agent (May 2026); **Letaido** agent workspace (12 Aug 2026) (O) | Letaido drafts content, refreshes pages, builds reports (O); GitHub pull requests for site-audit issues (R) | Cited pages show bot visits and AI traffic columns (O) | Letaido $99/mo (O) |
| **SE Ranking (SE Visible)** | "Actions, recommendations and insights"; "Agents" Beta on all plans (O) | Unknown | Beta, not described (O) | Unknown | Unknown | $89 / $189 / $399 monthly (O) |
| **Surfer** | Recommendations now use AI Tracker data, 5 Aug 2026 (O) | "Ranked by impact" (O) | Surfer MCP (beta) for outside agents (R) | Content Editor to write and score (O/R) | AI Tracker monitoring (O) | Unknown (prices conflict) |
| **HubSpot AEO** | Launched 14 Apr 2026, from the XFunnel deal (R) | "Prioritized", with reasoning; method not shown (O) | "Content Agent" shown in images (O) | Blog recommendation becomes a one-click draft in brand voice (O) | "Track the impact in the recommendations panel" (O) | $50/mo standalone (25 prompts, 3 engines); included in Marketing Hub Pro/Enterprise (O) |

---

## 1. Peec AI (peec.ai)

### 1.1 Timeline
- **10 Feb 2026**: "Actions" launched in beta (O, [P2]).
- **21 Oct 2026**: Peec Agent launched and Actions redesigned (O, [P1]). The press release went out on 22 to 23 Oct (R, [P13]).
- **25 Nov 2026**: "Routines" added, recurring agent tasks on a schedule (R, [P12]; also in Agent docs, O, [P4]).

### 1.2 Version 1 of Actions (Feb 2026)
- Two groups (O, [P2]):
  - **Owned media**: articles, product pages, listicles, how-to guides, category pages, comparison pages.
  - **Earned media**: Editorial (publishers), UGC (forums, Reddit, Q&A), Reference (encyclopedias, glossaries).
- Score: "Relative Opportunity Score", Low / Medium / High (O, [P2]).
- Logic: **how often AI cites that source type × how much you appear there vs competitors**. Their words: "High usage + big gap = high opportunity". No weights or thresholds published (O, [P2]).
- Each action showed common phrases, top domains, competitors present, and recommendations (O, [P2]).
- Buttons: Save, Mark as Done, Dismiss. Saved items went to an "Impact" tab, called "your single working queue" (O, [P2]).

### 1.3 Actions now (after 21 Oct 2026)
- Lives under **Optimize** in the sidebar. Only owners can see it (O, [P3]).
- Four goals (O, [P3]):
  1. **Fix how AI reads your site** (technical and accuracy fixes).
  2. **Improve your own pages** (site, social, community channels).
  3. **Get mentioned elsewhere** (placements on third-party sources AI already uses).
  4. **Fix wrong claims AI makes about your brand** (fact-check corrections).
- Examples from the launch post (O, [P1]):
  - Technical: "Let AI crawlers reach your site" (blocked bots, bad sitemaps), "Fix how AI reads your site" (broken Organization schema links, missing H1, thin metadata, llms.txt).
  - On-page: product page gaps (integrations, permissions, workflows, enterprise fit); content edits (summaries, unsupported claims, missing sources); **new page briefs** with structure, headlines, proof points and metadata where competitors are cited.
  - Off-page: roundups, review profiles, forum threads, industry publications, with "information about the people behind them" where available.
- The launch animation shows goal counts: "3 fixes", "74 actions", "114 placements" (O, [P1]).
- **Relative impact**: 3 bars plus a word: Very low, Low, Moderate, High, Very high. It "ranks the action's expected lift against your other actions". One scale for every type, so High on a tech fix equals High on a new page. Formula not published (O, [P3]).
- Correction actions have no visibility estimate, so their impact rating is not based on lift (O, [P3]).
- **Evidence inside one action** (O, [P3]): Overview · Topic, Models, Country · Your page (URL) · Why this matters (citation counts, page type, period) · Competitor evidence (who wins, which sources) · The brief (structure) · What to do (checklist) · Expected outcome · Additional context.
- **Statuses**: New, Planned, In progress, Done, Declined, Expired. Accept moves New to In progress. "Complete on an earlier date" is allowed. Bulk "Accept all" per group. Peec suggestions cannot be deleted, only declined (O, [P3]).
- **Group by**: Goal, What to do, Impact, Earned vs Owned, Topics. **Filters**: models, topics, countries, page types, source types, platforms, owned/earned (O, [P3]).
- **Custom actions**: title, description, steps, topic, page, impact, due date. Overdue turns red. Manual actions can **repeat** daily/weekly/monthly. "Write with agent" drafts them. Drafts are stored only in the browser (O, [P3]).
- **"Copy as prompt"** copies an action's instructions to paste into another AI assistant (O, [P3]).
- Actions have full API endpoints: list, get, create, update, delete, update status, set step completion, list action platforms (O, [P11]). They can also be edited over MCP (O, [P3]).
- Refresh happens "on a set schedule"; interval not stated (O, [P3]).

### 1.4 Fact-check actions (accuracy)
- Two kinds: **"Correct owned content"** (your page) and **"Request source correction"** (ask another site's publisher) (O, [P3]).
- Each shows: claim to correct, verified correction, page to fix, verified passages, why it is a contradiction, prompts that carried the claim, checklist (O, [P3]).
- If a claim stops being contradicted, Peec asks to delete the linked actions (O, [P3]).
- Plan limits: facts per brand 5 / 20 / 50; prompts fact-checked 5 / 10 / 25 (Starter / Pro / Advanced) (O, [P9]).

### 1.5 Content optimization (on-page editor)
- Start from "Create action > Analyze content". Give a live URL or upload a Markdown file, pick page type, topic and prompt (O, [P5]).
- Suggestions are tied to passages (O, [P5]):
  - **Blue edits**: rewrites ready to accept.
  - **Orange edits**: need facts only you know; you supply them, then the agent rewrites.
  - **Coverage gaps**: topics the page misses, each with an Evidence view (AI searches, the prompt, competitor or social content).
  - **SEO tab**: passed / needs attention checks.
- Apply, dismiss, revert, Apply all. Outline tab. "Ask AI" on selected text (O, [P5]).
- An MCP-connected assistant can apply edits; they show as **tracked changes under your name** (O, [P5]).
- Output is **export only**: copy text, or download HTML / TXT. No publishing documented (O, [P5]).

### 1.6 Peec Agent
- Sidebar assistant that reads the current page, brand, date range and filters. "Why did this drop?" works without context (O, [P4]).
- Shortcuts: `/` skills, `@` reference a chart or table, Ctrl+J "point at content" (O, [P4]).
- Press release: "a library of 30 skills", "more than 25 connectors" (R, [P13]). Docs name no built-in skills; you can make custom skills with their own slash command (O, [P4]).
- Memory: up to 100 user notes; project context 4,000 chars; company context 4,000 chars; each can be switched off (O, [P4]).
- Connectors named: Linear, HubSpot, Customer.io, PostHog, Clay, lemlist, DataForSEO, Moz, Contentful, Webflow, Wix (O, [P1]); Notion, Lovable, Google Drive, Framer (O, [P4]).
- **Permissions per tool**: Always allow, Ask, Never. Read tools default to Always; write tools default to Ask. "Auto" mode per chat (O, [P4]).
- **Routines** (O, [P4]): plain-language job + connectors + schedule (daily, weekdays, weekly, monthly, custom) + write access (**Read-only / Ask before changes / Change without asking**) + quality tier + "can ask you questions" + "emails you the results". Each run starts fresh. One run at a time, at least 1 hour apart. Statuses: Done, Needs input, Failed, Skipped. Private to the creator.
- **Credits** (O, [P4], [P9]): Starter 500, Pro 750, Advanced 1,000 per month (agency: 750 to 3,000). Quality tiers: Normal, High (~2x), Max (~3 to 5x). Warnings at 75 / 85 / 90%. No rollover. No automatic overage: the agent stops, but each member still gets 3 messages a day. Add-on packs of 5k / 20k / 50k / 100k credits per month (price not shown on the page I read: **Unknown**).
- Launch promo: 5,000 bonus credits for existing customers for 30 days; up to 5,000 for new sign-ups in their first 24 hours (O, [P1]).

### 1.7 Agent analytics and proof
- **Agent readiness audit** (O, [P6]): runs daily on every tracked domain, **including competitors**. Samples pages from the sitemap. Uses `PeecAudit/1.0`, and fetches the homepage again as GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot (from Peec IPs, so not proof of real bot treatment).
  - 5 levels: **Reachable → Findable → Readable → Operable → Transactable**. Levels 4 to 5 (MCP card, A2A card, UCP) are optional and unscored, so Level 3 is the current max.
  - "Unlock Level N" lists only the checks blocking the next level.
  - Competitor tabs: **"Only you pass"** and **"Only they pass"**.
- **Crawl insights** (O, [P7]): real bot visits from server logs. Integrations: AWS CloudFront, Google Cloud CDN, Cloudflare (Worker), Vercel, WordPress, Akamai, webhook, CSV upload. Bot types: Training, Search, User Query, Other. The Visited URLs table joins bot visits with **retrievals, citation rate and topics** per URL. Limits 4.5M / 13.5M / 31.5M bot visits a month.
- **AI referrals** (O, [P8]): GA4 via OAuth. About 79 AI source domains. Sessions, conversions, conversion rate, revenue, landing pages. Google AI Overviews / AI Mode count as Organic in GA4, so they are missed. Peec calls it "a minimum estimate".
- **Impact page** (O, [P3]): chart of visibility, sentiment, position or share of voice. **Amber marker = action moved to In progress. Green marker = Done.** Click a marker to open the action. Peec says this "doesn't establish" that the action caused the change (O, [P1]).

### 1.8 Pricing (O, [P9], [P10])
- Brands: Starter $95, Pro $245, Advanced $495 per month; 15% off yearly; Enterprise custom. 50 / 150 / 350 prompts, 3 models each, extra model $30 / $70 / $140.
- Actions, Agent, gap analysis: **all plans**. API: Pro and up. Looker: Advanced and up.
- Agencies: Essential $245 (10,000 credits), Growth $495 (25,000), Scale $795 (65,000), Comprehensive custom. Here a "credit" is a slot: 1 prompt × 1 model × 1 day. Pitch workspaces last 7 days.

### 1.9 Criticism
- Writesonic (competitor, 22 Feb 2026): only 4 to 5 items per category, Earned tasks repeat ("create content elsewhere or get mentioned"), no content writer, no technical audit, impact view "only tracks whether you completed a task" (R, [P14]). Much of this predates the Oct redesign.
- GeoTracker (competitor): Peec suggestions are directional, e.g. "Consider joining the conversation", with no drafted copy (R, [P15]).
- AirOps (competitor): price is the most common complaint; older "doesn't help you fix" reviews may be out of date (R, [P16]).
- I found **no independent hands-on review of Peec Agent** yet (Unknown).

---

## 2. AthenaHQ (athenahq.ai)

### 2.1 Timeline
- **Sep 2025**: Athena Citation Engine (ACE) announced for enterprise (vendor blog title seen in search, [A3]).
- **28 May 2026**: "The Science of AI Citation" with ACE validation data (O, [A2]).
- **29 Jul 2026**: Free Essential plan and $295 Starter added (R, [A11]).
- **Jul to Nov 2026**: many MCP write tools added (content, outreach, Site Health, brand kits) (O, [A10]).
- **16 Nov 2026**: **Bloomreach acquired AthenaHQ**. Price not disclosed. Team joins Bloomreach. Customers unchanged (R, [A12]). First combined use cases "early 2027" (R, via search summary of trade press).

### 2.2 How insights become work
- **Insights page** = a prioritized to-do queue (O, [A4]).
  - Inputs: tracked prompt performance, competitor shifts, **search volume changes**, Google Search Console and GA4 data.
  - Made by "AI recipes" during scheduled data runs. Only "material changes" create cards.
  - The queue has a cap. A **"Queue full"** badge means you must clear items before new ones arrive.
  - An open insight **expires after 21 days** untouched.
  - Card types: Prompt, Content, Competitor. Each shows **Impact and Effort bars**.
  - Card back side: "Supporting Data". Front: editable **action checklist**. Checking all steps asks you to mark it done.
  - Discard needs a **reason** (not relevant, already addressed), with an 8-second undo.
  - "Ask Athena" opens chat with the card prefilled.
- **Content opportunities** (same page): Create or Optimize, with a numeric relative **Score**. Badges: idea, Brief ready, Draft ready (O, [A4]).

### 2.3 Content flow
- Types: **Draft** (new article), **Snipe** (target a competitor's page), **Optimize** (existing page), **Slice** (split into pieces), blank editor (O, [A7]).
- Flow: pick topics → generate a brief → you approve the brief → full article (O, [A7]).
- Publish / Update / Track: connect to a CMS or mark as a live URL; schedule publish (O, [A7]).
- Tracking columns per piece: AI citations, AI positions, organic search, site analytics, **Citation Freshness**. Date markers on charts "don't prove causation" (O, [A7]).
- **ACE** (O, [A2]):
  - Scores content 0 to 1 for likelihood of AI citation. Trained "on citation outcomes, not on quality scores".
  - Loop: build brand context → draft several candidates → score each → keep the best → make variations → re-score → check claims and brand fit → publish.
  - Validation: 1,761 articles live 90+ days. Bottom decile cited 38.6%, top decile 87.0%. r = 0.90 at decile level. Most useful above ~0.73.
  - Own caveats: correlation, not a controlled test; decile-level correlation looks stronger than article level.
  - Six factors listed: source authority (high), query relevance (high), content specificity, brand/entity clarity, freshness, structured formatting.
  - ACE is **Enterprise only** (O, [A1]).

### 2.4 Site Health and the delivery board (the strongest "execution" design here)
- Site Health checks AI crawler access with purpose badges (Training, Retrieval, Search, Agent). Live probe results include **"Challenged"** (bot protection served a captcha) (O, [A5]).
- Readiness score from six checks: bots not blocked by bot detection, homepage reachable, text readable without JS, sitemap, structured data, no page too large (O, [A5]).
- "Content review" judges whether each page **answers the questions it is cited for** (O, [A5]).
- **Retired checks**: API, MCP, llms.txt, markdown, accessibility, brand-name, trust-page, login-wall, redirect-pattern (O, [A5]). They removed llms.txt from scoring.
- Priority: "Fix first" = top 5 issues; "Pages to work on" = 5 weakest pages by win rate; pages inside an issue ranked by **AI citation impact**; glyphs Fix now / Fix soon / Nice to have; "Estimated gain" headroom, labeled as not a forecast (O, [A5]).
- Issue status: Open, In progress, **Fixed, Verified**. You can only set Open / In progress. Fixed and Verified are set **automatically when a later audit confirms** (O, [A5]).
- Fix tools: in-place fix for titles, summaries, structured data (before/after view); "Fix with Athena" for body text; **"Copy developer ticket"** (markdown with issue, evidence, steps) (O, [A5]).
- **Optimizations Delivery Board** (O, [A6]):
  - Columns: All, In progress, Ready to apply, Applied.
  - Card badges include Draft, Needs review, Approved, **Page changed since draft**, Replaced.
  - Approve or reject each change inside a version.
  - Deliver by **CMS push** (Sanity, Contentful), **export** (Markdown/HTML/dev ticket), or "Mark as applied".
  - **Live content check about 24 h later.** If the live page differs: "Live content differs from the approved version" → Compare → Retry verification.
  - JSON-LD cannot be pushed automatically.

### 2.5 Outreach and Oracle
- **Outreach** (O, [A8]): list of URLs AI cites for your prompts, with citation %, estimated monthly impressions, total citations, "brand mentioned?", and which competitors appear. "Find author" and "Draft message" cost **0.1 credit each** (failed rows free). It **does not send**: "Open in mail client" prefills your own email app. Kanban: Todo, In Progress, Done, Rejected. Premium only.
- **Oracle** (O, [A9]): needs at least 25 verified facts in the Knowledge Base. Scans the latest run (cap ~100,000 responses). Finds wrong claims, contradictions inside your own facts, and models that disagree with each other. Shows inaccuracy rate and accuracy by model. Links to "remediation drafts" (how they are made: Unknown).
- **MCP** write tools (O, [A10]): `create_content`, `add_content` (store a finished article as a draft), "Mark content as published" (renamed from `publish_content` in Oct for clarity), five Outreach tools (Oct 2026), nine Site Health tools (Nov 2026), brand kit tools (Nov 2026).

### 2.6 Pricing (O, [A1])
- Essential: free, 300 credits.
- Starter: $295/mo, 3,600 credits, 1-month rollover, 11 models; on-page and off-page actions; content optimization agent.
- Enterprise: custom; ACE, Athena Recommendation Engine, Knowledge Base, Oracle, advanced content agent.
- "1 credit = 1 AI response". Grok answers cost 5 credits (O, [A10]).

### 2.7 Criticism
- Tellr (competitor, 13 Oct 2026): "far better at showing what is wrong than at fixing it"; generated content generic and needs heavy editing; outreach suggestions generic; credits feel unpredictable because prompts × models × regions all burn the same pool (R, [A13]).
- Profound (competitor): some Action Center actions "appear underdeveloped" (R, [A14]).
- G2 rating reported as 5/5 from 48 reviews (R, [A13]).

---

## 3. Scrunch (scrunch.com, now a Sitecore company)

### 3.1 Timeline
- **22 Jul 2025**: $15M Series A to build **AXP**; AXP was in pilot with select enterprise customers (O, [S15]; R). Total raised reported as $19M (R).
- **3 Jun 2026**: **Sitecore acquired Scrunch** (O, [S1]). Note: the brief said May 2026; the press release is dated **3 June 2026**. Price undisclosed; Bloomberg reported about **$225M** (R, [S2]).
- **"07.08.2026"** (format unclear, July 8 or Aug 7): AXP framed as a full platform: Observe → Understand → Deliver (O, [S5]).
- **Aug to Nov 2026**: Knowledge Studio, Site Optimization, Agent Pages and Content Generation all launched "in the past 100 days" before 12 Nov (O, [S9]).
- **12 Nov 2026**: **Citation Optimization** and Imposter Detection launched at Sitecore Symposium (O, [S9]).

### 3.2 From insight to action
- Three stages (O, [S5]):
  - **Observe**: "Signals" flags meaningful changes; "Explorer" is self-serve analytics.
  - **Understand**: "Site Optimization" checks how agents access and move through your site and gives a prioritized page-by-page fix list. No CDN needed for this part.
  - **Deliver**: "Universal Optimization" serves token-light, JavaScript-free HTML to agents (busy pages prerendered, others rendered on the fly). "Adaptive Optimization" applies **approved** recommendations and **re-optimizes week over week**.
- **Which pages first** (O, [S8]): pages with **high AI-bot traffic but few citations**. Their logic: AI agents visit to answer questions, but your page is not shaping the answer. Then add prompt importance and competitor gaps. Then audit with Site Optimization, fix content, deliver via Agent Pages. Measure lift over **2 to 3 week** windows.
- **Optimizer** builds an AI-tuned version of a page from page intent, target persona, tracked prompts and site sources (O, [S7]).
- **Citation Optimization** (O, [S9]): for each prompt, finds cited third-party pages, ranks them by **influence** and **how easy it is to win a place**, shows where competitors appear instead, and drafts pitches from your approved brand info. Partners Noble, Stacker and Getfluence automate outreach steps.
- **Imposter Detection** (O, [S9]): finds fake brand sites cited by AI and starts a takedown. Scrunch says 17% of Fortune 500 firms had an impostor site cited.
- **Knowledge Studio** (O, [S12]): pulls internal knowledge (Notion, SharePoint, files) into approved "Knowledge Documents". Three agents review: **Compliance Agent** (sensitive or internal data), **Fact Check Agent** (what outside AI believes vs approved facts), **Conflict Agent** (AI belief vs your website). All comments must be resolved before approval. Feeds AXP and "Content Gaps" briefs. Beta, free on enterprise plans.
- **Zapier**: a Signal can trigger a workflow in other tools (O, [S11]).

### 3.3 AXP / Agent Pages: how it works technically
- **Routing**: your CDN sends AI user agents to the "Agent Pages origin". Cloudflare is the example (O, [S6]).
- **Who gets it**: only **real-time AI retrieval bots**, e.g. ChatGPT-User and PerplexityBot. "Not search indexing bots." **Googlebot and Bingbot are not routed** (O, [S6]).
- **Same URL**: the AI bot gets an optimized version at the existing URL (O, [S6]).
- **What the bot receives**: clean, server-rendered HTML with no JS dependency; dynamic parts removed; structured summaries and context blocks added; entities and claims made clearer; approved page or template changes applied (O, [S7]). Third parties add: tracking parameters stripped, missing JSON-LD added (R).
- **Token savings**: demo pages claim e.g. 98.9% fewer tokens on one docs page (O, [S4], demo only).
- **Setup in the app** (O, [S7]): Content Delivery → pick domain → "Add Content" (URL path + Markdown/HTML) → **see before/after renders (human view vs AI view)** → Deploy. Version history and an activity log.
- **CDNs**: vendor page says "direct CDN and hosting integrations" without a list (O, [S7]). Reviews name Cloudflare, Akamai, Vercel or CloudFront; they disagree (R, [S13], [S14]).
- **Bot detection**: not described by Scrunch (Unknown). An independent engineer describes classification by headers, IP reputation and behaviour, with classes training / retrieval / agentic, and warns that user-agent strings can be spoofed and agentic browsers look like normal Chrome (R, [S13]).
- **Cloaking**: Scrunch's defence is that only AI retrieval bots get the alternate page and search indexers do not (O, [S6]). Several SEO reviewers say it still looks like cloaking and needs independent proof (R, search summaries). I found **no statement from Google or any AI platform** on this (Unknown).
- **Results**: Akamai pages with AXP vs similar pages without: **+364% brand presence on non-branded prompts, +218% citations** (vendor, O, [S1]). No independent check found.

### 3.4 Inside SitecoreAI (the acquirer's version)
- Each page gets **Page citability** and **Page retrievability** scores out of 100 (O, [S10]).
- Each recommendation names the component and field, the replacement text, and the content it analyzed (O, [S10]).
- "Apply" creates a **new version** of the content item; then the normal workflow approval; then publish (O, [S10]).
- Items Sitecore cannot apply are listed under "Not found" for manual edits (O, [S10]).
- Sitecore's own caveat: applying recommendations "does not guarantee" citation changes (O, [S10]).
- Newsletter: "suggest → stage in one click → a team member approves each change → reviewed and rescored" (O, [S11]).

### 3.5 Why Sitecore bought it
- Press release: brands must "move from gaining insight to taking action"; Scrunch recommendations will be automated inside SitecoreAI Content Management, Content Marketing and DAM (O, [S1]).
- Sitecore CMO's picture: marketers open Sitecore each morning, review AI content recommendations, approve with a click (R, [S2]).
- Context: Adobe bought Semrush; HubSpot bought XFunnel. Big content platforms want the "act" layer next to their CMS (R, [S2]).

### 3.6 Pricing (O, [S3])
- **Core $250/mo**: 15,000 AI responses, 8 engines, daily, 5 competitors, **10 citation targets/mo**, **100 fact-checked pages/mo**, **Optimizer 10 pages optimized + 10 generated/mo**, AI agent traffic for 1 domain, MCP.
- **Enterprise custom**: AXP ("Pages served via Agent Pages") only here; API keys; Data Studio.
- Older reviews list Explorer $100 / Growth $500 (R, [S14]). These conflict with the current page.

### 3.7 Criticism
- GetMint (competitor): setup complexity, CDN connections not fully supported, strict data caps, diagnoses gaps but did not write content (before Content Generation shipped) (R, [S14]).
- GeoTracker (competitor): "Optimization guidance" rated low for actionability (R, [P15]).

---

## 4. Writesonic (writesonic.com, GEO / AI visibility)

### 4.1 Timeline
- By **Feb 2026**: Action Center live with three sections (O, [W9]).
- **Sep 2026**: Citation Decay available to customers (O, [W5]).
- **4 Nov 2026**: platform rebuilt into **See / Act / Share** sidebar; Fact Check, rebuilt Sentiment, Citation Decay (public), Social citations, Shopping, ChatGPT follow-up forms (O, [W4], [W5]).
- **5 Nov 2026**: **Outreach Agent** press release; "first agent on a platform rebuilt so agents and people work in one workflow" (O, [W6]).

### 4.2 Action Center
- Three sections (O, [W3]):
  - **Fix Technical Issues**: robots.txt blocking AI crawlers; broken or non-indexable pages (404, noindex, canonical errors, auth walls).
  - **Get External Mentions**: high-authority third-party sites where competitors are cited and you are not; UGC and community sites.
  - **Boost Content Visibility**: create content "inspired by websites winning in AI citations"; refresh pages.
- Each item shows **What this shows / Why it matters / Pro tip** (O, [W3]).
- Scores: **Impact tag** (Medium/High) and **Effort bar** (1 to 3, green to red). Statuses Unresolved / In-progress / Resolved. A **"Next analysis" countdown timer** to the next re-scan (O, [W3]).
- Marketing page (O, [W2]): ranked by **ICE** (Impact, Confidence, Effort); "15+ GEO levers" (structure, FAQs, freshness, comparison tables, self-contained passages, expert quotes, brand mentions); **"push to your CMS in one click"**; per-issue state Fixed / Fixing / Queued; third-party and Wikipedia pages citing competitors ranked by Domain Rating; "track when each citation goes live"; Reddit threads with guidelines and contribution tracking; digital PR; robots.txt fixes; site audit with **auto-fix drafts**; server-side tracking finds **404/500 errors served only to AI bots**. Workflow "Prioritize, Act, Verify, Measure, Iterate, Track", "five of six automatic".
- Content optimization issue tiers: **Critical** (schema gaps, title-content mismatch), **Important** (missing key points, FAQs, comparison tables), **Enhancements** (author credentials, brand mentions), plus freshness (O, [W8]).
- Feb 2026 post (vendor, about itself): "50 to hundreds" of action items; content actions open Article Writer (~15 min per article); outreach templates sent via Chatsonic (O, [W9]).

### 4.3 Outreach Agent
- Targets pages the brand does not own (O, [W6]).
- Steps: **find the author of a cited page → draft a personalized email → send → flag replies** (O, [W5]).
- Human control: edit messages, **approve each send, or bulk-select and let it run** (O, [W5]).
- Sends from a **pre-warmed Writesonic domain**, so your own domain is "never at risk" (O, [W4]).
- Early access, add-on, on request for **Enterprise** customers (O, [W5], [W1]).
- Supporting data from the release: in a study of 2,000 brands, a YouTube or Reddit mention made a brand **3x+ more likely** to appear in an AI answer, own-site mention 1.3x; engines agree on no more than 24% of cited sources (O, [W6], vendor research).

### 4.4 Other "act" inputs
- **Fact Check**: wrong AI claims linked to the page AI cited (O, [W5]).
- **Sentiment**: each negative claim traced to the exact page and **paragraph** (O, [W5]).
- **Citation Decay**: each cited page gets Rising / Holding / **Faded**, plus a "half-life" (O, [W5]).
- **Social citations**: YouTube, LinkedIn, Reddit, with creator metrics to pick outreach targets (O, [W5]).
- **MCP**: 124 tools incl. `get_actionables_dashboard`, OAuth, any paid plan (O, [W7]). Earlier pages said 13 or 87 tools (conflict, R).
- AI crawler tracking via a **Cloudflare Worker** or Logpush (O, [W11]).

### 4.5 Pricing (O, [W1])
- Starter $99 ($79 yearly), Basic $249 ($199), Growth $499 ($399), Enterprise custom.
- **Action Center**: none on Starter/Basic; Growth = "limited trial: 5 off-page + 5 on-page actions/mo"; Enterprise full.
- **Agentic workflows**: trial runs 10 / 50 / 100; full on Enterprise.
- **Outreach Agent**: Enterprise only.
- WordPress and Search Console on all plans; GA4/Looker on Enterprise.

### 4.6 Results and criticism
- Vendor case: Maestra "from zero AI visibility to multiple six-figure deals" in 60 days, largest $350K+ ACV (O, [W2]). Not verified.
- Profound (competitor, 8 Nov 2025): nearly every action rated high impact, so no clear start; irrelevant topic ideas; outlines with only H2/H3; draft graded C-; outreach emails unlikely to get replies; "123 hours saved" claim overstated (R, [W10]).
- Unite.ai (older): "Optimize" button disabled as "coming soon" (R, search summary). May be out of date.

---

## 5. Otterly.ai

### 5.1 Timeline (all O, [O1] changelog)
- 16 Apr 2026: Recommendations.
- 27 May 2026: Public API + one-file Claude Skill. 2 Jun 2026: Marketplace of 100+ workflows (R, [O6]).
- 8 Jun 2026: MCP server (OAuth 2.0).
- 25 Jun 2026: **Query Fan-Out** in GEO Audit (ChatGPT, AI Mode, AI Overviews); chosen queries can be tracked.
- 4 Aug 2026: **Agent Analytics** (log file upload, webhook, Cloudflare, WordPress plugin); recommendations export.
- 5 Oct 2026: completed recommendations and notes show as **annotations on the brand chart**.
- 21 Oct 2026: Brand Profiling (attributes, objections, claims vs competitors).
- 10 Nov 2026: new credit-based pricing, prices unchanged, unlimited GEO audits.
- 19 Nov 2026: **official ChatGPT plugin**; with write permission it can add prompts and run GEO audits.

### 5.2 Recommendations (O, [O2])
- Appear only after **15+ prompts, 3+ competitors and 3 days of data**. Refresh **every 7 days**.
- Tabs: Suggested → To-Do (with internal notes) → Archive. **Completing one requires adding an annotation** to the "Brand performance over time" chart.
- Each shows **Reasoning** (why, from your data) and **Suggestion** (what to do).
- Impact: High / Medium / Low by "potential visibility gain". No formula.
- No custom recommendations. No sync to task tools.
- **15 rule-based types** with clear triggers:

| # | Name | Area | Trigger |
|---|---|---|---|
| 1 | Prompt Count | General | under 15 prompts per country |
| 2 | Branded Prompts | General | a branded prompt exists |
| 3 | ToFu Prompts | General | top-of-funnel prompts over 10% |
| 4 | Crawlability Check | General | zero domain citations on an engine |
| 5 | Brand Mention Check | General | zero mentions on all prompts |
| 6 | Content Partnerships | Off-page | competitor cited in blogs/brand pages, you are not |
| 7 | Reddit Conversations | Off-page | competitor cited on Reddit, you are not |
| 8 | Media Article Inclusion | Off-page | competitor cited in media, you are not |
| 9 | Say Thank You (Media) | Off-page | your brand cited in media |
| 10 | Write a Press Release | Off-page | competitor visible on high-volume prompts |
| 11 | Create YouTube Videos | Off-page | competitor cited in video sources |
| 12 | Collaborate with YouTubers | Off-page | competitor cited in video sources |
| 13 | Social Media Conversations | Off-page | competitor cited on social, you are not |
| 14 | Create Content On-Page | On-page | zero mentions and citations while a competitor shows |
| 15 | Improve Existing Content | On-page | zero mentions but your domain ranks on Google |

### 5.3 GEO Audit and Chrome extension
- Rebuilt in 2026: legacy domain/URL audits removed after 19 Mar 2026, replaced by **Crawlability Checker** and **Content Checker** (R, search summary of Otterly blog, [O9]).
- Crawlability Checker checks robots.txt **and firewall/CDN** (bot protection "often blocks AI crawlers silently") (O, [O5]). Bots named: GPTBot, PerplexityBot, ClaudeBot, Google-Extended, Bingbot (O, [O5]).
- Content Checker scores Static Content, AI Readiness, Structured Data (R, search summary). Scale not shown (O, [O5]).
- Marketplace item fetches a page as OAI-SearchBot, ChatGPT-User, PerplexityCrawler or Googlebot and compares static vs rendered HTML (R, search summary).
- Chrome extension "OtterlyAI GEO Audit Scanner", listed 19 Feb 2026: EEAT score, AI visibility analysis, prompt optimizer (R, Chrome Web Store snippet, [O8]; the listing did not load for me).

### 5.4 Pricing (O, [O3], [O4])
- Lite €29, Standard €189, Premium €489 per month (EUR page; USD shown by location; 15% off yearly). Otterly says prices did not change on 10 Nov 2026.
- Credits: 2,000 / 15,000 / 50,000. 1 credit = 1 prompt × 1 engine × 1 check. Claude = 3 credits.
- Recommendations: **3 per week on Lite**, unlimited on Standard and Premium.
- API/MCP: 2,000 / 5,000 requests a month on Standard / Premium. Agent Analytics: 200k / 1M events.

### 5.5 Complaints
- From 11 Reddit posts collected by a competitor site (R, [O7]): recommendations "kept repeating listicle and competitive-article suggestions" (Oct 2026); results differ when the same prompt runs twice; measuring impact is left to the user. GEO Audit got praise, not complaints.

---

## 6. Goodie AI (higoodie.com), brief
- **6 May 2026**: Goodie 2.0 adds "function-specific agents" for competitive gaps, optimization briefs and prompt prioritization (O, [G3]).
- **20 Aug 2026**: Brand Command (narrative gaps traced to source) (R, [G4]). **2 Nov 2026**: Skills and Artifacts added to Goodie Agent (R, [G4]).
- **Optimization Actions**: content, earned media, social, technical; "ranked by impact"; a **media map** for earned outreach; engagement plans for Reddit and YouTube (O, [G2]).
- Content Studio writes new pages and optimizes old ones from your citation and gap data (O, [G2]).
- Software **plus "forward-deployed AEO experts"** who help prioritize (O, [G2]).
- MCP is **read-only** (O, [G2]).
- Pricing (O, [G1]): Core $295/mo (yearly) with **50 agent actions/mo** and 40M agent tokens; Pro $999 with 100 actions, Social Agent; Enterprise adds Brand Command, revenue attribution, agent/crawler analytics. Conflict: a 12 Nov 2026 article says Core $399 and 10 / 30 / 60 actions (R, [G5]). The price cut to $295 was logged in Oct/Nov 2026 (R, [G4]).
- Vendor case numbers (not verified): Rathbones +106% AI citations, Dermalogica +127% AI-driven conversions (O, [G2]).

## 7. Semrush, brief
- Adobe **completed** the Semrush purchase on **28 Apr 2026** (O, [SM4]).
- **AI Visibility Toolkit** $99/mo: 25 prompts, Brand Performance with "AI-generated strategic recommendations", gap reports, AI Search Site Audit up to 100 pages. No agents (O, [SM1]).
- **Enterprise AIO** (custom): prioritized content recommendations, deep content audits, **live performance scoring**, log file analysis, GA4/Adobe Analytics, and a link to Adobe Brand Visibility for "agentic execution" (O, [SM2]).
- **27 May 2026**: one shared brief and scoring flow for SEO and AI search, scored side by side (O, [SM3]).
- Feb 2026: Agent Analytics in AIO (AI-bot-only log view) (R, search summary of Semrush news, [SM6]).

## 8. Ahrefs, brief
- Brand Radar itself gives data, not fixes (R, reviews). Ahrefs lists an "Insights report for actionable next steps" as coming (R, search summary of Ahrefs blog).
- **May 2026**: cited pages get **"Bot visits"** (from Bot Analytics) and **"AI traffic"** (from Web Analytics) columns (O, [AH1]). **Ask Ahrefs** (formerly Agent B) agent that runs API queries and applies filters itself; free in beta (O, [AH1]).
- **Jun 2026 post**: Bot Analytics verifies bots and tags fakes as "(spoofed)" (O, [AH2]).
- **12 Aug 2026**: **Letaido**, an agent workspace, $99/mo, unlimited users (O, [AH4]; R, [AH5]). It reads Brand Radar, finds sources citing competitors instead of you, flags AI hallucinations about your brand on a schedule, drafts content and refreshes pages (O, [AH4]). Reported: it can open GitHub pull requests for severe site-audit issues (R, search summary).
- Oct 2026: prompts get topic categories, funnel stage and intent labels via API (R, search summary of Ahrefs API changelog, [AH6]).

## 9. SE Ranking (SE Visible), brief
- Pricing page lists "Actions, recommendations and insights" and **"Agents" (Beta) on Basic, Core and Agency**; "Content gaps" marked "Soon" (O, [SE1]).
- $89 / $189 / $399 per month (20% off yearly), 75 / 200 / 1,000 prompts; API and MCP on all plans (O, [SE1]).
- An "Opportunities" tab suggests Reddit engagement and asking for mentions in often-cited articles (R, competitor, [SE2]).
- What the agents do: **Unknown**.

## 10. Surfer, brief
- **5 Aug 2026**: Recommendations use AI Tracker data in three types: **Mentions to earn** (trusted sources missing you), **Sentiment to fix**, **Topics to cover** (prompts where competitors are cited) (O, [SU1]).
- The Content Editor writes and scores the fix; Surfer MCP (beta) lets outside agents plan, write, score and optimize using AI Tracker data (R, [SU2]).
- Reviews: the loop is real, but AI tracking is a side feature with no bot analytics (R, [SU3]).

## 11. HubSpot AEO, brief
- Launched **14 Apr 2026** from XFunnel, which HubSpot agreed to buy in Oct 2025 (R, [H4]; O, [H3]).
- Recommendations: new content to write, outreach, social posts, YouTube topics; each shows its reasoning; tied to CRM context (O, [H1]).
- A blog recommendation becomes a **one-click research-backed draft in your brand voice**; "track the impact in the recommendations panel" after publishing (O, [H2]).
- $50/mo standalone (25 prompts; ChatGPT, Perplexity, Gemini); included in Marketing Hub Pro/Enterprise; labelled Beta (O, [H1], [H2]).

---

## 12. Patterns across the tools

**The shared loop**
1. Detect a gap from tracking data (prompt lost, competitor cited, source missing you, wrong claim, crawl problem).
2. Put it into a bucket: **technical / own pages / earned mentions / accuracy**. Almost everyone uses these four.
3. Rate it: a relative impact label (Peec, Otterly) or impact × effort (Athena, Writesonic). Nobody publishes the formula.
4. Attach evidence: prompts, cited URLs, competitors, counts.
5. Give a checklist or brief.
6. Status workflow: new → accepted → in progress → done / declined, with expiry.
7. Hand off: brief, draft, dev ticket, export, CMS push, or outreach email.
8. Show proof: markers on a visibility timeline, plus bot visits and GA4 AI referrals.

**Where they differ**
- **Peec**: a general agent + connectors + scheduled routines. Breadth, not deep execution.
- **AthenaHQ**: the most complete delivery chain (approve → push → verify live page → auto-verify by re-audit) and a scoring model (ACE).
- **Scrunch**: changes what AI bots receive at the edge, without touching the human site. Enterprise only.
- **Writesonic**: does the work itself (articles, CMS push, outreach emails sent from its own domain), but gates it behind $499+ / Enterprise.
- **Otterly**: cheap, rule-based, transparent triggers, no execution; bets on MCP, ChatGPT plugin and community workflows.

**Gaps nobody has closed (as of 30 Nov 2026)**
- No tool proves cause. Peec and AthenaHQ say so in their own docs.
- No scoring formula is published by anyone.
- Outreach is weak: Athena does not send; Writesonic sends but only on Enterprise; Peec routes to lemlist/Clay.
- Edge delivery (AXP) is enterprise-only, unproven independently, and has an open cloaking question.
- Re-running the same prompt changes results, and recommendations repeat (Otterly complaints).

---

## 13. Conflicts and unknowns
- **Scrunch acquisition date**: 3 June 2026 (Sitecore release), not May 2026.
- **Scrunch prices**: current page Core $250 vs older reviews Explorer $100 / Growth $500.
- **Writesonic MCP tool count**: 124 (current doc) vs 13 / 87 (older pages).
- **Writesonic Action Center gating**: its own Feb 2026 post says both "Enterprise only" and "on Growth $499"; current pricing says Growth gets a 5 + 5 action trial.
- **Goodie Core**: $295 with 50 actions (pricing page) vs $399 with 10 actions (12 Nov 2026 article).
- **Peec launch date**: blog 21 Oct, press release 22 to 23 Oct 2026.
- **Peec agent add-on credit price**: Unknown.
- **Scrunch blog dates** ("07.08.2026", "06.11.2026"): day/month order unclear.
- **How Peec, Otterly, Athena or Writesonic compute impact**: Unknown for all.
- **Independent proof that any action layer lifts visibility**: none found.

---

## Sources

All seen on 30 Nov 2026.

**Peec AI**
- [P1] https://peec.ai/blog/turn-opportunities-into-impact-with-peec-agent-and-actions (O, 21 Oct 2026)
- [P2] https://peec.ai/blog/introducing-actions (O, 10 Feb 2026)
- [P3] https://docs.peec.ai/actions.md (O)
- [P4] https://docs.peec.ai/agent.md (O)
- [P5] https://docs.peec.ai/content-optimization.md (O)
- [P6] https://docs.peec.ai/agent-readiness.md (O)
- [P7] https://docs.peec.ai/crawl-insights.md (O)
- [P8] https://docs.peec.ai/ai-referrals.md (O)
- [P9] https://peec.ai/pricing (O)
- [P10] https://peec.ai/pricing-agencies (O)
- [P11] https://docs.peec.ai/llms.txt (O)
- [P12] https://anythingengineoptimization.com/item/2026-10-21-peec-ai-launches-peec-agent-redesigns-actions-for-ai-search/ (R)
- [P13] https://finance.yahoo.com/technology/ai/articles/peec-ai-launches-peec-agent-161300334.html (R, press release)
- [P14] https://writesonic.com/blog/peec-vs-writesonic-actions (R, competitor, 22 Feb 2026)
- [P15] https://geotrackerai.com/blog/ai-visibility-tools-action-gap (R, competitor)
- [P16] https://www.airops.com/blog/peec-ai-reviews (R, competitor)

**AthenaHQ**
- [A1] https://www.athenahq.ai/pricing (O)
- [A2] https://athenahq.ai/blog/the-science-of-ai-citation (O, 28 May 2026)
- [A3] https://athenahq.ai/blog/announcing-athena-citation-engine-ace (search snippet only)
- [A4] https://docs.athenahq.ai/guides/insights.md (O)
- [A5] https://docs.athenahq.ai/guides/site-health.md (O)
- [A6] https://docs.athenahq.ai/guides/site-health-optimizations.md (O)
- [A7] https://docs.athenahq.ai/guides/content.md (O)
- [A8] https://docs.athenahq.ai/guides/outreach.md (O)
- [A9] https://docs.athenahq.ai/guides/oracle.md (O)
- [A10] https://docs.athenahq.ai/api-reference/changelog (O)
- [A11] https://industry-lens.com/companies/athenahq (R)
- [A12] https://agilebrandguide.com/as-ai-reshapes-how-consumers-discover-brands-bloomreach-acquires-aeo-leader-athenahq-to-turn-ai-visibility-into-measurable-revenue/ (R, 17 Nov 2026)
- [A13] https://usetellr.com/blog/athenahq-review-geo-tracking-actions-and-the-catch (R, competitor, 13 Oct 2026)
- [A14] https://www.tryprofound.com/articles/profound-vs-athenahq (R, competitor)
- Also: https://www.cmswire.com/digital-experience/bloomreach-buys-athenahq-to-tie-ai-visibility-to-revenue/ (R, blocked for me; seen in search)

**Scrunch**
- [S1] https://www.sitecore.com/company/newsroom/press-releases/2026/06/sitecore-acquires-scrunch-to-help-brands-influence-discovery--and-buying-decisions (O, 3 Jun 2026)
- [S2] https://www.techtarget.com/searchcustomerexperience/news/366643973/Sitecore-acquires-Scrunch-for-answer-engine-optimization (R, 4 Jun 2026)
- [S3] https://scrunch.com/pricing (O)
- [S4] https://scrunch.com/platform/agent-experience (O)
- [S5] https://origin.scrunchai.com/blog/agent-experience-platform (O, "07.08.2026")
- [S6] https://origin.scrunchai.com/faqs/how-does-scrunch-serve-bot-friendly-html-and-pre-rendered-pages-to-ai-crawlers (O)
- [S7] https://scrunch.com/how-tos/how-to-serve-ai-optimized-content-directly-to-llms/ (O)
- [S8] https://ai-cdn.scrunchai.com/faqs/how-do-i-prioritize-which-pages-to-optimize-for-ai-search (O)
- [S9] https://www.generation-nt.com/communiques-presse/scrunch-launches-citation-optimization-to-help-brands-influence-the-2084410 (O, Scrunch press release republished, 12 Nov 2026)
- [S10] https://doc.sitecore.com/sai/en/users/sitecoreai/ai-discoverability-powered-by-scrunch/aeo-opportunities/optimize-content-for-aeo.md (O)
- [S11] https://www.sequenzy.com/api/email-examples/y6aoih72bwm2bo45nteofl1j/html (Scrunch newsletter archived by a third party, Oct 2026)
- [S12] https://origin.scrunchai.com/blog/knowledge-studio-give-ai-a-living-source-of-brand-truth (O, "06.11.2026")
- [S13] https://dylanyoung.dev/insights/exploring-scrunch-the-technology/ (R, 31 Jul 2026)
- [S14] https://getmint.ai/resources/scrunch-ai-review (R, competitor)
- [S15] https://scrunch.com/blog/2025-07-announcing-our-series-a (O via search, 22 Jul 2025); https://homebrew.co/blog/2025/07/23/scrunch-raises-usd15-million-series-a-to-prepare-brand-websites-for-agentic-visitors (R)
- Cloaking debate (R, search summaries): https://alhena.ai/blog/alhena-ai-vs-scrunch-ai/ , https://www.radiantelephant.com/geo-tactics-what-works-evidence-based-research-review/
- Bloomberg price via: https://everything-pr.com/sitecore-acquires-scrunch-ai (R)

**Writesonic**
- [W1] https://writesonic.com/pricing (O)
- [W2] https://writesonic.com/ai-visibility-action-center (O)
- [W3] https://docs.writesonic.com/docs/actionables (O)
- [W4] https://writesonic.com/blog/see-what-ai-says-about-you (O, 4 Nov 2026)
- [W5] https://writesonic.com/blog/whats-new-in-writesonic (O, 4 Nov 2026)
- [W6] https://www.prnewswire.com/news-releases/writesonic-traces-what-ai-says-about-a-brand-to-its-source-and-launches-outreach-agent-to-fix-it-302930984.html (O, 5 Nov 2026)
- [W7] https://apidocs.writesonic.com/mcp/mcp-server.md (O)
- [W8] https://docs.writesonic.com/changelog/content-optimization-fix-whats-holding-you-back-from-being-cited-by-ai (O)
- [W9] https://writesonic.com/blog/peec-vs-writesonic-actions (O for its own claims, 22 Feb 2026)
- [W10] https://www.tryprofound.com/blog/writesonic-review-what-its-ai-visibility-suite-gets-wrong (R, competitor, 8 Nov 2025)
- [W11] https://docs.writesonic.com/docs/integrating-with-cloudflare (search summary)

**Otterly**
- [O1] https://help.otterly.ai/changelog (O)
- [O2] https://help.otterly.ai/ai-recommendations (O)
- [O3] https://help.otterly.ai/pricing-of-otterlyai (O, 10 Nov 2026)
- [O4] https://webflow.otterly.ai/pricing (O, EUR)
- [O5] https://help.otterly.ai/onboarding6 (O)
- [O6] https://agilebrandguide.com/otterlyai-launches-a-public-api-a-claude-skill-and-a-marketplace-of-101-marketing-workflows-for-ai-search/ (R, 2 Jun 2026)
- [O7] https://otterlyaialternatives.com/reviews/ (R, competitor)
- [O8] https://chromewebstore.google.com/detail/kfjmkncpflaoedhdojdamcgdofcalfnn (search snippet; page did not load)
- [O9] https://otterly.ai/blog/geo-audit-crawlability-content-checker/ (search snippet; page did not load)

**Goodie**
- [G1] https://higoodie.com/pricing (O)
- [G2] https://higoodie.com/features/ (O)
- [G3] https://higoodie.com/blog/introducing-goodie-2-0/ (O, 6 May 2026)
- [G4] https://industry-lens.com/companies/goodie-ai (R)
- [G5] https://everything-pr.com/goodie-ai-aeo-platform (R, 12 Nov 2026)

**Semrush**
- [SM1] https://www.semrush.com/kb/1493-ai-visibility-toolkit (O)
- [SM2] https://enterprise.semrush.com/solutions/ai-optimization/ (O)
- [SM3] https://www.semrush.com/news/459685-semrush-for-enterprise-unifies-content-optimization-capabilities-across-seo-and-ai-search/ (O, 27 May 2026)
- [SM4] https://news.adobe.com/news/2026/04/adobe-completes-semrush-acquisition (O via search, 28 Apr 2026)
- [SM5] https://deepsmith.ai/blog/semrush-ai-visibility-toolkit-vs-adobe-brand-visibility (R)
- [SM6] https://www.semrush.com/news/445236-semrush-enterprise-adds-log-file-analysis-to-site-intelligence-and-ai-optimization/ (search snippet)

**Ahrefs**
- [AH1] https://ahrefs.com/blog/new-features-may-2026/ (O)
- [AH2] https://ahrefs.com/blog/new-features-june-2026/ (O, posted 31 Jul 2026)
- [AH3] https://ahrefs.com/blog/new-features-july-august-2026/ (O, 29 Sep 2026)
- [AH4] https://ahrefs.com/letaido (O)
- [AH5] https://siliconangle.com/2026/08/12/ahrefs-launches-ai-agent-workspace-letaido-marketers-agencies/ (R, 12 Aug 2026)
- [AH6] https://docs.ahrefs.com/api/docs/changelog.md (search summary)

**SE Ranking**
- [SE1] https://visible.seranking.com/pricing (O)
- [SE2] https://www.tryprofound.com/blog/se-visible-review (R, competitor, search summary)

**Surfer**
- [SU1] https://surfer.ai/updates/ai-visibility-recommendations-august2026/ (O, 5 Aug 2026)
- [SU2] https://surfer.ai/ (search summary)
- [SU3] https://www.tryprofound.com/blog/surfer-seo-review (R, competitor)

**HubSpot**
- [H1] https://www.hubspot.com/products/aeo/ai-visibility (O)
- [H2] https://www.hubspot.com/products/marketing/aeo (O)
- [H3] https://www.hubspot.com/company-news/hubspot-to-acquire-xfunnel (O via search)
- [H4] https://salesdorado.com/en/news/hubspot-aeo-lance-outil-visibilite-recherche-ia/ (R)
