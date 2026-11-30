# Top 5 competitors: product shape, UI, agents, agency mode

_Researched 27 Sep 2026 from public pages, docs, API/MCP references, changelogs, pricing and third-party reviews. No logged-in access this round. YouTube demos could not be read (no transcript access); this note records that limitation._
_Builds on the August teardowns (`otterly-vs-trakkr-teardown.md`, `engine-teardown.md`). This round covers product shape, UI and actions only. Engine accuracy comes later._

---

## 1. The big finding: everyone has converged on the same shape

The five products share one information architecture. Copying it is low-risk because the market already validated it:

```
Project (brand)
 └─ Topics  ──  groups of prompts
     └─ Prompts  ──  auto-suggested from the site, run daily/72h on N engines × countries
         └─ Responses  ──  full answer, mentions, position, sentiment, sources, query fan-out
Metrics:   Visibility · Average position · Sentiment · Share of voice
Sources:   cited domains/URLs, typed (editorial / UGC / reference / owned / competitor)
Competitors: rank table / share of voice
ACT layer: actions → agents → content/outreach  ← where 2026 competition moved
Traffic:   AI bot crawls + human AI referrals (logs, GA4, Search Console)
Agency:    portfolio · client portal/white-label · branded reports · prospect pitch audit
```

**2026 shift:** every competitor has moved from monitoring to acting. Monitoring alone is now table stakes.

---

## 2. Per competitor

### RadarKit.ai (founder's top pick)

- **Engines:** ChatGPT, AI Overview, AI Mode, Gemini, Copilot, Perplexity. **Collected through real browser UIs rather than APIs, from 50+ countries on residential IPs.**
- **Modules:** AI Visibility, Local Radar, Shopping Radar, Ads Radar, Citations Analysis, Traffic Monitoring, Chrome "AI SEO Extension", Free tools.
- **Overview UI** (shown on the homepage):
  - A bar with brand switcher, date range ("vs previous 7 days"), refresh, country flag and Project settings
  - AI-model filter chips ("All selected")
  - Tiles for **Visibility Score** (70, +12) and **Brand Reputation** (63, +10), each with a sparkline
  - **Average Position** (1.8) with a daily chart
  - **Average Position Rank** table (you vs competitor domains)
  - **Sentiment Breakdown** (positive/mixed/negative counts)
  - **Top Sentiment Insights**: phrases with counts, e.g. "budget-conscious teams ×4"
- **Data model** (from API/MCP): account → projects → topics → prompts → responses; plus visibility, sources, top source domains, share of voice, rankings, query fan-out, web search, sentiment, exports (CSV/NDJSON) and content articles.
- **Agents**, trained on the user's own RadarKit data:
  - **Plan:** reads RadarKit data and Google Search Console, then writes a strategy sheet of **4 prioritised tasks routed to the other agents**. Drafts for approval.
  - **Content:** takes an article URL, anchors it to tracked prompts, inserts entities and fan-out variations, verifies facts, and returns it to WordPress.
  - **Outreach:** finds domains citing competitors, finds contacts, drafts emails and **sends through Gmail**. This is the only autonomous one.
  - **Reddit:** finds Reddit threads that AI cites, maps competitor mentions and shows entry points. Drafts only.
  - **Chat:** Q&A over the user's data.
- **Agency:** branded PDF reports, Client Portal, multi-project.
- **Integrations:** API, MCP (24 tools), Search Console, Gmail, WordPress.
- **Pricing:** Lite $29 (2 projects, 15 prompts); Growth $79 (5 projects, 50 prompts); Pro $139 (10 projects, 100 prompts). Agent credits and branded reports are metered per plan. **7-day trial, no payment upfront.**
- **Caution:** the API/docs "v1.0" launched Sep 2026. Trustpilot shows 11 reviews, all 5-star and mostly from India, which is weak evidence. Much of its "review" content is self-published.

### Profound (enterprise leader)

- **Two halves:**
  - **Monitor:** Answer Engine Insights, Prompt Volumes (real conversation demand), Shopping, Agent Analytics
  - **AI Marketer:** Agents, Context Manager, Docs, Sheets, Chat
- **Organisation:** Topics, Tags and Prompts. Metrics: Visibility, Citations, Sentiment, **FactCheck**, Share of Voice, Average Position.
- **Agents:**
  - A drag-and-drop **node builder** with scrape, LLM, Insights-lookup and API nodes
  - Templates: Content Refresh, AEO FAQ, Competitive Research, Net-New Content
  - **Approval step before every publish**, then publish to the CMS
  - Claimed "closed-loop" learning from which content gets cited
- **Recent shipping (Aug–Sep 2026):**
  - **Citation decay** (first cite, peak, half-life, then queue a refresh)
  - Pages auto-discovery (sitemap, citation status, bot activity)
  - GSC merged with citations, and a GA4 node
  - Dynamic bot rendering, per-user credit budgets, Slack/M365/GitHub
- **Pricing:** enterprise/custom. **Free trial: 50 prompts/day for 7 days on 3 engines** (whether a card is needed is unclear). A self-serve "Agency Growth plan" is mentioned: 400 credits/month per client workspace.
- **Weakness:** one self-interested review (from a competitor, tryanalyze.ai) says there is no multi-account, one workspace per account. Treat as unverified.

### Peec AI

- **Collection:** UI scraping across many engines (now including Claude, DeepSeek, Qwen, Naver, Mistral, Meta Muse). Prompts are **auto-generated from the website**.
- **Metrics:** Visibility, Position, Sentiment (0–100), share of voice.
- **Actions** (best action-UI pattern to copy):
  - **Owned** actions (articles, listicles, comparison pages)
  - **Earned** actions: **Editorial / UGC / Reference**
  - Each action is scored **Low/Med/High** as citation usage × brand gap
  - Each action shows common phrases, top domains, competitors present and recommendations
  - Filters: Model / Topic / Country / Tag
  - Buttons: **Save to to-do / Mark done / Dismiss**. Saved items go to an **Impact** tab.
  - Deliberately **does not write content**
- **Also:** Agent Analytics (robots check against 40+ bots, server-log Crawl Insights), Shopping, Looker Studio, MCP.
- **Pricing:**
  - Brand plans: €85 (50 prompts) / €205 (150) / €425 (350), with unlimited seats
  - **Agency plans are credit-based:** €205 for 10k credits / €425 for 25k / €675 for 65k
  - **7-day trial, no card**
- **Weakness (reviews):** "tells you what is happening but does little to fix it". There is no audit, no content and no ROI attribution.

### Otterly.AI (refresh since August)

- **Shipped since:**
  - Citations redesign (Top Winners & Losers, star URLs, over-time chart)
  - **Agent Analytics** (bot visits via log upload, webhook, Cloudflare or WordPress)
  - Recommendation export
  - Domain Sources view
  - Prompt API/MCP
- **Pricing:** Lite $29 (15 prompts) / Standard $189 (100) / Premium $489 (400). Extra engines are paid add-ons.
- **Agency Partner program:** unlimited client workspaces, white-label reports, **prospect pitch workspace**.
- **Weakness (reviews):** sentiment classifier is oversensitive.

### Trakkr (refresh since August)

- **Modules:** Citations, Perception, Competitors, Automations, Agent. Nav labels are phrased as questions (see August teardown).
- **Engines:** 8, including Grok, Meta AI and DeepSeek.
- **Agency mode** (strongest in market):
  - Full white-label: custom domain + SSL, logo, colours, favicon, email sender, login headline
  - Clients grouped with access scoped per brand
  - **Portfolio screen** showing all brands, trends and health
  - **"Prospect audit in 60 seconds"** as a branded link or PDF
  - Exports as PDF, slide decks, share links and CSV
- **Pricing:** Growth $100 (1 brand, 50 prompts); Scale $500, or $417 on annual (10 brands); +$50 per extra brand; client seats free. **14-day trial.**

---

## 3. Agency mode explained (founder's confusion)

In practice, "agency mode" is the same product with **four extra layers**:

1. **Portfolio:** all client brands on one screen (score, trend, health)
2. **Client access:** invite the client to see only their brand, optionally under the agency's logo/domain (white-label)
3. **Branded reports:** a PDF, deck or share link with the agency logo, sent on a schedule
4. **Prospect pitch audit:** a quick audit of a brand that is **not a client yet**, used to win the deal

**Pricing pattern:** agencies pay per brand or per credit, not per seat.

ReachRadar already has pieces of layers 1, 2 and 3:
- `clients` table
- `ClientPortfolio.tsx`
- `whitelabel.ts`
- public share links

---

## 4. ReachRadar vs the standard shape

| Layer | Standard (competitors) | ReachRadar today |
|---|---|---|
| Topics → Prompts → Responses | Everyone | Prompts auto-generated and frozen; no topics; no prompt management UI |
| Daily multi-engine, multi-country runs | Everyone | ❌ Tavily + Gemini simulation, on demand / weekly |
| Visibility / Position / Sentiment / SoV | Everyone | Visibility, rank ✅; sentiment locked; SoV not shown as its own view |
| Sources typed by domain category | Otterly, Peec | Partly (`domain-classify.ts` exists) |
| Winners/Losers, New/Lost | Otterly | ✅ Deltas exist |
| Site audit (reach/read) | Otterly (GEO audit), Peec (crawlability) | ✅ Stronger than most (A1–A8, C1–C8, 16 bots) |
| Actions with priority + to-do/done | Peec, Otterly, Trakkr | ✅ Lifecycle exists; ❌ no Owned/Editorial/UGC/Reference grouping or L/M/H score |
| Fix artefact attached | Rare (Trakkr agent drafts) | ✅ JSON-LD / robots / llms.txt / outreach pitch |
| **Before/after proof per fix** | Profound claims "closed-loop" at enterprise level only | ✅ Outcome ledger. This is our edge under $500. |
| Agents | RadarKit (5), Profound (builder), Trakkr | ❌ |
| Traffic (bots + AI referrals, GSC/GA4) | All five in some form | ❌ |
| Agency portfolio / portal / reports / pitch audit | Trakkr, Otterly, RadarKit | Partial |

---

## 5. 80/20 conclusions (for the UI/architecture phase)

1. **Copy the converged IA; don't invent one.** Proposed ReachRadar nav:
   - Overview (RadarKit-style tiles and trend)
   - Prompts (topics → prompts → responses)
   - Sources
   - Competitors (category leaderboard, Trakkr-style)
   - Site health (our audit)
   - **Actions** (Peec pattern plus our artefact)
   - **Results** (our before/after ledger)
   - Later: Agents and Traffic
2. **The Actions page is the highest-leverage copy.** Take Peec's structure (Owned/Editorial/UGC/Reference, Low/Med/High, to-do/done/dismiss, Impact tab). Add what Peec refuses to do: **the ready-to-use artefact**, then **the measured before/after**.
3. **First agent is a Plan agent.** It reads our existing scan, audit and sources, then outputs 3–4 prioritised tasks. It is the cheapest, uses only data we already have, and is RadarKit's entry point. Content, outreach and Reddit agents come later.
4. **Agency:** finish the portfolio, then add a **prospect pitch audit**, which is almost free since an anonymous scan already does it, then a branded PDF. Skip custom domains for now.
5. **The honest gap is the engine, not the UI.** RadarKit and Peec collect from real engine UIs across countries; ours is a web-search + Gemini simulation. The UI can be copied in weeks, but data credibility is where they beat us. This belongs to the engine phase and must not be hidden in marketing ([MARKETING_CONTEXT](../../docs/context/MARKETING_CONTEXT.md) claim boundary).

## 6. Next step: see the real dashboards (zero budget)

These trials need no card, and the founder signs up and logs in personally in Chrome:
- **RadarKit** (7 days, no payment upfront)
- **Peec** (7 days, no card)
- **Profound** (7-day free trial; card status unclear)
- **Trakkr** (14 days)

Do **one at a time** so the trials don't expire unused, **RadarKit first**. Claude then maps every page, screenshot and flow.

## Sources

- RadarKit: https://radarkit.ai/ · https://radarkit.ai/features/agents · https://radarkit.ai/pricing · https://radarkit.ai/docs/llms.txt · https://radarkit.ai/docs/mcp/tools.md · https://radarkit.ai/docs/changelog.md · https://www.trustpilot.com/review/radarkit.ai
- Profound: https://www.tryprofound.com/ · https://www.tryprofound.com/pricing · https://www.tryprofound.com/features/agents · https://tryprofound.featurebase.app/changelog · https://help.tryprofound.com/articles/3443229936-answer-engine-insights-overview · https://www.tryanalyze.ai/blog/profound-ai-review (competitor-written)
- Peec: https://docs.peec.ai/ · https://peec.ai/blog/introducing-actions · https://geotoolbox.ai/blog/what-is-peec-ai · https://www.globenewswire.com/news-release/2026/09/23/3367739/0/en/peec-ai-adds-coverage-for-meta-s-muse-extending-visibility-monitoring-to-personal-ai-agents.html
- Otterly: https://help.otterly.ai/changelog · https://visible.seranking.com/blog/otterly-ai-review/
- Trakkr: https://trakkr.ai/ · https://trakkr.ai/trakkr-for/agencies

---

## 7. Logged-in check: Otterly (trial) and Trakkr (free), 27 Sep 2026

The founder logged into both in the built-in browser; Claude read the pages directly.

### Otterly: brand report

- **Sidebar**
  - BRAND REPORT: Overview · Prompts · Citations · Recommendations · Agent analytics
  - GENERAL: AI prompt research · Search prompts · GEO audit tools · Data sources · Resources
  - ADMIN: Workspaces · Team · API keys · Billing
- **Every page shares the same filter bar:** date (Last 14 days) · Tags · Engines · Country, plus Export.
- **Overview** is one long page in this order:
  1. "Report based on 15 prompts"
  2. Brand coverage over time (Me + top 5 competitors)
  3. Brand mentions and average position (me vs competitors)
  4. Brand ranking table (Sentiment · Mentions · Coverage · Share of voice)
  5. Top prompts by mentions
  6. **Brand Visibility Index** quadrant (Leaders / Niche / Low performance / Low conversion)
  7. **Citation changes** tabs: Top / New / Increased / Stable / Decreased / Lost
  8. Domain coverage over time
  9. **Domain sources** (category %, e.g. Brand 88%, News 3%, Forum 3%, and a domain table)
- **Prompts** is one table: Prompt · Coverage · Sentiment · Intent volume · Mentions · Domain citations · Total citations · Competitors · Tags. **Clicking a row opens a right-side drawer** with Overview / **Responses** (each engine's answer with brand-mentioned and domain-cited flags) / Citations.
- **Citations:** Top Winners / Top Losers, then all cited URLs (URL · Cited · Brand mentioned · Domain · Category · Competitors).
- **Recommendations:** tabs Suggested / To-Do / Archive, sorted "Impact: High to Low". On a new brand it shows **"analysis in progress… usually takes up to 3 days"**, so there are no recommendations on day 1.
- The 15 auto-generated prompts were on-topic (Shopify agency questions).

### Trakkr: free account

- **Sidebar**
  - Ask (Cmd+K) · Dashboard · Actions
  - Prompts: Prompts / Research / Diagnose
  - Visibility: Citations / Competitors / Perception / Accuracy
  - Traffic: Visitors / Crawlers
  - Growth: Content / Site Optimization / AI Pages / Reddit / Workflows
  - Bottom: Agency · Connect your AI · Integrations · Settings · Learn
  - Menu items carry question-style tooltips
- **Dashboard**
  - 6 tiles: Visibility · Mentions · Rank (#21 of 70) · Citations · AI traffic · Conversations. Every tile is a link to its page, with a help (?) icon.
  - Visibility-over-time chart (7D/14D) and a **Rankings list of 70 auto-found brands** (click to add to chart)
  - Per-model visibility cards (ChatGPT, Claude, Gemini, Grok, DeepSeek, Meta)
  - Top prompts and Site health
- **Prompts:** each row shows Visibility, Change and **"AI /mo" volume band (200–1K)**. Header shows "23 blind spots". Also "Suggest tags" and "Explore prompt ideas".
- **Locked pages still show the full layout empty**, with "Included with the Growth plan" (Actions, Diagnose, Citations, Perception). This is their upgrade pattern.
- **Agency page:** Portfolio · Clients (what needs attention first) · **one Actions queue across all clients** · scheduled Reports · branded **Pitches**.
- **Big failure observed:** for North JS (a web agency), Trakkr auto-generated prompts about LED lights, bidets and thermal paper, and ranked it against lighting brands. **Wrong category detection poisons every page.** Otterly got it right.

### Lessons for ReachRadar

1. **Category detection is the foundation.** Show the detected category and prompts to the user **for confirmation** before running. (We currently derive silently.)
2. Use **one filter bar on every page** (date · engine · country · tag).
3. A **table → side drawer** with the real answers is the best drill-down pattern.
4. Every dashboard tile should be a link with a help "?" icon.
5. Show real data on day 1. Otterly's "wait 3 days" for recommendations is a weakness we can beat, because our scan already produces fixes immediately.
