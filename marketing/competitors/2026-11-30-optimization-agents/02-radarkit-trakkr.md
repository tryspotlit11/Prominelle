# RadarKit and Trakkr: how they built the layer that improves AI visibility

_Written 30 Nov 2026. Public sources only (vendor pages, docs, changelogs, press, review sites). Nothing was signed up for or submitted._

**Labels**
- **Observed** = seen on the vendor's own page, with the date seen. Unless a different date is given, "seen" means 30 Nov 2026.
- **Reported** = said by a third party (press release, review site, competitor blog).
- **Unknown** = not found in public sources. Not guessed.
- Source codes like [R3] or [T5] point to the Sources list at the end.

**Why this note exists:** Spotlit v1 tracks. Next, we design the system and agent that act on the tracking data. These two competitors have built that layer in two very different ways:
- **RadarKit:** cheap "agents that do the work" plus spreadsheets.
- **Trakkr:** a governed work queue with a strict way to measure each result.

---

## 0. The short version

| | RadarKit | Trakkr |
|---|---|---|
| Core idea | **Track → Analyze → Act.** Five named agents turn insights into drafts, emails and replies. | **Measure → Understand → Act → Result.** One work queue (Actions). Every task gets a measurement plan that is frozen when the work starts. |
| Shape of the action layer | Agent mode with Presets, Brand Kit, **Sheets** (one row = one task, with "Run workflow"), and Connectors | **Ideas → Actions → Results**, plus Pages (a six-stage health check per URL), Diagnose, Site Optimization, Create, AI Pages, Reddit, Accuracy, Automations and a chat Agent |
| Who executes | The agents: Content drafts to WordPress, Outreach sends from your Gmail, Reddit drafts a reply you post | Four doors per task: apply a change through a connected site, write a draft, **hand a work order to Claude/ChatGPT/Cursor**, or "Run it" in one click |
| Autonomy | Manual "run workflow". Outreach sends and follows up by itself inside a ceiling you set. | A five-rung permission ladder per work area. Outreach and replies are capped at drafts. Live site writes need revert support and a weekly limit. |
| Proof it worked | No public results system. A Plan-agent "weekly wins" summary, prompt re-runs and content scores. | **Results**: windows of 14, 28, 42 or 70 days, a fixed bar, verdicts like "Earned" or "Coincided with a drop", and an earn rate. The Agent never grades its own work. |
| Price | $29 / $79 / $139 / custom. Agent allowances are metered per month. | $100 / $500 / custom, plus **Managed at $2,500/mo** (done for you) |
| Agencies | A client portal and branded PDFs on every plan | A separate **Agency mode** on Scale: roster, portfolio actions and results, scheduled reports with an approval hold, Pitches, and a white-label portal on your own domain |

---

# Part A: RadarKit (radarkit.ai)

## A1. Product map, Nov 2026

| Area | What it is | When it launched | Label |
|---|---|---|---|
| AI Visibility tracking | Runs prompts in the real chat UIs ("without APIs") of ChatGPT, Google AI Mode, AI Overviews, Copilot, Perplexity and Gemini. 50+ locations, 70+ on Enterprise. State and city tracking on Enterprise only. | 2025 (Product Hunt launches 22 Sep 2025 and 26 Nov 2025 [R21]) | Observed [R1][R2] |
| Insights pages | Overview, Prompts, Citation Data (source filters Brand / Links to Brand / Competitors / Links to Competitors), Sentiment, Query Fanouts, Competitors, Comparison | Before Jul 2026 | Observed in the vendor walkthrough video (our note of 29 Sep 2026) [R18] |
| Content module | "Create Content" with two modes, **Write With AI** and **Optimize Content**. A 3-step wizard (setup → baseline articles → outline), then an editor with Optimization, GEO and Outline panels, and "Draft to WordPress". | Before Jul 2026 | Observed [R18], founder screenshots of 15 Oct 2026 [R19] |
| **AI Agents** | Plan, Content, Outreach, Reddit and Chat agents. Agent mode has Presets, Brand Kit, Sheets and Connectors. | **29 Jun 2026** (press release; the agents page sitemap lastmod is 30 Jun 2026; a pinned X post is dated 29 Jun) | Observed [R3][R10]; Reported [R16] |
| Local Radar | Checks whether AI recommends a local business, from residential IPs. Shows appearance rate, position, rating and reviews against local rivals. | Page lastmod 25 Jul 2026 ("Introducing Local Radar" banner) | Observed [R11][R10] |
| Shopping Radar, Ads Radar | Which products and stores win AI shopping carousels; sponsored placements in AI answers | Pages lastmod 1 Sep 2026 | Observed [R12][R10] |
| AI bot visit analytics, GA4, GSC, WordPress | Bot visits and LLM referral traffic; GSC also feeds the Plan agent | Listed on all plans | Observed [R2] |
| Client Portal, branded PDF reports | For agencies. On every plan; the PDFs are metered. | Unknown | Observed [R2][R14] |
| API + MCP v1 | Reads, exports, writes (add topics and prompts, run a prompt now) and **Content agent calls**. Keys have Read / Write / **Agents** permissions. Official ChatGPT plugin. | **Sep 2026**; Oct 2026 added an "inline citations" filter | Observed [R7] |
| Coming next (no date) | Webhooks for finished exports and runs; deactivating prompts; local, shopping, ads and watched-page data in the API | n/a | Observed [R7] |
| AI SEO Chrome extension | Shows what AI bots and search engines see on a page | Unknown | Observed (nav link) [R1] |

Company facts:
- Two brothers founded it: Sanjay "Jay" Singh and Shubham Singh. Based in India. Reported [R16][R17].
- June 2026: "100+ active users" and "20M+ AI search queries processed". Reported [R16].
- Nov 2026: "200+ agencies use Local Radar". Reported [R17].

## A2. The agent system in depth

**What every agent shares:**
- **Brand Kit.** It holds what you do, the logo, positioning, audience, products, key differentiators, writing rules and proof facts (awards, case studies).
  - The agents page says every agent "reads your brand kit and RadarKit data before acting". Observed [R3].
  - The founder's reasoning in the video: if 10 sources say the same thing about you, that becomes the model's story about you [R18].
  - The June press release also calls it a "Brand Kit for white-label reports". Reported [R16].
- **Sheets.** Agent output is saved as a spreadsheet. Each row has a status and a "Run workflow" button, and there is an "Export" button. Observed [R3].
  - API detail: each sheet holds **50 rows**. A full sheet rolls over to "Name 2". The default sheet for API-made content is called "API". Observed [R6].
- **Presets.** Ready-made prompts for each agent. Observed in the video [R18].
- **Connectors.** Google Search Console, Gmail, WordPress and GA4 [R2][R3]. Slack and Telegram alerts for Enterprise. Reported [R16].
- **Chat view.** Opens with "what should we work on?" and shows reasoning steps such as "Reading citation data". Observed [R3].

| Agent | Inputs | Trigger | Output | Human approval | Connector | Credits per month (Lite / Growth / Pro) |
|---|---|---|---|---|---|---|
| **Plan** | RadarKit citation data, content types, GSC | Manual: presets ("find new prompts from GSC", "build AI visibility strategy", "summarize this week's wins") | A "Visibility strategy" sheet. Each task is routed to another agent's sheet: Content sheet, Outreach sheet, Reddit sheet, Prompts. | Not stated | GSC | Unknown (not listed as its own meter) |
| **Content** | A tracked prompt plus keyword, country and language. Cited pages for that prompt, SERP research, the brand voice. For Optimize mode: a URL. | Manual (wizard, sheet row, API or MCP) | An article in the editor with 4 scores (radarkit, seo, geo, readability). In Optimize mode: "12 entities · 8 fanouts" inserted. | Yes. "Draft to WordPress", **never auto-publishes** | WordPress | 6 / 19 / 32 articles or optimizations |
| **Outreach** | Domains that cite competitors (from Citation Data), the Brand Kit | Manual run per sheet | Sheet statuses: Queued → Agent found → Emailing → Sent → Done, or "No email" ("add email manually") | **Partly.** It sends from your Gmail, follows up and "negotiates within the ceiling you set". | Gmail | 10 / 20 / 40, shared with Reddit |
| **Reddit** | Reddit threads that AI cites for your prompts | Manual run per sheet row ("Analysing… → Analysed") | Sheet with Thread, subreddit, competitors mentioned and a Read view (post + ~30 comments, "Copy Markdown", "Open on Reddit"). Drafts a reply. | Yes. You post it yourself. | None | Shared with Outreach |
| **Chat** | Your tracking data | Manual chat | Answers in plain language | n/a | n/a | 15 / 25 / 50 messages |

Sources for the table: [R2][R3][R6][R13][R15][R16][R18].

More detail from the walkthrough video (Observed, our 29 Sep note [R18]):
- **Outreach setup questions:**
  - "buy backlinks or get mentions?"
  - whole project or one prompt?
  - which domains?
- **Follow-up settings:** for example, 2 follow-ups, every 2 days.
- **Negotiation rule:** for example, "counter 20% lower" when a site asks for money.
- **Content agent format choice:** it picks the format from the data (comparison vs listicle vs blog).
  - The API confirms it: `article_type` defaults to "the format the cited pages use most".
  - Allowed types: `blog_post`, `listicle`, `comparison`, `alternatives`, `faq`, `first_person_review`. Observed [R6].
- **Content wizard:**
  - Pick 6 baseline articles, filtered by "SERP 8 / Citations 12".
  - The outline ties each heading to a fan-out, an entity, a "GEO metric" (stats) or a People Also Ask question.
  - The editor's "Auto-Optimize" shows each suggested change with **Deny**, a score (for example 76 → 80), and "Apply Changes". Observed in founder screenshots [R19].

**Homepage mock of the Plan agent** (Observed [R1]):
- It investigates why the brand "Desky" loses "best standing desk" to Amazon. It read 12 AI answers. Amazon is cited in 9 of 12, Desky in 3 of 12.
- It then shows **"This week's agent queue"**:
  - Drafts: 1 done.
  - Outreach: pitching 4 review sites that AI cites.
  - Reddit: join 2 r/HomeOffice threads, and **skip r/StandingDesks because it bans brand posts**.
  - **Next step: re-check the prompt next week** on ChatGPT, Gemini, Perplexity and AI Mode.

**API and MCP** (Observed [R5][R6][R7][R8][R9]):
- 25 tools: 18 read, 4 write and 3 content-agent tools.
  - The changelog says "24 tools" and the tools page lists 25. This is a small conflict.
- `create_content_article` costs 1 API credit + 1 AI content credit.
  - The key needs the **Agents** permission.
  - It returns a run id; you poll it. The run starts as `processing` and ends as `completed`, `failed` or `cancelled`.
  - It is idempotent: the same prompt + type + keyword returns the existing run (`reused: true`) unless `force: true`.
  - Failed runs can be retried without a new content credit.
- `run_prompt_now` costs 1 + 1 realtime credit.
- The recipe "Write an article" says the assistant should **confirm with you first** before calling the content tool.
- Only the **Content** agent is exposed through the API. Plan, Outreach and Reddit are not.

**Triggers:**
- Everything public is manual: presets, "Run workflow" per row, chat, and API calls.
- A scheduler for agents: **Unknown**.
- Event triggers (for example "visibility dropped → run Plan"): **Unknown**.
- Webhooks are "coming next" [R7].

## A3. How an insight becomes a task, and how the task runs

1. **Insight.** Tracking finds a gap: a prompt where a rival is named and you are not, a cited page that links to rivals but not you, or a Reddit thread AI cites.
2. **Decision.** The **Plan agent** reads citations, content types and GSC, then writes a strategy sheet with tasks split by channel (content, outreach, Reddit, new prompts). Prioritisation logic: **Unknown**. Nothing public describes a score.
3. **Task.** Each row in a sheet is one task with a status.
4. **Execution.** You press "Run workflow" on the row. The matching agent runs:
   - **Content:** a draft lands in the editor, then "Draft to WordPress".
   - **Outreach:** finds the email, sends from Gmail, follows up.
   - **Reddit:** reads the thread and drafts a reply that you post.
5. **UI pattern:** a spreadsheet (sheets with tabs) plus a chat. No kanban, no to-do/done board, no queue across projects. Observed [R3].

## A4. How RadarKit measures whether a fix worked

- **No public results or outcome system.** Unknown whether one exists inside the app.
- What exists:
  - The Plan preset "summarize this week's wins" (a chart plus GSC clicks and impressions) [R18].
  - "Re-check the prompt next week" in the agent queue [R1].
  - "Rerun Prompt" (costs 1 credit) [R18][R5].
  - Content scores before publishing (radarkit / seo / geo / readability) [R6].
- No per-task baseline, window or verdict was found.

## A5. Pricing, Nov 2026 (Observed [R2])

| | Lite | Growth | Pro | Enterprise |
|---|---|---|---|---|
| Price | $29/mo | $79/mo | $139/mo | Custom, annual |
| Projects / prompts | 2 / 15 | 5 / 50 | 10 / 100 | Unlimited / custom |
| Responses per month | 900 | 9,000 | 18,000 | Custom |
| Refresh | every 72 h | daily | daily | daily or weekly |
| Content agent | 6 | 19 | 32 | custom |
| Outreach + Reddit (shared action credits) | 10 | 20 | 40 | custom |
| Chat agent messages | 15 | 25 | 50 | custom |
| Branded PDF reports | 2 | 10 | 20 | custom |
| Extra seats | none | 2 | 5 | unlimited |

Notes:
- **All plans** include competitor monitoring, local, shopping and ads tracking, AI bot visit analytics, GSC/GA4/WordPress, the client portal, full history, and MCP & API.
- There is a 7-day trial and a 48-hour refund window.
- **Conflict:** aitoolseekers (Oct 2026) says Lite has no agents and that agents start on Growth (Reported [R22]). The vendor's own page today shows agent allowances on Lite. Trust the vendor page.
- **Unknown:**
  - How many credits one outreach email or one Reddit analysis uses.
  - Annual prices.
  - Whether the portal can be white-labelled on a custom domain.

## A6. Agencies at RadarKit

- One client = one project. The client portal and branded PDF reports are on every plan, and seats grow by tier. Observed [R2][R14].
- RadarKit's own agency comparison post (updated 26 Nov 2026) does not confirm custom domains or logo control for the portal [R14].
- Local Radar is pitched at local SEO agencies. Names such as NP Digital are given as users. Reported [R17].
- No separate agency product, pricing or roster screen was found.

## A7. Evidence, reviews, complaints

- **Trustpilot:** 6 reviews, all 5 stars, all posted 30–31 May 2026, short and generic. Trustpilot itself notes the company has not invited reviews recently. Low weight. Reported [R20].
- **Capterra and GoodFirms:** no ratings. Product Hunt: tiny launches. Reported [R21].
- **Forbes India "Brand Connect" listing (29 Nov 2026):** a sponsored-style series announced by the company's own press release. Reported [R17].
- **YouTube:** third-party reviews exist in English, French and German ("Preise, Agenten, Radare"). Their content could not be read. **Unknown.**
- **Case studies with results:** none found.

## A8. RadarKit weaknesses and gaps

1. **No closed loop.** Agents produce work, but nothing public shows "did this task move the prompt?".
2. **Outreach risk (our analysis).** The agent sends real emails from your Gmail, follows up by itself and can negotiate payment for links ("buy backlinks", "counter 20% lower"). This carries:
   - deliverability risk and brand risk
   - risk under search engines' link-spam rules
3. **Content optimizer quality.** The founder's screenshots (15 Oct 2026) show NLP terms forced into headings. Example: "HeyGen: Robust **create ai** AI Avatar Customization". This is keyword stuffing that a careful writer would reject. Observed [R19].
4. **Reddit dependency.** Reddit announced (30 Sep 2026) the end of RSS on 13 Nov 2026. New public API requests stopped on 31 Oct 2026, and the remaining public access ends in March 2027. Reported [R30][R31][R32]. The impact on RadarKit's Reddit agent (which reads about 30 comments per thread) is **Unknown**.
5. **Agent docs are not public.** Sheets, presets and the Plan agent are known only from the marketing page and a video. There is no help centre for agents.
6. **Small user base and thin independent proof.** "100+ active users" (Jun 2026) [R16].

---

# Part B: Trakkr (trakkr.ai)

Company facts:
- Founder Mack Grenfell (previously at Byword). London. Founded 2025. Reported [T42].
- The homepage claims 124.4M AI answers read, 80.8M citations across 1,928 brands, and 11.4M AI crawler visits logged. Observed [T1].
- Customer logos: Nike, Spotify, Walmart, Dropbox and FT. Observed [T1]. Not verified.

## B1. Product map and launch timeline

The docs sidebar shows how they think about the product [T4]:
- **Prompts:** Prompts, Research, Diagnose
- **Visibility:** Citations, Competitors, Perception, Accuracy
- **Traffic:** Overview, Visitors, Crawlers
- **Actions:** Pages, Actions, Results
- **Growth:** Content, Site Optimization, AI Pages, Reddit, Automations
- **Agent:** Agent, Permissions, Documents
- **Integrations**
- **Agency:** Overview, Pitches, All clients, Portfolio Actions, Portfolio Results, Agency Reports, Team, White-label portal

The marketing nav is simpler: Visibility, Competitors, Citations, Perception, Agent, **Fixes**, AI revenue, Integrations. Solutions by team: Startups / Agencies / Online stores / Enterprise. Plus **Managed**. Observed [T1].

**Timeline of the action layer.** All Observed from the changelog [T3], which has 148 entries from Jan to Nov 2026.

| Date (2026) | What shipped |
|---|---|
| 10 Jan ("Trakkr V2") | **Agent** (answers questions and proposes next steps; changes need confirming) · **Automations** (triggers + conditions → Slack, email or webhook) · **Site Optimization** audit · Content tools (brand knowledge, voice, templates) · the Agent proposes reviewed WordPress edits · outreach pitch drafts · teams, client access, brand groups |
| 11 Mar | "Prism" renamed **AI Pages** (crawler-friendly versions of pages for AI bots) |
| 15 Apr | Agent can follow multi-step plans with approval requests |
| 24 Apr | **Create** content from visibility gaps (campaigns, citation tracking after publishing) · publishing to CMSs and GitHub · Actions routed to Linear, GitHub, Slack, Trello, Notion, Asana and Jira · IndexNow submissions |
| 27 Apr | **Apply reviewed site fixes** with verification and rollback · Create "watches" signals on a schedule and prepares drafts |
| 20 May | Actions generated from crawler activity |
| 27 May | Full Agent workspace (threads, brand context, tool activity) |
| 30 May | Citation findings turn into next steps (outreach, content, export) |
| 12 Jun | **Accuracy** checks (wrong facts in AI answers) · agency **Pitches** backed by measured answers |
| 29 Jun | Agency client workspace · scheduled client reports with optional approval · Search Console connection |
| 12 Jul / 27 Jul | Every prompt has a page · prompt topics |
| 31 Jul | Site Optimization opens with ranked work and copyable tickets |
| 4 Aug | Weekly plan in Actions · overnight verification for supported technical fixes |
| 18 Aug | ~2,478 "AI Recommends" public pages replaced by "report withdrawn" stubs (from our 1 Oct teardown [T43]) |
| 25 Aug | Zapier |
| 8 Sep | **Actions grouped by next step; starting work saves a measurement plan; Results record** · **Diagnose** · agency roster sorted by what needs attention · editable pitches · white-label included in Scale |
| 14 Sep | Agent **Documents** (client reports, briefs; export PDF, Word or Markdown) |
| 15 Sep | Free accounts get 1 Create article every 30 days |
| 6 Oct | "Business context" and working rules used by the Agent, Actions and Create · Automations builder with **30-day replay** before going live · MCP for Copilot and VS Code |
| 14 Oct | Site audits prioritise watched and heavily cited pages; cited pages returning 404/410 are flagged |
| 18 Oct | Agent can search the web; better publisher suggestions for outreach |
| 29 Oct | "Ask" cards on any chart or row (choose the Agent or Claude) · "See why a number moved" |
| 3 Nov | **Agency accounts on Growth get 3 pitches a month** (2 during the trial) |
| 4 Nov | "Ask the Agent why your number dropped" (when, which AI, lost citations, which rival took the spot) |
| 5 Nov | AI Pages counts pages, adds 28-day tests and new allowances · a site "land map" on Crawlers · Audiences |
| 12 Nov | **Claim your business in ChatGPT** from Actions (drafted description + DNS steps) |
| Nov | Reddit subreddit selection and keyword alerts retired after Reddit ended its public feeds (Reddit doc [T14]) |
| 25 Nov | Agent gives a short verdict on why a score moved |
| No date | **Managed** service (example customer started 1 Sep) [T34] |

## B2. The engine of the action layer: Ideas → Actions → Results

### Where ideas come from (Observed [T5])

Suggestions are built only from evidence already attached to the brand:
- Search Console gaps
- crawler access and fetch patterns
- site audit findings
- outreach sources worth being cited by
- discussion threads
- content gaps
- competitor movement
- perception and diagnosis findings
- answer accuracy checks

Rules:
- **Duplicate signals update one suggestion** instead of adding copies.
- A suggestion **retires when the fact behind it stops being true**.
- The same row shows up in Optimize, Accuracy and the crawler dashboard.
- "Ideas appear once your first scan finishes, and the Agent picks **three each Monday**."
- Ideas are shown "best first". **The scoring formula is Unknown.** Automations can trigger on "Suggested action appears", optionally at **fit score 60 or 80** [T10], so a 0–100 fit score exists.
- **Dismissing asks for a reason in one click, and the answer tunes future suggestions.**

### The Actions page (Observed [T5])

- A short list, with no tab bar or stats strip. Three groups:
  - **Ready for you:** staged by the Agent, needs a decision
  - **In progress:** work committed this week (Mon–Sun)
  - **Measuring:** shipped work inside its window
- Two "doors" under the list: **Ideas** (everything found, best first, including snoozed or dismissed) and **Results**.
- Row status reads "With you", "Not started", or the day of its measuring window.
- **Ready for you holds four item types:**
  - staged change → Approve / Decline
  - draft → you send it, or it stays a draft
  - question → Answer / Use the default
  - measured drop → Revert / Keep
- A work page reads top to bottom: verdict and first step → evidence → the change or draft → numbered "What to do" steps → Activity. **At most two buttons** in the decision area.
- Keyboard: `j`/`k` move, Enter opens, `x` dismisses (with a reason), `s` snoozes a week, `d` marks done.

### Starting a task freezes a measurement plan (Observed [T5][T6])

- "What we'll measure" opens first. It shows:
  - the primary measure and its subject
  - any other watched measures
  - the window in days
  - one line stating the bar
- You choose: join this week's plan, or just queue it.
- Confirming **stamps and freezes** the plan. The measure cannot be swapped later.

### The four ways to execute ("doors") (Observed [T5])

| Door | What happens |
|---|---|
| **The change** | Shows a diff and applies it through your connected site |
| **Draft** | Writes an article, FAQ, outreach note or reply for you to send |
| **Hand to Claude (or your connected app)** | Builds a self-contained **work order** to paste into Claude, Cursor or ChatGPT. "Mark as handed off" logs it. |
| **Run it** | Trakkr does the work in one click |

Their own line: **"Trakkr diagnoses, your AI acts, and Trakkr verifies."**

### Pages: a six-stage journey per URL (Observed [T7])

| Stage | Question | Passes when | Data |
|---|---|---|---|
| Available | Can a request reach it? | 200 + indexable | Checked on demand |
| Reached | Do AI bots fetch it? | ≥5 fetches in 30 days, including search bots | Crawler logs, nightly |
| Understood | Does a bot get the text? | A non-JS bot reads what a browser reads (degraded at 30–60%) | Page check |
| Relevant | Does it match what people ask? | ≥2 citable queries match tracked prompts | **Estimated** |
| Selected | Is it cited? | Cited in the last 30 days | Citation history |
| Visited | Do people arrive? | Arrivals from an AI answer or search | Traffic, nightly |

How the verdict works:
- **A fixed rule, not a language model, writes it.** The rule names the first Degraded or Stalled stage.
- "Relevant" can never be the site-wide bottleneck, because it is estimated.
- There is no verdict until 3 stages are measured.
- A count stage measured for under 14 days says "Too early to judge".
- A missing data source shows grey ("Not measured") and never counts against the page.

### Diagnose: a brief on one question (Observed [T15])

**How it samples:**
- ChatGPT with search and from memory
- Perplexity with search
- Claude and Gemini from memory

**Evidence packs:**
- tracked score
- 4-week trajectory
- phrasing variants
- cited pages
- your pages and their schema
- perception themes
- Reddit threads
- the previous diagnosis

**"Who names you" logic:**
- Named in both modes → no fix needed.
- Named only with search → your pages carry you, but training data doesn't.
- Named only from memory → a retrieval or citation problem.
- Named in neither → you need more than a page edit.

**"Answer vs source" logic:** if the cited page lists you but the answer doesn't, the problem is downstream of that page.

**Output:**
- Up to 3 fixes, ordered by severity ("Fix 1 · Start here").
- Each fix has an **owner** (Content, Marketing, Dev, Product or Partnerships), a timeframe, an estimated reach and a first step.
- Buttons: **"Send N fixes to Actions"**, "Track this question", "Scan again" (shows what changed).

**Allowance per brand per month:** Growth 25, Scale 200, trial 10.

### Site Optimization (Observed [T13])

**What the scan checks:**
- It fetches pages **without JavaScript** (to mimic ChatGPT, Claude and Perplexity).
- Per page: status, HTTPS, indexing, canonical, title and description, headings, links, alt text, readability, text volume, answer structure, freshness, schema, response time.
- Domain level: robots.txt, sitemap, llms.txt, mcp.json, security.txt.
- The scan makes **no model calls**.
- Trakkr itself says "no AI platform reads llms.txt today".

**Scoring:**
- Each check scores pass 1, warn 0.5, fail 0, weighted. "Serve full content to non-JS bots" weighs the most.
- Hard caps: no content → 0; noindex → 10; bad HTTPS → 40.
- The site score is weighted by bot fetches, citations and clicks.
- **"Points"** splits the gap to 100 across checks.

**Page budget:** watched pages first, then the pages AI uses most (up to half the budget), then the rest.

**Fix queue:**
- Groups: **To do / Verifying / Done**.
- Each row has a verb-first **Work** line, an **Evidence** line, and a **"Wrong if"** line (when the finding is a false alarm).
- Buttons: "Copy for a ticket", "Send to dev" (email), "Open these pages".

**Apply fixes:**
- "Fix it for me" covers titles and descriptions, missing meta descriptions, schema, canonical, OG/Twitter tags, llms.txt and the robots.txt AI block. The doc says "eight" check types and names seven.
- Destinations: WordPress, Webflow, Shopify, GitHub (GitHub opens a pull request).
- You see a diff before applying, a re-crawl verifies it, and you can roll it back.

**Limits:**
- Scans need Growth or higher.
- Page budget: 250 on Growth, 500 on Scale.
- 1 manual scan per 24 h, plus a weekly scheduled scan.
- 25 fix drafts per brand per 24 h.

**What each platform can write** (Observed [T17]):

| Platform | Content | Fixes |
|---|---|---|
| WordPress | posts and pages, draft or live | meta, social, canonical, schema, alt, llms.txt, robots.txt |
| Webflow | CMS items | meta, social, canonical, alt; robots.txt and llms.txt if the token allows |
| Shopify | pages and blog articles | **meta title and description only** |
| GitHub | content files via pull request (Markdown, MDX, Astro, Docusaurus, Next.js routes) | meta, social, canonical, schema, headings, llms.txt, robots.txt |

### Create (content) (Observed [T11])

- **Ideas** come from prompts, citations, Reddit, crawler hits and AI referrals. Each shows its evidence and your current position.

**Inputs (Settings):**
- brand terms to prefer or avoid
- **voice from pasted writing samples**
- messaging: CTA, positioning, **compliance mode**, comparison context
- audiences
- a Knowledge base of facts, quotes and methods
- your site pages (for internal links)
- templates
- **the pages AI cites for the query, with the snippets they used**

**Generation:**
- 7 template presets ("Comparison Roundup" to "FAQ"). Length 900–2,400 words, default 1,400.
- **Five passes: Research → Draft → Enhance → Verify → Score.**
- Text streams in. A failed run is refunded.

**Campaigns:** a group of articles on one topic, measured against a coverage baseline frozen at the start.

**Publishing:**
- A draft is pushed to WordPress, Webflow, Shopify or GitHub. You publish there.
- Or you export Markdown/HTML, or paste a URL that is already live.
- **If you forget to link the live URL, Trakkr scans your sitemap for a matching slug and suggests it.**

**Agent auto-publish settings:**
- articles per week
- allowed signals
- a quality bar
- three modes: "Review before publishing", **"Auto-publish strong drafts"**, "Keep as drafts only"
- a monthly credit cap and a balance threshold where it pauses itself

**After publishing:** the "Live" tab tracks citations from the publish date. It shows a timeline of publish → first crawl → first citation, the engines citing the page, and the queries won.

**Credits:** Growth 25 and Scale 100 articles a month, shared across brands. No rollover.

### AI Pages (Observed [T12])

**What it serves:**
- A version of your page **for AI crawlers only**.
- It starts from your live page, strips scripts and adds JSON-LD.
- By default it also adds a summary, facts and answers near the top.
- **Every added line must point to a sentence on your page.** A number must appear in its source sentence. Unsupported lines are dropped.
- A second mode, "Your page, rendered", adds no text.

**Where it runs:**
- "a small piece of code in front of your site" (a proxy).
- The 21 Jul changelog mentions failed setup checks for "domains not proxied through Cloudflare", so the setup is Cloudflare-based [T3].
- Supported: Webflow. Squarespace works but needs testing first. Framer and HubSpot only on approved setups. **Shopify and Wix are not supported.**

**Which bots get the AI version:**
- **On by default:** bots answering a user now (ChatGPT-User, Claude-User, Perplexity-User), AI-search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot), training bots (GPTBot, ClaudeBot).
- **Off by default:** Bingbot, Applebot, Google-Agent. **Googlebot cannot be added.**

**Humans and safety:**
- Humans get the normal page. Trakkr checks this every 4 hours.
- If Trakkr is down, the normal page is served.
- "Trakkr does not claim AI Pages increases citations."

**Refresh:** when a crawler reads the page, a daily sweep runs, the sitemap `lastmod` changes, or a WordPress page is saved. Optional "Hold new versions until I approve them". Instant rollback.

**Proof:** a **28-day holdout test**. It holds back about **1 in 5 similar pages** and compares citations per page between the two groups.

**Allowance:**
- Pages kept fresh: 250 per brand on Growth, 2,500 on Scale, +1,000 for $79/mo.
- Pages are chosen by citations, then reads, re-ranked daily.
- **Conflict:** the pricing page still says "AI crawler visits optimized 2,500 / 10,000 per month" [T2]. The docs and the 5 Nov changelog moved to page counts [T12][T3].

### Reddit (Observed [T14])

- Threads come **only from AI citations**, not from monitoring subreddits. Subreddit selection, keyword alerts and the Reddit email digest were retired in Nov 2026 when Reddit ended its public feeds.
- A thread cited **at least twice that does not name you** becomes an Action: "Join the r/… thread AI keeps citing".
- The thread view shows:
  - a verdict: names you (quoting the sentence), only rivals, or no tracked brand
  - citations in 30 days and the last cited date
  - a timeline
  - the tools it names
  - the prompts it is cited for
- **"Draft a reply with Agent" appears only when the thread names rivals but not you.**
- The draft answers the question first, mentions the brand once and discloses that you work there.
- **Trakkr never posts on Reddit, and there is no setting to enable it.**

### Accuracy (Observed [T16])

- Asks ChatGPT, Claude and Gemini with **search off**, then grades the answers against your site, confirmed facts and an independent record.
- **An error counts only if it repeats in 2 of 3 asks.**
- Unsettled claims go to "Needs your answer" (True / False / Doesn't matter).
- **"Plan the fix"** adds the error to Actions. A page edit is offered only when a line contradicts a confirmed fact, and the removed line must match a saved copy exactly.
- Recheck cadence adapts: after 8 correct checks in a row a question moves from weekly to monthly; any false answer moves it back.

## B3. The Agent, Automations and permissions

### Agent (Observed [T8][T36])

- **Where:** a chat workspace at /agent, a drawer on every page (⇧⌘K), and "Ask Agent" on rows.
- **Data it reads:** a fresh snapshot each turn:
  - visibility, prompts and rankings
  - citations and gaps
  - perception
  - crawler activity and GA traffic
  - the Actions queue
  - connected sites, audit findings and the brand profile
  - changes since the last report
- It can also fetch live pages, **search the web** (since 18 Oct) and search Trakkr's docs.
- **Three modes:**
  - **Answer:** usually one tool call.
  - **Investigate:** multi-step; tool calls stream in and can be expanded.
  - **Execute:** proposes changes as **suggestion cards**.
- **What it can propose:**
  - track or untrack prompts; remove competitors
  - save memory; handle Actions
  - **apply or roll back page fixes**
  - connect platforms; manage automations; tag prompts
  - generate articles; run live answer checks
  - shortlist placements; update outreach records
  - export; build documents
- **Card states:** Awaiting / Confirmed (with Undo where possible) / Dismissed / Failed (Retry).
  - Cards that cost resources or can't be undone say so first: article credit, answer-check calls, report compute, **sent email**.
  - After the same kind of work is approved several times unchanged, the card offers to **stop asking** ("Review in Approvals" / "Keep asking").
- **Memory:** Suggested (inactive until kept), Learned and Rules. You can teach it mid-chat ("remember…").
- **Other features:**
  - Threads, with "Waiting on you".
  - **Routines**: scheduled automations created by talking to the Agent; nothing is created until you confirm.
  - **Documents**: monthly client reports, board updates.
  - Email drafts at /agent/drafts; finished drafts open in your own mail client.
- **Limits:** chat does not use prompt slots. The underlying model is not named ("a language model"). Unknown which one.

### Automations (Observed [T10])

- **Canvas with four steps:**
  - **Watch:** top cited pages, owned pages, prompts, competitors or crawler activity; optional top-N or URL path.
  - **Check:** a schedule or one event.
  - **Act:** areas plus a rung.
  - **Tell:** in-app, Slack, email or webhook.
- **How to build one:** describe it in a sentence and Trakkr drafts the flow. Exact conditions compile to rules; judgment work compiles to Agent runs.
- **Templates:** Citation guard, Comparison watcher, Weekly digest, Crawler health.
- **Seeded for new brands, at "Suggest only":** Watch your money pages, Watch crawler health, Find citation wins.
- **Triggers:**
  - visibility moves (any / 5% / 10%); rank moves (any / 3 / 5 places)
  - perception threshold; audit score drop
  - new citation (seen 1×, 2× or 5×)
  - **"Prompt has no answer from you"** (AI names 1, 2 or 3 rivals and not you)
  - **suggested action appears** (fit score 60 or 80)
  - competitor moves; research finishes
  - report ready; article written or published; campaign finished; work created or finished
- **Cooldowns:** from 15 minutes to 24 hours.
- **Exact-rule actions:** email, Slack, Teams, webhook, summary, PDF report, **generate article**, create campaign, **draft outreach**, add prompt to tracking, **publish to your site**, Google Sheets, work item, Notion page.
- **Before going live: "Before it goes live" replays the last 30 days.** It shows how often the automation would have fired, a per-day strip, and a preview of the message.
- **Register outcome badges:** Nothing found / Found something / Prepared work / Performed work / Delivered / Latest failed / Waiting on setup. "Quiet checks are recorded as real results."
- **Limits:**
  - Saved automations per brand: trial 1, Growth 3, Scale unlimited.
  - Agent automations: 60 checks per month each, plus a monthly spend safeguard per brand. They pause when the limit is hit.

### The permission ladder (Observed [T9][T10])

- **Six work areas:** Technical fixes · Page improvements · Content refreshes · New content · Getting listed (outreach) · Community replies.
- **Five rungs:**
  1. Tells you
  2. **Suggest only** (the default)
  3. Prepare drafts
  4. Prepare for approval (needs a CMS that can undo)
  5. **Handle it** (changes up to a weekly limit and reports each one)
- **Caps:**
  - Only Technical fixes and Page improvements can ever write to a live site.
  - Content stops at a draft.
  - **Outreach and community replies stop at "Prepare drafts". A person sends.**
  - An automation can't raise its own rung, widen its scope or raise its limit.
- **Weekly limit per area:** choose 1, 2, 3, 5, 10 or 20; default 5; hard max 50. Rolling 7 days. Only applied changes count.
- **"Handle it" is earned through clean runs, shown in a "Trust" bar.** It needs auto-revert armed. If the quality check trips, the automation pauses itself.
- **Pre-write checks:**
  - the automation is running and its creator is still an editor
  - the brand has paid access
  - **the target is a page the brand owns**
  - a before-snapshot exists
  - the platform can revert this fix type
  - the weekly limit has room
  - auto-revert is armed
- **Status:** "Until the safety rollout reaches your brand, every automation is clamped to Suggest only." **So full autonomy is not live for everyone yet.**

## B4. How Trakkr measures whether a fix worked (Observed [T6][T5])

- Measurement runs in the data pipeline (crawler, citation and GSC evidence). **"The Agent does not grade its own work"** and "never marks its own work Earned".

| Work type | Window | Primary measure |
|---|---|---|
| Technical fix | 14 days | AI bot fetches |
| Page improvement | 28 days | Search Console clicks |
| Content refresh | 42 days | New citations |
| New content | 42 days | New citations (bot fetches as support) |
| Outreach draft | 42 days | Citations from the target source |
| Reply draft | 42 days | Whether an AI cites the thread |
| Campaign | 70 days | Combined citations, fetches and clicks |
| Setup / Watch | Not measured | n/a |

**The bar:**
- The after value must be **at least the higher of (before × 1.25) and (before + 3)**. For impressions the floor is +50.
- Example: a baseline of 20 needs 25. Going from 2 to 3 misses.
- With no saved "before" reading, the result stays unjudged.

**Verdicts:**
- **Measuring** (shows "day X of Y")
- **Earned**
- **Below the bar** (enough evidence, but it moved less than the bar)
- **Coincided with a drop**: a fall of ≥25% that clears an absolute floor (5 fetches or clicks, 2 citations, 50 impressions) from a baseline at least 4× that floor
- **Couldn't measure**: never counted as a loss and never triggers a rollback
- **Reverted**

**Earn rate** = Earned ÷ (Earned + Below the bar + Coincided with a drop). The unmeasured count is always shown beside it.

**Causation wording:** "coincided with", never "caused". Rises get the same careful wording.

**Noise guard:** if bot fetches fall more than 40% across unrelated brands on the same day, that day is treated as suspect.

**Reverts:**
- Need a saved original and must happen within 30 days.
- Under "Handle it" with auto-rollback armed, a measured drop reverts automatically. Otherwise it goes to "Ready for you" as **Revert / Keep**.

**Results UI:**
- Table columns: Work, Page, Before → after, Window, Result, Date, Who.
- CSV export.
- A **Quarter recap** at /results/quarter (printable).
- A **1200×630 share card** for Earned results. White-label cards show the agency name.

**Other proof tools:**
- The AI Pages 28-day holdout test (B2).
- Create's publish → first crawl → first citation timeline (B2).

## B5. Trakkr: brands vs agencies

**Short answer:** one product and one pricing page. The agency layer is a **mode** that sits beside the normal brand pages and needs Scale.

### Product differences

| | Brand account (Growth $100) | Agency (Agency mode on Scale $500) |
|---|---|---|
| Brands | 1 (+$50 each) | 10 (+$50 each; "from nine brands, Scale costs no more") |
| Seats | 3 (+$20) | Unlimited team seats; **portal clients don't use seats** |
| Home | Dashboard of one brand | **All clients** roster (/agency) |
| Work queue | Actions for the brand | **Portfolio Actions**: every client's queue in one list |
| Results | Results | **Portfolio Results** + an Automations lens per client |
| Reports | Reports, Documents | **Agency Reports**: schedules per client, approval hold, history |
| Selling | n/a | **Pitches**: one-off prospect reports (3/month on Growth for agency accounts since 3 Nov 2026) |
| Client access | none | **White-label portal** on your own domain, read-only |
| API | MCP only | REST API, Looker Studio, MCP (`manage_client`, `get_portfolio_actions`, `compare_brands`) |

**Turning agency mode on** (Observed [T20]):
- Settings → People → "Reports and agency" → **Agency mode**. Only the team owner can switch it.
- **If you said "agency" at sign-up and own the team, it turns on the first time you open /agency.**
- Turning it off deletes nothing.
- The docs give an honesty test: you track separate organisations, you log in to answer clients' questions, prospects need an audit before paying, or clients should see only their own numbers. **"One signal is weak. Two or more make the case."**

**All clients roster** (Observed [T24]):
- Each client is judged against **its own usual range**, not against other clients:
  - The centre is the average of the last 7 daily readings.
  - The width is the client's normal day-to-day movement, at least ±2 points.
  - A client needs 14 days of readings first; until then it is "still learning".
- **Attention groups:**
  - **Needs you:** below range, a report waiting for approval, pending actions, a scan overdue by 12 h, or analytics stopped
  - **Report due in 7 days**
  - **Rising**
  - **Steady**
  - **Not scoring**
- **Tiles:** score, change against the client's own reading from 7–21 days earlier, a 28-day chart over the band, **the one thing the client needs from you (in words)**, portal activity and the next report.
- **The landing page shows "Gone quiet"** for a client with 23 days without portal visits or report opens [T32]. This is a churn-risk signal.
- **Bulk actions:** send reports (always confirms, labelling each client as sending now / awaiting approval / skipped), export CSV, archive. **No side-by-side comparison view; use CSV.**

**Portfolio Actions** (Observed [T22]):
- **Group by:**
  - time horizon (Now / Up next / Later, the default)
  - client
  - category (Content, Technical, Competitive, Optimization, Citation, Setup, Reddit, Diagnose)
  - **action type, which shows the same job across clients, largest pile first: "Fix Broken Cited Page (6 brands)"**
- **Pulse counts that also act as filters:** Open, **Quick wins**, Clients with work, Done in 7 days.
- **Bulk:** complete / snooze 3 days / dismiss / copy as a client-prefixed list. Completing in bulk attaches the right per-brand snapshot, so measurement stays correct.
- Filters live in the URL, so a filtered view can be shared as a link.

**Portfolio Results** (Observed [T23]):
- Verdict counts plus a sentence such as "7 changes earned a measurable lift across 4 clients".
- If at least 3 results are unmeasured and they are at least 40% of the total, it names the shared cause once (for example "missing Search Console") and offers "Show only these".
- **"Copy client update"**: plain text with up to 5 earned results and the full tally, to paste into an email. The page advises treating it as a draft.

**Agency Reports** (Observed [T25]):
- Cadence: weekly, every 2 weeks, monthly or quarterly.
- Window: 7, 14 or 30 days.
- Sections to include: Visibility, Competitors, Citations, Recommendations.
- Optional PDF attachment.
- **"Require my approval before each send"**: prepared reports wait in an "Awaiting approval" inbox. The commentary box is prefilled with the generated headline; then **Approve and send** or **Skip**.
- Statuses include Needs approval, Last send bounced, Partially sent.
- Sending needs a verified agency email sender.
- **One-off report:** "Ask Agent to generate".

**Pitches** (Observed [T21][T32]):
- **Inputs:** prospect name and a **specific focus**, markets (country, city, language), an optional website, audience and competitors, and **up to 8 questions** you approve.
  - The landing page says "up to eight rivals and twelve questions". This conflicts with the docs.
- **What runs:**
  - ChatGPT and Perplexity with web search; Gemini and Claude from model knowledge.
  - **These are "captured API answers, so a fresh consumer chat may differ."**
- **Per question and engine:** Named / Absent / Unavailable / Not run.
- **Publish rule:** every question needs ≥1 usable answer, and ≥50% of the planned answers must come back. Otherwise nothing is published.
- **The report:**
  - Measured numbers are locked; the "Story" and "Look" layers are editable.
  - Shared privately or by link (with optional password), or as a PDF.
  - **Uses no brand slot and starts no tracking.**
  - The landing page says "Trakkr's name nowhere".
- **"They signed" → "Add a client" opens pre-filled** with the website, the questions and the competitors.

**White-label portal** (Observed [T26]):
- Needs **paid** Scale. A Scale trial opens the internal agency workspace but not the client portal, the email sender or recurring client reports.
- Custom domain required, plus your logo, favicon, colour and login text. No Trakkr marks anywhere, including emails.
- **What clients see:**
  - always on: Dashboard, Prompts, Citations, Competitors
  - on by default: Reports, Perception
  - off until you enable them: **Pages, Results, Documents**
  - The menu is portal-wide, so you cannot show different pages to different clients.
- Clients can't edit, start checks or invite anyone. Export needs both a portal-level switch and a per-client switch.
- Other settings: onboarding text, methodology text, footer links, logs.

**Roles:** a teammate uses a seat and can act; a portal client is read-only and uses no seat. The docs warn that the wrong invite type either leaks data or blocks the work [T20].

### Go-to-market differences

| | Brands | Agencies |
|---|---|---|
| Main page | Homepage "Turn AI search into revenue." [T1]; Startups "Win AI search before the big brands do." [T33] | "**Win the pitch. Keep the client.**" [T32] |
| Story | Find the gap → ship the fix → watch it work. Revenue from AI visitors (GA4). | Pitch prospects with a report under your logo; run 12 clients and see "three need you"; their portal, your name |
| Plan card | Growth: "Most teams start here · For one brand proving AI search works" | Scale: "**Built for agencies** · For agencies and multi-brand teams" [T2] |
| Proof | Futuro case study (3× AI traffic in 60 days) | Visum Labs CEO: "The white-label was non-negotiable", a "five-figure ARR line" |
| Entry offer | 14-day Growth trial (card required) | The same trial; **3 pitches a month on Growth for agency accounts**; the white-label portal needs paid Scale |
| Done-for-you | **Managed**: $2,500/mo (or $2,000/mo yearly), from $6,000 for larger brands; a free 90-day plan "not a trial" | Not marketed to agencies (Managed competes with agencies: "agencies $5,000–$15,000 a month") |

- The homepage has a "For brands / For agencies" toggle, but the fetched page showed the same hero for both. Whether the toggle changes anything: **Unknown** [T1].
- `/pricing?for=agencies` shows the same page as brands (the parameter looks like tracking only) [T2].
- **Pre-sign-up live result:**
  - Today the homepage asks for a "Brand domain" and promises the first report "Ready in 2 minutes" inside the trial. All hero data is labelled "Example data" [T1].
  - Whether a live result still shows **before** sign-up: **Unknown**. The /start page is a JavaScript app and could not be read.

### Managed (done for you) (Observed [T34])

- **What the team ships every working day:**
  - pages, FAQs, schema and size tables on Shopify, WordPress, Webflow or GitHub
  - listings on Google, Amazon, Bing, Apple Maps, Yelp and Wikidata
  - **disclosed** replies in cited Reddit and Quora threads
  - Trustpilot, G2 and YouTube upkeep
  - pitches to the editors of buyer's guides
  - fact fixes
- **How it works:**
  - Work is ordered by expected impact.
  - A **playbook** sets what is true, how the brand sounds, and what needs approval (prices, health claims, naming a competitor).
  - **Every change gets a "receipt":** where it happened, before/after, what the playbook allowed, and how it performed over its window.
- **Monthly allowance:** up to 10 new or rebuilt pages, 25 pitches and 15 replies.
- **Onboarding:** a 15-minute written kickoff, no calls. The first fix usually goes live in week 1. A day-90 review follows.
- **Guarantee:** "Nothing goes out without a person reading it first."

## B6. Pricing, Nov 2026 (Observed [T2][T27])

| | Growth | Scale | Enterprise | Managed |
|---|---|---|---|---|
| Monthly | $100 | $500 | Custom (annual) | $2,500 (from $6,000 for larger brands) |
| Annual | $1,000/yr | $5,000/yr | contract | $2,000/mo billed yearly |
| Brands / prompts per brand | 1 / 50 | 10 / 50 | sized | Scale included |
| Models | 8, daily | 8, daily | 8 | 8 |
| Seats | 3 | Unlimited | Unlimited | Unlimited |
| Alerts and automations | 3 | Unlimited | Unlimited | Unlimited |
| Article credits | 25/mo | 100/mo | custom | custom |
| Diagnoses | 25/mo | 200/mo | as Scale | n/a |
| AI Pages kept fresh | 250 per brand | 2,500 per brand | custom | n/a |
| Site audit page budget | 250 | 500 | n/a | n/a |
| Agent, Actions, Results, Site fixes, Accuracy, MCP | Yes (paid) | Yes | Yes | Yes |
| REST API, Looker Studio, agency workspace, white-label, client logins | No | Yes | Yes | Yes |

Notes:
- **Add-ons:**
  - extra brand $50/mo
  - prompts from $39 per 50
  - extra market $30/mo (pricing page) or "quoted per change" (billing doc)
  - ChatGPT Shopping $49 per brand/mo after 1 free month
  - AI Pages +1,000 pages for $79/mo
- **Trial:** 14-day Growth trial, card required. A Scale trial is offered to paying Growth customers. **There is no free plan** (FAQ), but the 15 Sep changelog gives free accounts 1 Create article every 30 days.
- **Conflict with our Sep note:** Enterprise was "from $1,000" (also reported by rework.com on 2 Oct [T40]). It is now "Custom". Managed is new.

## B7. Evidence, results, complaints

- **Futuro case study** (Observed [T37]). Customer since May 2026 on Growth; the story covers 14 May–19 Aug 2026.
  - **Starting point:** server logs showed AI crawlers hitting errors. A Cloudflare–origin certificate problem plus a strict bot challenge caused 123 failed requests on 11–13 May. On 2 Jun every AI crawler requesting /pricing got a 404.
  - **What was done:** 26 recorded changes, built by Futuro's own team from Trakkr's findings and drafts. They included:
    - relaxing Cloudflare
    - fixing /pricing
    - a ranked comparison page
    - answer capsules
    - FAQPage schema on 84 entries
    - Offer/Product schema
    - llms.txt
    - vertical comparison pages
  - **Results:**
    - AI assistant page fetches went from 13.5/day to 71.9/day (5.3×).
    - /pricing was first cited on 24 Jun.
    - Perplexity named Futuro daily for "voice AI for nail salons".
    - Futuro ranked #1 among cited domains on 8 salon questions **but 90th on 28 broad questions**.
    - AI-referred sessions converted at 30.4% vs 5.3% site-wide.
  - **Caveats Trakkr states itself:** no causation; **Futuro got a service credit for the testimonial**.
- **G2:** 1 review (5 stars, Jan 2026, marked "incentivized"). Reported [T42].
- **Competitor critiques** (biased sources):
  - rework.com (2 Oct 2026): no middle tier for 2–3 brands, a 5× jump from Growth to Scale, a fixed 8-model cap [T40].
  - LLM Pulse (updated 20 Nov 2026): 50-prompt cap, multi-brand gated to $500, thin sentiment depth, "content marketing" reviews [T41].
  - LLM Pulse also says there is no Looker connector on public plans. **This conflicts** with Trakkr's docs, which list Looker Studio on Scale.
- **Withdrawn public pages:**
  - In Aug 2026 Trakkr replaced ~2,478 "AI Recommends" pages with "Unsupported report withdrawn" stubs dated 18 Aug 2026 (our 1 Oct teardown [T43]).
  - On 30 Nov the directory shows **1,012 records**, "We are rebuilding this library around stored responses", "Prior unsupported findings are withdrawn", "63 weak URLs have been removed from search", and "365 records are high-value rebuild candidates". Observed [T38].
  - Older sample URLs now return 404.
- **Founder posts on X or LinkedIn about the action layer:** none found. **Unknown.**

## B8. Trakkr weaknesses and gaps

1. **Heavy and still moving.** 148 changelog entries in 11 months, and many renames (Prism → AI Pages, Workflows → Automations, /proof → /results, /agency/demos → /agency/pitches, /agency/compare → /agency). A lot to learn for a small brand.
2. **Autonomy is mostly a promise so far.** Automations are "clamped to Suggest only" until a safety rollout reaches the brand. Live site writes only cover meta, schema, canonical, social, alt, llms.txt and robots.txt. **Shopify gets meta title and description only.**
3. **Measurement depends on connections.** Without crawler logs or GSC, many results read "Couldn't measure". Technical and page-improvement work is judged on bot fetches and GSC clicks, **not on whether AI names the brand**.
4. **API answers, not real UIs.** Pitches use API answers, Diagnose samples models by API, and Accuracy uses API with search off. Trakkr itself admits consumer chats may differ.
5. **Reddit is weakened.** Discovery and alerts were retired in Nov 2026 after Reddit's feed shutdown; only cited threads remain.
6. **Credibility hit** from mass-generated public pages (withdrawn Aug 2026, still being rebuilt in Nov).
7. **Pricing gap.** $100 for 1 brand, then $500. Agencies with 2–3 clients pay $100 + $50 per extra brand on Growth but get no portal.
8. **AI Pages** needs a proxy in front of the site (Cloudflare-style), does not work on Shopify or Wix, and is a "serve bots a different page" feature that some buyers will see as risky. Trakkr mitigates this (sentence tracing, search engines off by default, Googlebot excluded).
9. **Thin independent reviews**, and one case study where the customer got a service credit.

---

# Part C: Side by side

| Question | RadarKit | Trakkr |
|---|---|---|
| Data the action layer reads | Citations, content types, fan-outs, SERP, GSC, Brand Kit | Prompts, citations, competitors, perception, accuracy, crawler logs, GSC, GA4/PostHog, site audit, business context, Knowledge base |
| How insight becomes a task | The Plan agent writes a strategy sheet (tabs per channel) | Signals → deduped Ideas (fit score, best first, auto-retire) → the Agent picks 3 each Monday → Actions |
| Task UI | Spreadsheet rows + "Run workflow" | A short list with 3 groups + Ideas/Results doors; Site Optimization uses To do / Verifying / Done |
| Execution | Agents run: WordPress draft, Gmail send, Reddit draft | Diff + apply via CMS/GitHub, draft, **work order for your AI**, or "Run it" |
| Sends email by itself? | **Yes** (Gmail, follow-ups, negotiation) | **No.** Outreach is capped at drafts. |
| Posts to Reddit? | No (you post) | No (never) |
| Auto-publishes content? | No | Optional "Auto-publish strong drafts" |
| Writes site fixes? | No (only drafts content to WordPress) | Yes: meta, schema, canonical, social, alt, llms.txt, robots.txt; with snapshots and a 30-day revert |
| Serves bots a different page? | No | AI Pages |
| Scheduling | Unknown | Automations, Routines, scheduled Create, weekly Monday picks, weekly scans |
| Measurement | Weekly wins summary, re-run prompts | Frozen plan, windows, bar, verdicts, earn rate, holdout test |
| Credits | Monthly allowances per agent | Article credits, diagnoses, automation check caps, AI Pages pages |
| MCP | 25 tools; content agent callable | 86 tools; actions, diagnoses, articles, clients |
| Agencies | Portal + PDFs on every plan | Agency mode, Pitches, white-label portal, portfolio queue (Scale) |

---

# Part D: What Spotlit can steal (specific enough to build)

1. **A frozen measurement plan per task.**
   - When a user clicks "Start" on a task, save: subject (prompt or URL), primary metric, baseline value, window, and bar.
   - Use Trakkr's bar: after ≥ max(before × 1.25, before + 3).
   - Verdicts: Earned / Below the bar / Coincided with a drop / Couldn't measure.
   - Earn rate leaves out "Couldn't measure".
   - For Spotlit, the primary metric can be **"named in X of N real ChatGPT runs for this prompt"** or **"times our URL was cited"**. Use a 28-day window for page edits and 42 days for new pages. This upgrades our before/after proof into a contract.
2. **Four execution doors on every task.** Apply / Draft / **Copy work order for Claude or ChatGPT** / Mark done. The "work order" is a self-contained brief: the evidence, the exact change, and acceptance checks. It needs no CMS connector, which fits a product with no CMS publishing.
3. **An ideas pipeline with hygiene.**
   - one suggestion per fact (dedupe)
   - auto-retire when the fact stops being true
   - dismiss needs a one-click reason
   - "3 picks every Monday" as the weekly plan
4. **The RadarKit Plan-agent sheet.**
   - One "strategy" run creates rows split by channel (page to write / site fix / outreach target / thread / new prompt to track).
   - Each row has a status column and a "Run" button.
   - Cap a sheet at 50 rows.
   - Show "This week's queue: drafts, outreach, threads, next step: re-check the prompt next week".
5. **Pick the content format from evidence.** The default page format is the format the cited pages use most (RadarKit's `article_type` default). Show "SERP N / Cited N" baseline pages, and tie each heading to a fan-out query.
6. **A thread-reply rule.**
   - Offer "Draft a reply" only when the thread is cited ≥2 times **and** names rivals but not you.
   - The draft answers the question first, names the brand once, and states the affiliation.
   - Never auto-post. Add a "skip, this subreddit bans brand posts" note.
7. **A six-stage page journey with a rule-based bottleneck.**
   - Stages: Available → Reached → Understood → Relevant → Selected → Visited.
   - Show the first failing stage. There is no verdict until 3 stages are measured, and "Too early to judge" under 14 days.
   - Spotlit can do Available, Understood (crawler check without JS vs browser text) and Selected (our citations) right away.
8. **The "Who names you" 2×2 in a diagnosis.**
   - Run the same question with and without web search: named in both / search only / memory only / neither. The result tells the user whether the fix is a page, a citation source or long-term PR.
   - Add "Answer vs source": if the cited page lists you but the answer doesn't, the page isn't the problem.
   - Output at most 3 fixes, each with an owner and a first step.
9. **A permission ladder per work area.**
   - Rungs: Tells you → Suggest → Prepare drafts → Prepare for approval → Handle it.
   - Outreach and replies are capped at drafts forever.
   - Weekly change limit, default 5.
   - "Stop asking after N identical approvals", shown with a trust bar.
   - Ship v1 with only the first three rungs.
10. **Agency-ready pieces that are cheap to build.**
    - A client roster judged by each client's **own usual range** (7-day mean, ±max(2, normal daily move), 14 days of learning) and filed into "Needs you / Report due / Rising / Steady".
    - A cross-client queue grouped by **action type** ("Fix broken cited page · 6 brands").
    - **Pitches** that use no brand slot, with "They signed → add client pre-filled".
    - "Copy client update" with up to 5 earned results.
    - A report approval inbox with a prefilled headline.

Also worth noting:
- **30-day replay** before an automation goes live.
- **Accuracy rule:** a wrong fact counts only if it repeats in 2 of 3 asks.
- **Sitemap slug matching** to bind a published page you forgot to link.
- **A "Wrong if" line** on every audit finding.
- **Our edge vs Trakkr:** Pitches, Diagnose and Accuracy run on API answers. Spotlit runs real ChatGPT answers. Say so.

---

# Part E: Unknowns (not found in public sources)

- RadarKit:
  - how the Plan agent prioritises tasks
  - any scheduler or event triggers for agents
  - credits used per outreach or Reddit action
  - white-label custom domain for the portal
  - any per-task outcome measurement
  - the impact of Reddit's API changes on the Reddit agent
  - the content of the 2026 YouTube reviews
- Trakkr:
  - the formula behind "fit score" and "best first"
  - how Now / Up next / Later is assigned in Portfolio Actions
  - which language model the Agent uses
  - whether the homepage brand/agency toggle changes content
  - whether a live result is still shown before sign-up
  - the Managed launch date
  - founder posts on the action layer
  - the "Handle it" rollout status per brand
- Both: independent user complaints of any depth (review sites are nearly empty).

---

## Sources

All seen 30 Nov 2026 unless another date is given.

**RadarKit**
- [R1] https://radarkit.ai/
- [R2] https://radarkit.ai/pricing
- [R3] https://radarkit.ai/features/agents
- [R4] https://radarkit.ai/docs/llms.txt
- [R5] https://radarkit.ai/docs/mcp/tools.md
- [R6] https://radarkit.ai/docs/api-reference/content/create-article.md
- [R7] https://radarkit.ai/docs/changelog.md
- [R8] https://radarkit.ai/docs/api/credits-and-limits.md
- [R9] https://radarkit.ai/docs/mcp/recipes.md
- [R10] https://radarkit.ai/sitemap.xml (lastmod dates for features pages)
- [R11] https://radarkit.ai/features/local-radar
- [R12] https://radarkit.ai/features/shopping-radar
- [R13] https://radarkit.ai/blog/profound-vs-writesonic-vs-radarkit-for-geo-workflows-2/ (updated 27 Nov 2026)
- [R14] https://radarkit.ai/blog/profound-vs-athenahq-vs-radarkit-for-agencies/ (updated 26 Nov 2026)
- [R15] https://radarkit.ai/blog/airops-vs-radarkit-content-workflows-and-ai-visibility/
- [R16] Press release, 29 Jun 2026: https://www.financialcontent.com/article/abnewswire-2026-6-29-radarkitai-launches-ai-search-marketing-agents-as-a-hall-ai-alternative
- [R17] Press release, 29 Nov 2026: https://www.marketminute.com/article/newsfile-2026-11-29-radarkit-listed-as-one-of-the-best-ai-search-tracking-tools-by-forbes-india-co-founder-sanjay-singh-featured-in-the-changemakers
- [R18] RadarKit Complete Walkthrough 2026 (vendor video): https://www.youtube.com/watch?v=QkU0UMC1iZc, as summarised in `marketing/competitors/2026-09-29-radarkit-deep-dive.md`
- [R19] Founder screenshots, 15 Oct 2026: `marketing/competitors/screenshots/radarkit/content/`
- [R20] https://www.trustpilot.com/review/radarkit.ai
- [R21] https://www.producthunt.com/products/radarkit-ai/launches
- [R22] https://aitoolseekers.com/tools/radarkit (pricing as of 2026-10)
- [R23] https://agentvisibilitytools.com/tool/radarkit/ (checked 4 Aug 2026)
- X pinned post (search snippet only): https://x.com/radarkitai

**Trakkr**
- [T1] https://trakkr.ai/
- [T2] https://trakkr.ai/pricing (and https://trakkr.ai/pricing?for=agencies)
- [T3] https://trakkr.ai/changelog
- [T4] https://trakkr.ai/learn/docs
- [T5] https://trakkr.ai/learn/docs/features/actions
- [T6] https://trakkr.ai/learn/docs/features/results
- [T7] https://trakkr.ai/learn/docs/features/pages
- [T8] https://trakkr.ai/learn/docs/features/agent
- [T9] https://trakkr.ai/learn/docs/features/agent/permissions
- [T10] https://trakkr.ai/learn/docs/features/automations
- [T11] https://trakkr.ai/learn/docs/features/content
- [T12] https://trakkr.ai/learn/docs/features/ai-pages
- [T13] https://trakkr.ai/learn/docs/features/optimize
- [T14] https://trakkr.ai/learn/docs/features/reddit
- [T15] https://trakkr.ai/learn/docs/features/diagnose
- [T16] https://trakkr.ai/learn/docs/features/accuracy
- [T17] https://trakkr.ai/learn/docs/features/sites
- [T18] https://trakkr.ai/learn/docs/features/integrations
- [T19] https://trakkr.ai/learn/docs/features/traffic/crawlers
- [T20] https://trakkr.ai/learn/docs/features/agency
- [T21] https://trakkr.ai/learn/docs/features/agency/pitches
- [T22] https://trakkr.ai/learn/docs/features/agency/actions
- [T23] https://trakkr.ai/learn/docs/features/agency/portfolio-results
- [T24] https://trakkr.ai/learn/docs/features/agency/compare
- [T25] https://trakkr.ai/learn/docs/features/agency/pdf-export
- [T26] https://trakkr.ai/learn/docs/account/white-label/overview
- [T27] https://trakkr.ai/learn/docs/account/billing
- [T28] https://trakkr.ai/learn/docs/faq
- [T29] https://trakkr.ai/learn/docs/quick-start
- [T30] https://trakkr.ai/learn/docs/concepts
- [T31] https://trakkr.ai/learn/api/mcp
- [T32] https://trakkr.ai/trakkr-for/agencies
- [T33] https://trakkr.ai/trakkr-for/startups
- [T34] https://trakkr.ai/managed
- [T35] https://trakkr.ai/features/fixes
- [T36] https://trakkr.ai/features/agent
- [T37] https://trakkr.ai/customers/futuro
- [T38] https://trakkr.ai/ai-recommends
- [T39] https://trakkr.ai/llms.txt
- [T40] https://resources.rework.com/tools/aeo-ai-visibility/best-trakkr-alternatives (2 Oct 2026; third party)
- [T41] https://llmpulse.ai/blog/best-trakkr-alternatives/ (updated 20 Nov 2026; competitor-written)
- [T42] https://www.g2.com/products/trakkr/reviews and https://alternativeto.net/software/trakkr/about (via search results)
- [T43] Our teardown: `marketing/competitors/2026-10-01-website-teardown/trakkr.md`

**Context (Reddit feed shutdown)**
- [R30] https://techcrunch.com/2026/09/30/reddit-is-killing-rss-feeds-ending-public-api-access-because-of-ai-bots/
- [R31] https://www.techrepublic.com/article/news-reddit-rss-public-api-shutdown/
- [R32] https://decrypt.co/379892/reddit-killing-rss-feeds-public-api-access-ai-scrapers
