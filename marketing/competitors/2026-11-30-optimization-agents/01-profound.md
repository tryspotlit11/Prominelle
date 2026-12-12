# Profound: how they built the "improve" layer (AI Marketer + Agents)

Research date: 30 November 2026. Public sources only (vendor site, docs, changelog, blog, newsroom, review sites, press). No sign-up, no log-in.

**Labels**
- **Observed** = seen on Profound's own page (tryprofound.com, docs.tryprofound.com, product.tryprofound.com). All Observed facts were seen on 30 Nov 2026 unless another date is given.
- **Reported** = a third party says it (press, review site, competitor blog). Many review pages are written by competitors. Treat them as directional.
- **Unknown** = could not find it. Not guessed.
- Founder screenshots in `marketing/competitors/screenshots/profound/website-2026-10-01/` were also checked (menu, pricing, feature page).

---

## 0. The short version

Profound turned a tracking dashboard into a "do the work" system in five steps over 18 months:

1. **Actions** (Jul 2025): turned citation and traffic data into content briefs. Humans wrote.
2. **Workflows** (Dec 2025 beta): a node-based builder (like Zapier for AEO). Brief, article, audit, report.
3. **Agents + Agent Assistant + Sheets + Docs** (Mar to Jun 2026): build agents by describing them; run one agent per spreadsheet row; review in Docs.
4. **Aim / "AI Marketer"** (Jul 2026): an always-on background agent. It watches all tracking data each week, writes ranked **Suggestions** (first called "Opportunities"), turns accepted ones into **Projects** with tasks, and each task runs an Agent.
5. **New conversational Agents** (Oct 2026): the node builder was renamed Workflows. Agents are now one instruction document plus triggers, tools, context and approval rules. The AI Marketer writes the agent for you.

Today (Nov 2026) the whole product is sold as an "AI Marketer trained on what consumers prompt". Tracking (Monitor) is the data layer. The AI Marketer is the thing they sell. Self-serve plans are gone. Only Enterprise (custom price) is on the pricing page.

---

## 1. Product map, November 2026

Source: site navigation and homepage (Observed), founder screenshot of the menu (Observed, folder dated 1 Oct 2026), docs.

### Monitor (the tracking layer)

| Module | What it does | Label |
|---|---|---|
| Answer Engine Insights | Visibility, share of voice, average position, sentiment, citations, per prompt/topic/persona/region/engine. Includes FactCheck, Sentiment, Citation analytics, Query Fanouts, Benchmarking. Up to 10 engines (ChatGPT, Perplexity, Google AI Mode, Gemini, DeepSeek, Claude, AI Overviews, Exa Search, Muse Spark, Qwen). | Observed (pricing page) |
| FactCheck | Pulls each factual claim about the brand out of AI answers. Checks it against the brand's Knowledge Base. Marks accurate or inaccurate. Shows which URLs feed the wrong answer. Launched 14 Jul 2026. | Observed (press release) |
| Citation Decay | Tracks each cited URL's life: first cited, rise time, peak, half-life. Pages qualify after 28 days live and 5+ citations. Launched 14 Aug 2026. | Reported (search snippets of changelog and blog); research post Observed |
| Prompt Volumes | Estimated real demand: how often people ask AI about a keyword, intent mix, regions, related terms. New "Prompts" tab (Prompt Analysis, 12 Nov 2026) groups prompts by buying stage. | Observed (docs, blog) |
| Shopping | Product visibility in ChatGPT Shopping down to SKU. | Observed (homepage) |
| Agent Analytics | Server/CDN log analysis of AI bots (indexing, training, live user fetches) plus human referrals. GA4 extension adds sessions, transactions, revenue by page. Benchmarking. | Observed (docs) |
| Pages | One view per URL: citation share, bot crawls by type, page health (Core Web Vitals), content score (readability, freshness, structure, density, machine readability) with fix suggestions, percentile rank vs ~3 million tracked pages, IndexNow submit. Launched 10 Jul 2026. Search Visibility tab with Moz data added 9 Oct 2026. | Observed (docs, changelog) |
| Dynamic Bot Rendering | Edge service that serves a fully rendered HTML copy of opted-in pages to AI assistant user agents (chatgpt-user, claude-user, perplexity-user, etc.). Googlebot/Bingbot untouched. Renders must be reviewed and published by a human first. Launched 18 Sep 2026. | Observed (docs) |
| Ads Studio / Profound Ads / Pixel | Beta. Generate and manage ChatGPT ads; Pixel records conversions and attributes them to "the AI ad or AI answer that brought the visitor". Ads Studio private beta 31 Jul 2026; "Profound Ads" beta announced on X 5 Nov 2026. | Observed (Pixel docs); Reported (dates) |

### AI Marketer (the "improve" layer)

| Module | What it does | Label |
|---|---|---|
| AI Marketer (also called Aim) | Always-on agent. Reads all data and context, proposes Suggestions and Projects, plans, runs Agents, edits docs, builds dashboards, explains chart changes. Lives in web app, Slack, Microsoft Teams, email. | Observed |
| Suggestions | Ranked list of work. Each card: category (Owned, Earned, Social, Paid/Other), sources, summary of data, the plan and why. Buttons: Start task / Create Project / Archive (Track on marketing site). Renamed from "Opportunities" around Oct 2026. | Observed (docs); rename Reported (PricingSaaS, week of 12 Oct 2026) |
| Projects | Container for a goal: instructions, context, chats, tasks, artifacts, members, a **north star metric** (added 20 Nov 2026). AI Marketer proposes a plan before acting. | Observed |
| Agents | Recurring jobs described in plain English. Triggers, tools, context, outputs, approval rules. Template gallery. | Observed |
| Workflows | The old node builder (fixed steps). Still runs. Cheaper per run. Needed for bulk and for some CMSs. | Observed |
| Context Manager | "Operating memory": brand records, personal context, Knowledge Bases, Brand Kits, Skills, synced data (Gong, Slack, email). Finds context gaps. Launched 1 Sep 2026. | Observed |
| Documents | Collaborative editor where AI drafts and comments. External sharing since 25 Sep 2026. | Observed |
| Sheets | Spreadsheet where each row runs a Workflow. Launched 23 Mar 2026. | Observed |
| Image generation | Campaign visuals with brand kit. 24 Sep 2026. Getty Images search 2 Oct 2026. | Observed (newsprint list linking Profound blog) |
| Custom Dashboards | Built by AI Marketer from a description; public share links. | Observed (changelog Oct 30, Nov 27) |
| Command Center | Leader view: active users, agent runs, hours saved, projects tracked, peer benchmarks, power-user leaderboard. 14 Sep 2026. | Observed |
| MCP + REST API | Profound data inside Claude, ChatGPT, Copilot, Cursor. Agent list/get/run endpoints exist in API reference, but the Agents FAQ says Agents "can't be created or run through the API or MCP yet". | Observed (conflict inside docs) |

---

## 2. The agent system in depth

### 2.1 Two builders (Observed, docs + 16 Oct 2026 blog)

| | Agents (new, Oct 2026) | Workflows (old node builder) |
|---|---|---|
| How you build | Describe the job in a sentence or pick a template. AI Marketer writes the agent. Edit by chatting. | Drag nodes in a fixed graph. |
| Shape | "A single document made of a body of instructions and the properties it needs to run." | Fixed nodes and branches. |
| Output each run | Can vary (it reasons). | Same path every time. |
| Cost | More credits (reasoning costs credits). FAQ says Agents are **free during public beta**; Workflows still cost credits. | Fewer credits for high volume. |
| Triggers | On demand, schedule, Profound data threshold, web monitor, app event (Slack, GitHub). | On demand, schedule, or as a step inside an Agent. |
| Bulk (one run per row) | No. | Yes, via Sheets. |
| Can call | Workflows as steps. Cannot call other Agents. | Nodes, code, API. |

Profound's advice: "Use an Agent for most tasks." Use a Workflow when you need identical output or exact code/API steps. A "Migrate" button converts a Workflow into an Agent; the original stays.

### 2.2 Parts of an Agent (Observed, docs "Building blocks")

- **Instructions**: what to do, in what order, which tools and Workflows. Shown as "Execution steps" in Cards or Diagram view. Editing may need "Regenerate steps".
- **Inputs**: typed fields, optional or required. Triggered runs need default values.
- **Outputs (artifacts)**: Documents, Sheets, Slides, HTML, CSV, PDF.
- **Tools**: connections to real accounts (agent acts with that account's permissions). Profound data built in.
- **Context**: Knowledge Bases, Skills, Brand Kits, Profound Docs and Sheets.
- **Triggers**: see 2.4.
- **Capabilities**: Browser, Web search, Image generation. Each on/off.
- **Behaviour**: "Allow questions" (agent can pause and ask the runner). "When a tool needs approval": Ask / Approve / Deny.
- **Sharing**: private by default; Can view / Can edit; org-wide. Version history with Restore. Submit as template (Profound reviews it).
- **Testing**: no separate test mode. "Run the Agent, check the result in its chat, and ask Aim for changes." Marketing page says you can "add quality checks every output has to pass" (Observed, features/agents) but docs do not describe a quality-check setting (Unknown how it works).
- **UI**: one page per Agent. Chat on the left, settings on the right. Past Runs and Artifacts saved. New "Active" tab (27 Nov 2026) lists every agent that runs on its own, with one switch to pause all its triggers.

### 2.3 Workflow nodes (Observed, docs + features page)

- Logic: Conditional, Iteration.
- AI: Prompt LLM (models from Anthropic, OpenAI, AWS Bedrock; no bring-your-own key).
- Web research: Get Sitemap, Web Page Scrape, Parallel Deep Research, Parallel Web Search, Perplexity Search, Google Search, Exa, YouTube title/description, YouTube transcript.
- Code: Call API, Code ("Generate with AI" writes the code, Apr 2026).
- Profound data: Visibility Score, Citation Share, Citation Pages, Citation Domains, Citation Watched Pages, Sentiment, Sentiment Score.
- Content: Create Content Brief, Article Title Suggestion, Generate Article, AEO Content Scorecard, Query Fanout Estimator, Research Snippets Generator, Article Research Report.
- Human Review (beta, 31 Jul 2026): run pauses; reviewer approves, edits, or rejects; reject = run fails; "There is no timeout"; reviewer = "current user" or "any member"; chain several for multi-step sign-off.
- Integration nodes: Bazaarvoice (Oct 2026), AEM content fragments, Workfront export, OpenAI Ads nodes, Salsify, etc.

Detail worth copying: the **Query Fanout Estimator** keeps a store of real recorded (prompt → search query) pairs. It finds similar real examples by semantic search and gives them to an LLM as examples, then predicts fan-outs for a new prompt. Output is a prediction, not a log.

### 2.4 Triggers (Observed, docs "Triggers in Agents")

| Type | Options |
|---|---|
| Schedule | Hourly / daily / weekly presets; custom (weekdays, monthly, every N hours); active hours window. |
| Profound data | Metric + condition + window + filters + check frequency. Conditions: drops by, rises by, drops below, rises above (% or number). Windows: last day, 7, 14 days, month, 3 months. Filters: topics, platforms, regions, tags, personas. Check: daily (default), weekly, bi-weekly, monthly. Metrics: Visibility Score, Share of Voice, Average Position (and ranks); sentiment positive %, negative %, count; Citation Share, citation count, Citation Rank, Citation Coverage; FactCheck accuracy and claim counts. Example: "Visibility Score drops 10% compared with the last 7 days." |
| Monitor (web) | A search query (up to 2,000 chars) checked every 1, 2, 4, 6, 12 h or daily. Fires only on new matches. Example: competitor publishes a post or changes a pricing page. |
| App events | Slack: new message, reaction, mention (filter by person, channel, replies). GitHub: PR opened/merged/labelled, issue opened, comments, reviews (added 27 Nov 2026). |
| Manual | "Run Agent", or @mention the agent in AI Marketer chat, Slack, Teams; or start from a Project task. |

Rules: any trigger fires the agent; triggered runs use the current version; only the trigger creator can toggle it; "Notify me after the run" via inbox, email, Slack (20 Nov 2026). Note: the blog example says a >10% ChatGPT drop; the changelog example says "visibility changes by 5%". It is a user setting, so both are just examples.

### 2.5 Tools and connectors (Observed, docs "Tools in Agents", 30 Nov 2026)

- **CMS (publish)**: Contentful, Sanity, Webflow, WordPress. FAQ: "Agents publish to WordPress, Webflow, Contentful, and Sanity. Workflows support more CMSs" (integrations page also lists Adobe Experience Manager, Drupal, Framer).
- **Commerce**: Amazon Seller Central (Amazon PDP integration, 24 Nov 2026; "Aim asks before publishing, and you can approve each change or let future updates go through automatically"). Salsify. **Shopify is not an Agent tool** (only an Agent Analytics log source).
- **SEO / web data**: Google Search Console, DataForSEO, Exa, Firecrawl, Parallel, Moz data inside Pages.
- **Analytics**: Google Analytics (GA4), Hex, Looker.
- **Messaging**: Slack, Microsoft Teams, Gmail, Outlook, Customer.io, HubSpot, Klaviyo, Knock.
- **Files / work**: Google Drive, SharePoint/OneDrive, Notion, Asana, Atlassian (Jira), Linear, GitHub.
- **Meetings / knowledge**: Gong, Granola, Microsoft Work IQ.
- **Other**: G2 reviews, Pylon, Ordinal (social), Getty Images, Gamma, PartnerStack.
- **Custom MCP**: any public MCP server (no auth, secret header, or OAuth). Secret Manager for API keys (30 Oct 2026).
- Homepage claims "200+ Integrations".
- Admins allowlist integrations; members request access; admin approves in inbox (6 Nov 2026).

### 2.6 Human control (Observed, docs)

- Each connected service's tools are grouped as **reading / editing / destructive**. Each group is set to **Allow / Ask / Block** (Settings > Integrations > Tools & permissions). Applies to all agents.
- During a run an approval card offers "Allow once", "Allow for this task", "Always allow". Per-chat approvals do not carry to later triggered runs.
- Agent-level override: "When a tool needs approval" = Ask / Approve / Deny.
- FAQ: Agents "can generate recommendations for human review or publish directly to a CMS. Most teams start with review."
- Blog (16 Oct 2026): human-in-the-loop is "a choice, not a blocker".
- Dynamic Bot Rendering: nothing is served "until someone reviews and publishes it".

### 2.7 Models (Observed + Reported)

- Anthropic, OpenAI and AWS Bedrock models in Workflow "Prompt LLM" node; enterprise API connections only; no BYOK; customer data not used for model training (Observed, Agents FAQ).
- New models added fast: Claude Opus 4.7 "within hours of release" (17 Apr 2026), Claude Fable at release (9 Jun 2026) (Reported via Newsprint list of Profound posts).
- Which model runs the AI Marketer itself: **Unknown**.

### 2.8 Templates (Observed)

Template marketplace launched 26 Jun 2026 with "50+ production ready agents", including partner-built ones (iPullRank Robots.txt & LLMs.txt Auditor, Jordan Digital "Citation to Outreach Target Finder", etc.). Current gallery shows (features/agents page):

| Template | Category | What it does |
|---|---|---|
| AI Crawler Readiness Audit | Reporting | Takes a sitemap; checks AI engines can reach and read every page. |
| Competitive Intel Report | Reporting | Scans competitors for announcements, job changes, social posts, site changes. |
| B2B Solution FAQ Generator | Content creation | AEO FAQ section for a solution page. |
| Weekly AEO Report | Reporting | Weekly report for a focus brand. |
| Brand Sentiment Report | Reporting | How AI engines portray the brand. |
| AEO Content Refresh | Content optimization | Takes a page URL + target prompts, pulls the **real recorded query fan-outs**, rewrites. |
| Page Refresh Finder | Content optimization | Finds owned pages losing AI citations; returns "an HTML refresh list with one evidence-backed fix per page". |
| Emerging Competitor Radar | Research | Separates public evidence from measured AI visibility. |
| Social Media Engagement Planner | Outreach | Finds the social threads AI engines cite most; recommends where to join. |
| Amazon PDP Optimizer | Commerce | Checks a listing against AI-search best practice; drafts copy within Amazon field limits. |

Workflow templates also include Reddit Insights Generator and Reddit Comment Generator (no direct Reddit integration). FactCheck press release names three remediation agents: **Content Refresh Agent** (owned source), **Content Creation Agent** (competitor source), **Outreach Agent** (third-party source; emails the author). Customer stories name a "Content Optimizer Agent", "FAQ Generator Agent", "AEO Health Report Agents" (Plaid). Homepage demo names a "Thought Leader Agent" (no description).

Example agent on features page, "Weekly Citation Share Agent": triggers "Every Monday at 8:00 AM" and "Citation share drops on a priority topic"; steps: pull citation share per topic → compare week over week, flag drops → draft a brief per flagged topic; tools: Profound, Google Docs, Slack; output: a Google Doc brief + summary to #aeo-team.

---

## 3. How an insight becomes an action

### 3.1 The pipeline (Observed, press release 2 Jul 2026, Projects blog 26 Jun 2026, docs)

1. **Weekly scan.** "Each week, Profound reviews AI visibility, prompt volumes, citation share, competitor movement, bot traffic, and earned signals" plus knowledge base, website and integrations. It looks for "meaningful week-over-week changes". Docs list Suggestion sources as: Visibility, Citations, Web research, Bot readability, Agent Analytics, Prompt volume. Personal Suggestions run weekly from each user's Personal Context.
2. **Suggestion card.** Title with the number in it, a channel tag, sources, "what the data shows", "the plan and why it matters". Founder screenshot shows a card: "Trending Prompt Volumes: Publish a NetSuite alternatives page", tag "Owned", buttons Track / Archive.
3. **Ranking.** Vendor says "a ranked list" and "prioritized recommendations that explain what changed, why it matters, and the business impact". **Scoring formula: Unknown** (not published anywhere). User steering: weight toward chosen Topics, Regions, Personas, Tags; plain-language Custom Instructions (docs examples: "Prioritize pages that are losing citation share", "Don't suggest Reddit or YouTube work"); Project north star metric "guides AI Marketer's chats and suggestions" (20 Nov 2026). Feedback = Track vs Archive; "recommendations sharpen over time" (vendor claim, method Unknown).
4. **Project.** Accepted suggestion becomes a Project with a brief (opportunity, supporting data, task list). Tasks cover content creation, content optimization, outreach, community engagement. Each task links to a sub-agent (e.g. draft comparison page, write outreach pitch).
5. **One click.** "Start task" opens a chat and the AI Marketer "proposes a plan for you to review before it acts on anything" (changelog 2 Oct 2026). "Build the Agent in one click, then refine it through chat" (Projects blog).
6. **Execution.** Agent runs with tools; write actions hit the approval rules; outputs land as Artifacts (Docs, Sheets, images) in the Project; optional publish to CMS / Amazon / Slack / email.
7. **Repeat work becomes an Agent.** "Aim can proactively suggest and orchestrate Agents when it identifies repeatable work" (16 Oct 2026).

### 3.2 Example suggestions shown by Profound (Observed, features/aim)

| Suggestion | Channel | Evidence shown |
|---|---|---|
| Address the security objection | Owned | Raised in 4 of every 10 demo calls (from call data) |
| Publish a NetSuite alternatives page | Owned | Prompts up 41%; competitors hold 4 of top 5 citations |
| Earn citations on "best ERP for manufacturing" | Earned | 5% citation share vs 28% for leader |
| Refresh the implementation timeline guide | Owned | Clicks down 34% over eight weeks |
| Turn the QuickBooks question into a help doc | Owned | Asked 14 times this month |
| Capture the customer case study | Other | Close cycle cut from 10 days to 3 |
| Respond to 3 reviews shaping AI summary | Earned | Three reviews |

Docs examples: "a page that's losing citations", "a publication that describes your product incorrectly", "a topic where a competitor leads in visibility". Start-task examples: refresh a declining page, draft a head-to-head comparison, write outreach to a top-cited publication.

### 3.3 Other "insight → action" entry points (Observed)

- **Click a chart point** (Visibility, Sentiment, FactCheck, Citations) → AI Marketer explains the change (25 Sep 2026). Drag-select a date range to investigate (9 Oct 2026).
- **Chart Annotations**: users mark events; **model changes are auto-marked** (9 Oct 2026).
- **Bot traffic spike/dip** → AI Marketer investigates (30 Oct 2026).
- **Pages**: per-factor content fixes with "projected score impact"; text visible to humans but not bots; IndexNow submit.
- **Search Visibility tab** (Moz): "Citation Opportunities" = sites linking to competitors but not you; keywords near page one → "investigate with one click".
- **FactCheck routing** by source type (owned → refresh, competitor → create, third party → outreach).
- **Context gaps**: a gap card opens a chat that asks one question at a time.

---

## 4. How they measure whether it worked

| Layer | What exists | Label |
|---|---|---|
| Outcome metric per Project | North star metric per Project (20 Nov 2026). Features page: "Aim tracks all actions during Project execution, offering a view into your team's results automatically." | Observed |
| Closed loop | Press release: "closed-loop measurement of how completed work affects targeted metrics, which then refines future recommendations". **Method Unknown.** No public doc explains per-task before/after or attribution. | Observed claim; method Unknown |
| Bot visits | Agent Analytics from CDN/server logs: Cloudflare (Worker, Logpush, S3), CloudFront, Vercel, Fastly, Netlify, Akamai, Google Cloud CDN, custom logs, WordPress plugin, Shopify, AEM. Crawler verification. Bot types: AI citation (live fetch), indexing, training, agent visits. | Observed |
| Human AI referrals | Pages shows "human referrals"; GA4 extension joins sessions, transactions, revenue, key event rate by page path. Read-only, not stored. | Observed |
| Conversions | Profound Pixel (beta) + Conversions API: page views and conversions attributed to "the AI ad or AI answer that brought the visitor". | Observed |
| Page-level | Pages: citation share by prompt/topic/engine, content score, percentile vs ~3M pages. Citation Decay: half-life per URL. | Observed |
| Accuracy | FactCheck accuracy score and claim counts (also usable as agent triggers). | Observed |
| Context for drops | Auto-annotated model changes; chart investigation. | Observed |
| Team ROI | Command Center: "Total hours saved is an estimate", from editable default process-time per category × runs. Peer benchmarks (opt-out pool). This is adoption, not outcome. | Observed |

Customer proof style: referral traffic and conversions (Plaid: LLM referral traffic "over 300%", conversions +210%), citation share (Hone: ~0 → 7%, "800%" visibility), time saved (Plaid: a 300+ prompt project from "two weeks" to "under two hours"). No baselines or windows in most stories (Observed, customer pages).

Research that drives their "refresh" logic (Observed, blog 30 Sep 2026): from 1.19M page-engine lifecycles, the median page loses half its citation share **11 days** after peaking; 78% of pages are "burst" (half-life 14 days or less); pages cited by 5+ engines are 5.5x more likely to hold half-peak at 8 weeks; engines barely correlate (0.03 to 0.09).

---

## 5. Prompt Volumes: where it comes from and how it steers work

- **Source (Observed, docs FAQ):** licensed from "established double opt-in consumer panel providers"; "tens of millions of real prompts each month"; no synthetic data; probabilistic modelling corrects demographic and geographic bias; anonymised, GDPR/CCPA claim.
- **Engines:** ChatGPT, Gemini, Perplexity (varies by country).
- **Freshness:** rolling weekly, under two weeks latency. US history from Jan 2025, other regions from Jan 2026.
- **Size claims (conflict):** "1.5B+ real prompts" (Prompt Research Reports, 25 Jun 2026); "2B+ real-user prompts" (press release 19 Nov 2026); docs say "tens of millions" per month. Not contradictory (cumulative vs monthly) but not reconcilable from public data.
- **How it steers optimisation:**
  - Ranks Suggestions by demand ("Prompts up 41%"; homepage demo "18,400 monthly prompts, not cited, 3 competitors cited").
  - Prompt Research Reports compare real prompts vs tracked prompts to find gaps.
  - Prompt Analysis (12 Nov 2026): buying stage (Discovery, Consideration, Purchase, Support), branded vs unbranded, intent categories (recommend, compare, price), brand mention share, example prompts you can track in one click. AI Marketer can draft more prompts for a pattern.
  - Founder screenshot demo: AI Marketer says a topic has prompt volume over "5,000 a week" and that YouTube is surging as a cited domain, then creates an Agent to turn the top 25 cited videos into blogs.
- **Doubts:** a Reddit user (r/aeo, Jul 2026) said of prompt-volume data "...I wouldn't rely on it" (Reported, profound-alternatives.com, a competitor site).

---

## 6. Pricing, November 2026

### Brands

| Date | What was on offer | Label |
|---|---|---|
| Up to mid-Sep 2026 | Starter $99/mo (ChatGPT only, 50 prompts, 100 Agent credits, 1 seat); Growth $399/mo (3 engines, 100 prompts, 400 credits, 3 seats); billed yearly; Enterprise custom | Reported (Linkeddit 4 Sep 2026, Digital Applied Jul 2026, PricingSaaS) |
| Late Sep to Nov 2026 | Free Trial (limited AI Marketer credits, 50 prompts run daily for 7 days, ChatGPT + Gemini + AI Overviews) + Enterprise (up to 9 engines) | Observed (founder screenshot); Reported (PricingSaaS) |
| 30 Nov 2026 | **Enterprise only, custom.** Up to 10 engines, daily runs, custom prompts and credits "shared across the whole team", unlimited seats, unlimited Agent Analytics domains, Prompt Volumes API and CSV/JSON export, unlimited Suggestions, SSO/SAML, SOC 2, Slack support / 24h SLA specialist. | Observed |

Conflict: the pricing FAQ today says Starter and Growth were retired in September 2026 at **$399 and $499**. Older snapshots and many sites say **$99 and $399**. Unknown which is right for the final months.

### Agencies

- Nov 2025 (Observed, Profound blog): Agency Growth; each client workspace **$399/month** (100 prompts, ChatGPT + Perplexity + AI Overviews, "6 AEO-optimized articles per month"); 10 pitch workspaces/month included (25 prompts each); +5 pitch workspaces for $199/month; 5 seats; one bill.
- Base fee: **$99/month** (Reported: PricingSaaS, That Marketing Buddy, Capterra/G2). One site cites $1,499 (Reported, GeoToolbox). Conflict.
- Docs (Observed): Agency Growth = "400 credits per month per client workspace". But Agency Mode docs also say "Agents and Agent Analytics are only available on Enterprise plans" and are org-wide, not per client.
- 30 Nov 2026: pricing page agency toggle shows no agency plan (Observed). TheRankMasters (23 Nov 2026) says only "Agency Enterprise", custom (Reported).

### Credits (Observed, docs)

- Consumed by: every AI Marketer message (more if it calls tools or makes images); every Agent/Workflow run **including test runs**, scheduled runs, MCP runs; every Sheet row; Prompt Research Reports.
- Free: browsing dashboards and pulling data by API.
- Agents FAQ: Agents free during public beta; Workflows still billed.
- Overage: keep running and bill, or pause until renewal. Per-user caps (beta), monthly reset, team credit wallets (23 Oct 2026).
- Credit cost per model or per step: **Unknown** (not published).

---

## 7. Launches July to November 2026 (Observed unless marked)

| Date | Launch |
|---|---|
| 2 Jul | Aim, the AI Marketer (background agent; Projects with briefs, tasks, recommended agents) |
| 8 to 9 Jul | Grok 4.5 and GPT-5.6 tracking |
| 10 Jul | Pages |
| 14 Jul | FactCheck |
| 20 Jul | Brainstorm Mode (broad goal → scoped agent) |
| 31 Jul | Human Review node; Ads Studio beta |
| 14 Aug | Citation Decay |
| 19 Aug | YouTube citation breakdown (channel, video, category) |
| 21 Aug | @mention an Agent inside AI Marketer chat |
| 1 Sep | Context Manager |
| 11 Sep | Microsoft 365 for Agents; Personal Context import from ChatGPT/Claude |
| 14 Sep | Command Center |
| 15 Sep | $180M Series D at $1.8B (Sequoia + Kleiner Perkins co-lead; Lightspeed, Khosla, Saga, Evantic, South Park Commons). ~400 staff. "More than 2,500 brands" (Profound blog) vs "more than 1,000" (CMSWire, Reported). Revenue not disclosed. Estée Lauder partnership same day. Self-serve plans retired around now. |
| 18 Sep | Dynamic Bot Rendering; AEO Keywords |
| 24 to 25 Sep | Image generation; click-to-investigate charts; heat maps; Prompt Volumes in API |
| 30 Sep | "Half-life of an AI citation is 11 days" research |
| 2 Oct | New Projects (plan before acting, Start task, Artifacts); Getty Images; Granola; SharePoint sync |
| 9 Oct | Moz SEO data in Pages; Chart Annotations (auto-marks model changes) |
| 12 to 19 Oct | "Opportunities" renamed "Suggestions" (Reported, PricingSaaS) |
| 16 Oct | New conversational Agents with triggers; old builder renamed Workflows; AI Marketer in Microsoft Teams |
| 20 Oct | Bazaarvoice partnership (UGC for AI visibility) |
| 23 Oct | Teams with credit wallets; Context Manager overview (gaps) |
| 30 Oct | Secret Manager; AI Marketer builds dashboards; bot-traffic investigation |
| 2 Nov | Singapore APAC HQ |
| 4 to 6 Nov | Muse Spark tracking; Profound Ads beta (X post, Reported); integration approvals; Jira lookup |
| 12 to 13 Nov | Prompt Analysis; email the AI Marketer; memory; Slack triggers |
| 19 to 20 Nov | Teams + Microsoft 365 press release (Outlook, SharePoint, Work IQ); north star metric per Project; notifications; file delivery |
| 24 Nov | Amazon PDP integration |
| 27 Nov | Active agents tab; schedule history; GitHub triggers |

Other numbers: "Thousands of teams use Profound's Agents" (2 Jul 2026 release); "over 500 Profound customers" using Agents daily (Series C, Feb 2026, Reported); "16% of the Fortune 500" (19 Nov 2026 release); "a third of the Fortune 100" (homepage). Homepage Command Center shows "263,867 agent runs" and "525 active users", but it is not stated whether this is real or demo data (Unknown).

---

## 8. Case studies with numbers (Observed, tryprofound.com/customers; vendor-reported, unaudited)

| Customer | Claim |
|---|---|
| Plaid | LLM referral traffic "over 300%"; conversions from it +210%; "50% increase in AI Search visibility"; 300+ prompt analysis in under 2 hours via Sheets |
| MongoDB | 50% visibility increase; 30% time saved (Agents) |
| Hone | Citation share ~0 → 7% (#1 cited source); "800%" visibility; impact "within just a few months" |
| Ramp | 7x AI brand visibility in accounts payable |
| GR0 (agency) | One client from $1K to $100K/month AI-driven sales |
| Arizona College of Nursing | +51% AI-referred conversions (Agents) |
| Alchemy | 7x higher signup rate from AI-referred traffic (content Agents) |
| Aleph | +82% LLM-attributed traffic (Agents) |
| Airbyte | Tripled AI visibility in one week |
| OpusClip | 45% brand visibility, #1 citation share in 30 days |
| CRS Credit API | 20x AI visibility |
| Omnilux | AI-attributed revenue tripled |
| Zoom | Passed 16 competitors on a key topic |

Most stories give no baseline and no time window.

---

## 9. Reviews, complaints, weaknesses

**Ratings (Reported, AirOps 27 Nov 2026, checked 9 Nov):** G2 4.5/5 from ~1,133 reviews; Gartner Peer Insights 4.7/5 (26); TrustRadius 8.5/10 (13). G2 feature scores lowest on AI hallucination detection (7.2) and real-time mention alerts (7.4) (Reported, G2 comparison page via search).

**Recurring complaints (Reported; most collectors are competitors: AirOps, superagnt/profound-alternatives, Linkeddit, FixAEO):**

| Theme | Example |
|---|---|
| Price | "ridiculously expensive" (r/GrowthHacking); "way too expensive for most of our customers use cases" (r/GrowthHacking, Mar 2026) |
| Too much data, hard to act | "the amount of data is overwhelming" (TrustRadius); G2 review titled "Helpful Reporting, But Insights Feel Buried" |
| Vague suggestions | "The suggested actions are often too broad and abstract" (Reddit) |
| Data reliability | manual checks gave different results (r/digital_marketing); starting prompts "plucked from thin air" |
| ROI unclear | "Measuring ROI is ambiguous" (Reddit) |
| Content volume / credits | "you can't generate any volumes of blog posts, you get a couple per month"; drafts charged even when testing (r/ArtificialInteligence, Dec 2025) |
| Upsell | "They try to upsell you on their own agent analytics and credit usage" (r/Agentic_SEO, Oct 2026) |
| Support for small customers | "No onboarding assistance for non-enterprise customers" (r/DigitalMarketing, Oct 2026) |
| Agent accuracy | Hands-on review saw an agent use scraped competitor figures without checking them (generatemore.ai, Sep 2026) |
| Integrations | Webflow missing (TrustRadius, older); Webflow is now an Agent tool (Observed) |

**Structural weaknesses we can see in their own docs (Observed):**
- No self-serve, no trial, no public price since Sep to Nov 2026. Small teams are shut out.
- Credit cost per run is not published; test runs cost credits; Agent costs will rise after beta.
- Two overlapping systems (Agents and Workflows) with different triggers, costs and CMS support. Bulk only in Workflows. Agents can't call Agents. Agents not runnable by API/MCP yet.
- No published ranking formula for Suggestions. No published method for "did this task move the metric". Command Center ROI = estimated hours saved.
- Agent output varies per run by design.
- Projects, Context Manager, Prompt Analysis, MCP are Enterprise features.

---

## 10. What this means for Spotlit (notes for our design)

**Copy (adapted to small teams):**
1. Suggestion card = number-led title + channel tag (Owned / Earned / Social) + "what the data shows" + "the plan and why" + Start / Archive.
2. Weekly diff job over our own data (named, competitors, cited sources, fan-outs) to produce suggestions. Let the user add plain rules ("No Reddit work").
3. Route each lost prompt by who owns the winning source: our page → refresh; competitor page → write a counter page; third-party page → outreach.
4. Threshold triggers: metric + drops by / below + window + filter.
5. Tool approval tiers: read / edit / destructive × Allow / Ask / Block.
6. Auto-annotate model changes on charts so drops are not blamed on the user.
7. Page refresh finder using citation decay (citations fall fast; half-life ~11 days per Profound).

**Be different:**
- Self-serve, published price, no credits maths for the user.
- One simple system, not Agents plus Workflows.
- Real before/after proof per action (fixed prompt set, before and after snapshot, named sources). Profound claims a closed loop but does not show how. Our before/after proof is already a wedge.
- Few, specific suggestions instead of dashboards full of data.

---

## Sources

Profound (Observed, 30 Nov 2026 unless noted)
- https://www.tryprofound.com/
- https://www.tryprofound.com/pricing
- https://www.tryprofound.com/pricing?tier=agencies
- https://www.tryprofound.com/features/agents
- https://www.tryprofound.com/features/aim
- https://www.tryprofound.com/customers
- https://www.tryprofound.com/customers/plaid
- https://www.tryprofound.com/customers/hone
- https://www.tryprofound.com/newsroom
- https://www.tryprofound.com/newsroom/profound-launches-aim-to-transform-ai-search-data-into-marketing-execution
- https://www.tryprofound.com/newsroom/profound-launches-factcheck-to-measure-the-accuracy-of-ai-answers-about-your-brand
- https://www.tryprofound.com/newsroom/profound-brings-your-ai-marketer-into-microsoft-teams-and-microsoft-365
- https://www.tryprofound.com/blog/profound-2026
- https://www.tryprofound.com/blog/series-d
- https://www.tryprofound.com/blog/introducing-the-next-generation-of-marketing-agents
- https://www.tryprofound.com/blog/introducing-projects-in-profound
- https://www.tryprofound.com/blog/introducing-context-manager-in-profound
- https://www.tryprofound.com/blog/introducing-command-center
- https://www.tryprofound.com/blog/introducing-the-profound-agent-template-marketplace
- https://www.tryprofound.com/blog/introducing-actions
- https://www.tryprofound.com/blog/profound-workflows-public-beta
- https://www.tryprofound.com/blog/introducing-the-amazon-pdp-integration-in-profound
- https://www.tryprofound.com/blog/introducing-prompt-analysis-in-profound
- https://www.tryprofound.com/blog/the-half-life-of-an-ai-citation-is-11-days
- https://tryprofound.com/blog/agencies-launch-your-aeo-practice-with-profound
- https://product.tryprofound.com/changelog
- https://product.tryprofound.com/changelog/meet-the-new-projects-integrate-more-context-and-more-in
- https://product.tryprofound.com/changelog/ask-your-ai-marketer-to-investigate-your-aeo-data-share
- https://docs.tryprofound.com/llms.txt and https://docs.tryprofound.com/_llms/en/platform-guides.txt
- https://docs.tryprofound.com/aim/about.md
- https://docs.tryprofound.com/projects/about.md
- https://docs.tryprofound.com/projects/suggestions-from-aim.md
- https://docs.tryprofound.com/projects/faq.md
- https://docs.tryprofound.com/agents/about.md
- https://docs.tryprofound.com/agents/building-blocks-of-agent.md
- https://docs.tryprofound.com/agents/triggers-in-agents.md
- https://docs.tryprofound.com/agents/tools-in-agents.md
- https://docs.tryprofound.com/agents/faq.md
- https://docs.tryprofound.com/agents/agents-vs-workflows.md
- https://docs.tryprofound.com/agents/workflows/nodes/human-review.md
- https://docs.tryprofound.com/agents/workflows/nodes/content-creation/generate-article.md
- https://docs.tryprofound.com/agents/workflows/nodes/content-optimization/query-fanout-estimator.md
- https://docs.tryprofound.com/agents/credits
- https://docs.tryprofound.com/platform-config/credit-usage.md
- https://docs.tryprofound.com/context-manager/about.md
- https://docs.tryprofound.com/integrations/overview
- https://docs.tryprofound.com/integrations/wordpress/connect-wordpress-to-profound.md
- https://docs.tryprofound.com/integrations/sanity/sanity.md
- https://docs.tryprofound.com/agent-analytics/overview.md
- https://docs.tryprofound.com/agent-analytics/extensions/google-analytics.md
- https://docs.tryprofound.com/pixel/overview.md
- https://docs.tryprofound.com/pages/about.md
- https://docs.tryprofound.com/prompt-volumes/about.md
- https://docs.tryprofound.com/prompt-volumes/faq.md
- https://docs.tryprofound.com/dynamic-bot-rendering/overview.md
- https://docs.tryprofound.com/agencies/agency-mode-overview.md
- Founder screenshots: `marketing/competitors/screenshots/profound/website-2026-10-01/` (menu-platform, pricing-top, feature-page-hero)

Third party (Reported)
- https://www.newsprint.com/companies/profound/ (launch timeline index)
- https://anythingengineoptimization.com/item/2026-10-16-profound-relaunches-agents-powered-by-its-ai-marketer-aim/
- https://www.globenewswire.com/news-release/2026/07/02/3321345/0/en/Profound-Launches-Aim-to-Transform-AI-Search-Data-into-Marketing-Execution.html (403 on fetch; same text on Profound newsroom)
- https://www.digitalapplied.com/blog/profound-aim-geo-marketing-agent
- https://generatemore.ai/blog/my-profound-ai-search-visibility-review-for-saas-/-tech
- https://pricingsaas.com/companies/tryprofound
- https://www.therankmasters.com/insights/ai-visibility/profound-pricing
- https://linkeddit.com/blog/profound-review (competitor)
- https://www.airops.com/blog/profound-reviews (competitor)
- https://profound-alternatives.com/reviews/ (competitor)
- https://trakkr.ai/reviews/profound-review/agency (competitor)
- https://thatmarketingbuddy.com/pricing/profound
- https://geotoolbox.ai/blog/profound-pricing
- https://www.cmswire.com/digital-experience/profound-nabs-180m-to-scale-ai-marketing-platform/ (403; figures via search snippet)
- https://thenextweb.com/news/profound-180m-series-d-ai-answer-engine-optimisation (via search snippet)
- https://www.contentgrip.com/profound-ads-studio/ and https://help.tryprofound.com/articles/7207100173-ads-studio-design-partnership-program (via search snippet)
- https://www.g2.com/products/profound/reviews (403; figures via AirOps and Linkeddit)
