# Otterly.AI vs Trakkr.ai — Deep Teardown

_Researched 2026-08-18 via logged-in trial accounts (Chrome), public OpenAPI specs, and marketing surfaces._

---

## 0. TL;DR — the 80/20

| | **Otterly.AI** | **Trakkr.ai** |
|---|---|---|
| Core thesis | "AI Search ≠ LLM. Track the *retrieval* layer." | "Don't just track AI visibility — **change** it." |
| Wedge | Measurement accuracy + neutrality | Automation / auto-fix |
| Positioning | Content Intelligence Platform | AI Visibility Platform |
| Price floor | $29/mo | $100/mo (£79) |
| Trial | 7 days, no CC | 14 days |
| Engines | ChatGPT, AI Overviews, AI Mode, Gemini, Perplexity, Copilot, Claude (last 3 = paid add-ons) | 8 models, all tiers |
| Traction | 30–40k marketing pros, Gartner Cool Vendor 2025, G2 4.8/5 | Newer, thinner social proof |
| Marketing site | **Webflow** | Same Vite SPA as the app |
| App stack | **Next.js App Router + Clerk + PostHog** | **Vite/React SPA + Supabase + PostHog** |
| API | `data.otterly.ai/v1`, public OpenAPI spec | `api.trakkr.ai`, + MCP server w/ 76 tools |
| Gating style | Hard wall — trial ends, everything locks | Soft wall — you stay in, individual tiles say "Upgrade" |

---

## 1. Otterly.AI

### Main idea

Their founding insight is stated openly in their own FAQ, and it is the sharpest single idea either company has:

> **"LLM Monitoring ≠ AI Search Monitoring."**
> LLM monitoring tracks model *output*. But ChatGPT and AI Overviews also run **web search** — that's where links and citations come from. Pure LLM monitors therefore cannot see citations at all.

So Otterly monitors the **retrieval layer**, not the generation layer. That is their entire technical and marketing wedge.

Second idea, equally important: **neutrality**. Their FAQ pre-empts "why does my manual ChatGPT search differ from yours?" — answer: ChatGPT uses Memory RAG, chat history, and location to personalise. Otterly deliberately queries clean and unpersonalised. They sell *objectivity*.

### Pain point solved

Literally printed on their homepage as a before/after:

- **From:** "We have no idea how to improve our brand visibility on ChatGPT. Let alone know how to even optimize it."
- **To:** "2x increase in both our visibility in AI search engines and incoming traffic."

The real pain is not "I can't measure" — it's **"I have no idea what to DO."**

### Product surface (verified from logged-in app)

Left nav, exactly:

- **BRAND REPORT** → Overview · Prompts · Citations · Recommendations · Agent analytics
- **GENERAL** → AI Prompt Research · Search Prompts · GEO Audit Tools · Data sources · Resources
- **ADMIN** → Workspaces · Team Management · API Keys · Billing

### Tracking system (how it actually works)

1. User builds a **prompt library** — conversational questions, per country (`country: ^[a-z]{2}$`).
2. Otterly runs each prompt across every engine on a schedule.
3. Each run stores a full `AiResponse` record: `runId, runDate, engine, state, content, brandMentions[], citations[{title,link,rank}], ads[], shopping[], webSearchQuery[]`.
4. Aggregation produces the metric set below.

**They store the raw AI answer text and the raw web-search queries the engine fired.** That is the data spine.

### Metric vocabulary (steal this — it's their real IP)

- `brandCoverage` — % of tracked prompts where brand appears
- `shareOfVoice` — your mentions ÷ all brand mentions
- `averageRank` / `averagePosition` — position within the answer
- `domainCoverage` / `citationShare` / `domainCitations` — the *URL* side, tracked separately from the *brand* side
- `visibilityScore` — composite
- `likelihoodToBuy` — LLM-judged purchase intent
- `sentiment: {positive, neutral, negative, nss}` — NSS = Net Sentiment Score
- `intentVolume` — estimated prompt search volume

### Killer UI patterns (observed live)

1. **Brand Visibility Index** — a 2×2 scatter: Brand Coverage % (x) × Likelihood to Buy % (y). Quadrants labelled **Leaders / Niche / Low Conversion / Low Performance**. Has a **"Play time-lapse"** button that animates your dot moving day by day. The single most memorable screen in either product.
2. **Citation changes** — tabs: `Top | New | Increased | Stable | Decreased | Lost`. Plus **Top Winners / Top Losers** with % delta.
3. **Domain Citations leaderboard** — ranks the third-party domains AI cites in your category by `citationShare`.
4. **Domain category** classifier on every cited URL: `Social Media, Community/Forum, Brand, Encyclopedia, News/Media, Blogs/Personal Sites, Government/NGO, Education, Video, Competitor, Others, Unclassified`.

### Recommendations engine — the complete taxonomy

From their public OpenAPI spec. Grouped as `general | off_page | on_page`, with lifecycle `state: suggested→todo→archived→removed` and `status: notStarted→inProgress→complete`.

**Setup / hygiene (`general`)** — `competitors_count`, `prompts_count`, `prompt_diversity_branded_prompts`, `prompt_diversity_tofu`, `crawlability_check`, `brand_mention_check`

**Off-page (`off_page`)** — `content_partnership_opportunities`, `reddit_thread_opportunities`, `get_mentioned_on_existing_media_press_release`, `create_youtube_videos`, `collaborate_with_youtubers`, `drive_conversation_on_social_media_topics`, `improve_wikipedia_presence`, `media_press_release_say_thank_you`, `write_press_release`

**On-page (`on_page`)** — `create_content_on_page`, `improve_existing_content`

Each carries a `copy` object: `{title, headline, reasoning (Markdown), suggestions[] (Markdown)}` — LLM-written explanation, not a static string.

> **Note for ReachRadar:** 9 of 18 recommendation types are off-page / third-party citation sources. Otterly already does "Citation Source Targeting."

### GEO Audit Tools

- **Crawlability check** — fetches your URL *as each bot* (`ChatGPT-User`, `OAI-SearchBot`, `PerplexityCrawler`, `GoogleBot`), parses robots.txt, records per-agent `{status, ok, errorReason: blocked|rate_limited|unreachable}`.
- **Content check** — scored rubric: `structure` (headingHierarchy, semanticElements, lists, paragraphs, navigation), `content` (richElements, variety), `metadata` (title, description, structuredData, openGraph), `technical` (validHtml, mobileFriendly, robots, langDeclaration). Each with `score/maxScore`.
- **Dynamic content check** — renders static vs JS-rendered, diffs length, flags `isPotentiallyBlocked`. Catches "your React app is invisible to crawlers."
- **Query Fan-Out** — expands one query into many with `{query, type, userIntent, reasoning}` plus a `reasoningForCount` field.

### Go-to-market

- 5 free GEO tools as top-of-funnel: AI keyword research, AI Referral Traffic, Query Fan-Out, GEO Content Check, AI Crawler Simulation
- **Public "GEO Experiments" blog** — e.g. "Markdown vs HTML: which do AI crawlers prefer?", "Does Schema Markup really impact AI search?" — original research as the content engine
- Marketplace of 101+ marketing workflows, a **Claude Skill**, Public API, MCP server (11 read-only tools)
- Heavy award-badge stacking (Gartner, G2, OMR, Tekpon)
- Easter egg: Tetris in the footer

### Outcome

30,000–40,000 marketing pros. Gartner Cool Vendor for AI in Marketing 2025. G2 High Performer in AEO. Named case studies (Bacula: ChatGPT demos 1% → 10%; Instant Commerce: 2× visibility + traffic; Stella Rising built an agency practice on their data).

---

## 2. Trakkr.ai

### Main idea

> **"Don't just track your AI visibility, change it."**

Explicitly positioned *against* the measurement category. Their bet: measurement is commoditised; the money is in the fix loop. Backing stat: *72% of shoppers use AI as their first research stop.*

### Pain point solved

Not "I can't see" — **"I can see, and now I'm drowning."** Their pitch is prioritisation plus execution: "AI-generated action items ranked by **impact and effort**." Their Automations feature literally **applies fixes to live sites** with audit and rollback.

### Product surface (verified route map from logged-in app)

```
/dashboard  /actions  /agent          <- Ask (Cmd+K) is the FIRST nav item
Prompts    -> /prompts  /research  /diagnose
Visibility -> /citations  /competitors  /perception  /accuracy
Traffic    -> /traffic/analytics  /traffic/crawler
Growth     -> /create  /optimize  /ai-pages  /reddit  /workflows
Bottom     -> /agency  /integrate  /settings  /learn  /upgrade?feature=X
```

Nav labels are written as questions/benefits, not nouns:

- `/accuracy` → **"Is AI telling the truth about you?"**
- `/traffic/analytics` → "Humans arriving via AI recommendations"
- `/traffic/crawler` → "AI bots indexing your content"
- `/ai-pages` → **"Serve AI-optimized versions to crawlers"**

### Features not in Otterly

- **`/accuracy`** — hallucination detection. Is AI saying *false* things about you? A different problem from visibility.
- **`/ai-pages`** — serve crawler-specific optimised page variants. Aggressive, cloaking-adjacent, and a genuine moat if it works.
- **`/reddit`** — a whole Reddit module (MCP exposes `get_reddit`, `manage_reddit_subreddit`, plus scans and mentions).
- **`/traffic/crawler`** — 9 MCP tools on AI bot behaviour including `get_crawler_live`.
- **Perception across 20 dimensions × 5 models** (Trust, Quality, Innovation, Value…), with the exact quotes driving sentiment.
- **Automations** — 60+ triggers, conditional logic, drafts content, applies fixes, tracks resolution, audit and rollback, Slack and email.
- **Agent** — "investigates before answering": fetches competitor pages, reads your metrics, returns a consultant-style memo with every claim traced to a source.

### The Rankings panel — their best single idea

The dashboard shows a **category-wide leaderboard of 504 brands**, ranked by score with weekly deltas, and "You: #28 of 504."

Otterly shows you vs 5 chosen competitors. Trakkr shows you vs **the entire category**, auto-discovered. Every row has a one-click **"Compare vs X"** head-to-head link. This creates a competitive itch on every login — a genuine retention mechanic.

### Monetisation model — copy this

Trakkr does **not** lock you out. After trial you keep the dashboard; individual tiles render as `--` with an inline **"Upgrade"** link, and the upgrade URL carries the reason: `/upgrade?feature=optimize`, `/upgrade?feature=perception`.

Otterly does the opposite — trial expires and the whole app throws "No active subscription."

> Trakkr's approach keeps the tool in your daily habit and puts the paywall exactly at the moment of desire. Otterly's kills the habit. **This is the clearest strategic difference between them.**

### Distribution

- Free tools: AI Site Grader, llms.txt Generator, Visibility Leaderboard, AI Traffic Index
- Public leaderboard at `/data/rankings` — programmatic SEO plus a "why am I ranked there?" hook
- **MCP server (`api.trakkr.ai/mcp`) with 76 tools across 12 categories** — read-only by default, token-paste auth
- Review-bait pages targeting competitors, e.g. `/reviews/otterly-review/features`
- Segment pages: `/trakkr-for/startups|agencies|enterprise`

### Pricing

| Plan | Price | Limits |
|---|---|---|
| Growth | £79 / $100 mo | 1 brand daily, 50 prompts, 25 articles/mo, 3 seats, all 8 models |
| Scale | £395 mo | 10 brands, 50 prompts each, 100 articles, unlimited seats, REST API, white-label |
| Enterprise | from £790 mo | unlimited, SSO, CSM |

White-label portals +$49/brand/mo. 17% annual discount. 14-day trial.

### Outcome

Weaker proof than Otterly. Homepage stats (2,847 sessions, $12,847 revenue) are labelled example data. The logo wall (Nike, Spotify, Walmart, Dropbox, FT) is not corroborated by named case studies. **Trakkr has the better product story and the weaker evidence.**

---

## 3. Tech stack — verified from live bundles

### Otterly

- Marketing `otterly.ai` → **Webflow** (`cdn.prod.website-files.com`, jQuery 3.5.1, GSAP 3.12.5, ApexCharts, Popper)
- App `app.otterly.ai` → **Next.js App Router** (`/_next/static/chunks/`, `main-app-*.js`)
- Auth → **Clerk** (`clerk.otterly.ai/npm/@clerk/clerk-js@5`)
- Analytics → **PostHog self-proxied at `/ingest`** (session recording, exception autocapture, surveys, dead clicks, web vitals)
- Marketing ops → HubSpot (analytics, banner, chat), MS Clarity, LinkedIn Insight, Meta Pixel, Twitter, GTM
- UI kit → Ant Design (tag colours are literally AntD names: `gold, orange, magenta, green, blue`)
- API → `data.otterly.ai/v1`, Bearer auth, cursor + offset pagination, OpenAPI auto-generated docs

### Trakkr

- One **Vite/React SPA** for marketing *and* app (`trakkr.ai/assets/index-<hash>.js`) — no Next.js
- Data/auth → **Supabase** (`supabase-<hash>.js` in bundle)
- Analytics → **PostHog self-proxied at `e.trakkr.ai`**
- Support → **Intercom**
- API → `api.trakkr.ai` plus MCP endpoint
- Ads → Google Ads, Meta, LinkedIn

**Takeaway for ReachRadar:** your Next.js + Supabase stack sits exactly between them. Neither competitor has a stack advantage over you. Otterly's *marketing site is Webflow* — a no-code site is enough to sell a $29–$29k product. Don't over-engineer marketing pages.

---

## 4. What this means for ReachRadar

### Hard truth first

The recorded wedge in `[[reachradar-competitive-wedge]]` — **Citation Source Targeting** ("everyone scores your own site, nobody targets the 97% of citations from third-party sources") — **is not an open gap.**

Evidence from the live Otterly report:

- Domain Citations panel ranks third-party domains by `citationShare` (shopify.com 14%, reddit.com 1.6%, youtube.com 1.6%…)
- Every cited URL is auto-classified into `Community/Forum`, `News/Media`, `Video`, `Encyclopedia`…
- 9 of 18 recommendation types are off-page: Reddit threads, YouTube collabs, Wikipedia, press, content partnerships
- Trakkr has a dedicated `/reddit` module and Reddit MCP tools

Both already do it. The wedge as written needs to change.

### What IS still open

1. **Nondeterminism honesty.** Neither shows confidence intervals. Otterly's data model has no `runCount` or variance field — one run per prompt per engine per day. Their FAQ *apologises* for results differing from manual searches. Nobody sells "we ran it 5× and here's the range." Still open, still defensible, and it attacks their weakest public point directly.
2. **Price floor.** $29 (Otterly) and $100 (Trakkr). Nothing credible below $29. Otterly's own base tier is 10 keywords.
3. **Geography.** The live report was filtered to **Pakistan** and showed 15 prompts / 1 filtered / 413 citations. Both tools are built for US/EU. A localised product for PK/MENA/SEA markets is unserved.
4. **Outcome proof.** Trakkr's numbers are labelled examples. Otterly has only four case studies. Neither ships a **recorded before/after ledger** per customer. The "Adversarial Outcome" principle still has room.

### Steal these outright (all legal — patterns, not code)

| Pattern | Source | Why |
|---|---|---|
| 2×2 quadrant + **time-lapse playback** | Otterly | Most memorable screen in the category |
| Citation delta tabs: New/Increased/Stable/Decreased/**Lost** | Otterly | "Lost" is a churn-killing alert |
| Domain-category classifier on every cited URL | Otterly | Turns a URL list into a strategy |
| Recommendation lifecycle `suggested→todo→archived` + `notStarted→inProgress→complete` | Otterly | Makes a tool feel like a workflow |
| Category-wide leaderboard ("#28 of 504") + Compare-vs on every row | Trakkr | Retention engine |
| Benefit-phrased nav ("Is AI telling the truth about you?") | Trakkr | Free clarity |
| **Soft paywall** — stay logged in, tiles say Upgrade, `?feature=` on the URL | Trakkr | Habit plus attribution |
| Store the **raw AI answer text + the engine's web-search queries** | Otterly | The real data spine |
| Crawlability check **as each named bot** + static-vs-JS diff | Otterly | Cheap to build, high perceived value |
| Original experiments as content ("Markdown vs HTML for AI crawlers") | Otterly | Cheapest credible distribution |

### Don't build (yet)

- Auto-applying fixes to live sites (Trakkr Automations) — huge liability, huge scope
- `/ai-pages` crawler-specific serving — cloaking risk
- 20-dimension perception across 5 models — expensive, low proven demand
- 8-engine coverage — the Tavily quota math in `[[reachradar-api-stack]]` does not support it. Otterly gates Claude/Gemini/AI Mode as **paid add-ons** — ReachRadar can gate too.

### Recommended repositioning

Both competitors answer *"where do I stand?"* and *"what should I do?"*
Neither answers **"how sure are you?"** and **"did it actually work?"**

> **"Every other AI visibility tool runs your prompt once and shows you a number.
> We run it five times and show you the range — then we show you what changed after you acted."**

That is the one claim Otterly's own FAQ and Trakkr's own example-data homepage cannot make.
