# Peec AI deep dive: product shape, UI, actions

_Written 29 Sep 2026 from the founder's 13 screenshots of the logged-in Peec app (project "Zoho", trial) and the auto-caption transcript of "PEEC AI Review & Alternatives" (https://www.youtube.com/watch?v=nCn5ZvpVcGg, 35 min)._

_⚠ **Source bias:** that video is made by the RadarKit team. Minutes 0–17 walk through Peec honestly; minutes 17–35 pitch RadarKit as "the better alternative". Treat its verdicts on Peec (for example "only suggestions, too expensive") as a competitor's opinion. Screen facts are reliable._

---

## 0. One line

**Peec = the most complete *analytics* layout in the category, with an actions layer that stops at suggestions.** Dense, precise, Linear-like UI, and a very strong **onboarding checklist**.

**Pricing (from the video, 1:00):**
- Brand Starter: **$95/mo** ($80 billed annually)
- 50 prompts, **3 of 6 models**, unlimited users, **daily** runs, **1 project**
- Separate agency plans

---

## 1. Information architecture (sidebar, exactly)

```
[Brand switcher: Zoho ▾]
General        Overview · Prompts · Fanouts
Sources        Domains · URLs · Gap analysis
Brand          Insights
Shopping Beta  Overview •
Actions Beta   Earned · Off-page  ·  Owned · On-page  ·  Impact
Agent analytics  Crawl insights · Crawlability
Project settings Profile · Brands (10+) · Tags
Company        Settings · Projects · API keys · Members
(bottom card)  Start here · 0/4 — "Get your first win in 5 minutes"
               ○ See where you stand ›  ○ See a real AI response ›
               ○ See where AI gets its answers ›  ○ Find your win ›
               [Book kickstart]
(footer)       Refer & Earn
```

**Top bar:**
- page title with a sidebar toggle
- breadcrumbs on deep pages ("Sources › URLs › Item")
- right side: "**Trial ends today**" (red) and **Help**

**Filter row on every page** (icon chips with ▾): **Brand** · **Last 7 days** · **All Tags** · **All Models** · **All Topics**. The URL carries the brand, resolution and token.

**Promo banner (dismissible):**
- "New · Connect Peec to Claude, Cursor, and any MCP tool"
- chips: Check brand visibility · Benchmark competitors · Analyze sources · Spot trends
- copyable `api.peec.ai/mcp`

## 2. Overview (screenshots 1–3; video 1:30–3:30)

**Overview section** ("How often each brand appears in AI generated discussions"):
- **Visibility card:**
  - **multi-line chart**, one line per brand (7 brands), 0–50%
  - **D / W / M** granularity toggle and a "…" menu
  - footer "Showing data for 7 days" with a **line/bar toggle**
- **Top 7 Brands card:**
  - columns: # · Brand (logo) · **Visibility** · **SOV** · **Sentiment** (green dot + 0–100 score) · **Position** (#2.6)
  - **every column has its own delta** (e.g. 52% +2.8%, 63 −1, #2.6 +0.1)
  - header icons: settings, export, expand

**Top Domains** ("Top domains retrieved by AI models in their answers"):
- columns: Domain (favicon) · **Retrieved** (% of chats where it was retrieved, 20.4%) · **Citation rate** (2.3) · **Type** (coloured pill: Reference / Editorial / UGC)
- an "All domains ↗" link

**Domain types:**
- horizontal bar list: Corporate 53%, Reference 21%, Editorial 12%, UGC 6%, Other 3%, Competitor 2%, Institutional 2%, **You 1%**
- "Total retrievals: 6.7k"

**All Chats** ("All chats for your prompts"):
- filters: All Brands · All Features · All Sources
- columns: Chat (model icon, **bold prompt + 1-line answer snippet**) · **Mentions** (brand logos, +N) · **Sources** (favicons, +N) · Features · Position · Created

**Chat modal (the best answer view seen so far):**
- header chip: model ("Perplexity") + 🇺🇸 US, and "View prompt ↗"
- the prompt as a **user chat bubble** (right-aligned, avatar); the answer below as the assistant message
- **every brand is an inline chip with its logo**, highlighted yellow, and **a sentiment score dot next to it** (Zoho • 51, Pipedrive • 94); [cite] markers are kept
- **Previous / Next** buttons walk through chats without closing
- **right "Details" panel:**
  - **Brands** (logo + sentiment score, "–" when neutral)
  - **Query fanouts** (the searches behind this answer)
  - **Sources** (favicon, title, URL; "View all…")

## 3. Prompts (screenshot 4; video 3:30–4:30)

**Second column "Topics":**
- sort control
- "New topic +"
- "All topics 40"
- the topic list with a count per topic

**Main area:**
- tabs **Active · Suggested · Archived** (Suggested = prompt ideas to accept)
- search
- top right: **"40/50" progress ring** (quota) and a black **"+ Add Prompt"** button
- **topic summary strip** for the selected topic: Topic Visibility 76% · Topic Sentiment • 64 · Topic Position #3.2 · Topic Web Search 91%

**Prompts table:**
- columns: checkbox · Prompt · **Visibility** Δ · **Sentiment** Δ · **Position** Δ · **Mentions** (logos +N) · **Volume** (3-bar signal: relative search demand) · **Branding** (Non-branded / Branded) · **Intent** (Transactional / Informational) · **Tags** (+ Add tags) · **Location** (flag) · **SOV** Δ · **Web Search** % Δ
- footer "8 Prompts" · **"Archive all"**

**Prompt detail page:**
- breadcrumb "Prompts › {prompt}" and a Settings button
- H1 = the prompt
- **meta strip:** Date added · Topic · Volume · Location · **Status (Active)**
- then the **same modules as the Overview**, scoped to the prompt: Visibility chart + Top 7 Brands · Top Domains + Domain types ("All URLs ↗", "All domains ↗") · **Query fanouts** ("Additional queries AI engines run to gather context for this prompt"; the video adds **common terms** inside the fan-outs with counts) · chats

## 4. Fanouts page (screenshot 6; video 6:00–7:30)

- "Updated · 15 hours ago" (freshness)
- title "Query fanouts" with the subtitle "The background searches AI engines run behind your prompts"
- **KPI pair:** Distinct query fanouts **115** · Total occurrences **197**
- **"All queries"** ("Where AI gets its information about this brand"):
  - **Group by: Topics ▾**, search, "All types ▾", export
  - collapsible **topic groups with counts** ("Integrated Financial Management · 46")
  - rows: model icon · query · **Type** pill (**Search** orange / **Shopping** blue) · **Occurrences**
- The video also mentions brands mentioned inside the fan-outs and common phrases across them.

## 5. Sources (screenshots 7–11; video 7:00–9:00)

**Domains** (tabs Domains · Hosts):
- **"Source retrievals over time":** multi-line chart of the top 5 domains, with legend chips; D/W/M
- **"Domain movers":**
  - tabs **Top · New · Trending · Losing**
  - rows are **horizontal bars sized by retrievals**, with a favicon and the number
- **Domain types** bar list
- **Domains table** ("Detailed breakdown of domain visibility across AI responses"):
  - a **"Gap Analysis" toggle**
  - filters: All Brands, All Domain types
  - columns: Source · Domain type · Mentions · Retrievals · Retrieved % · Retrieval rate · Citation rate

**URLs:**
- the same layout: URL retrievals over time, **URL movers** (Top/New/Trending/Losing)
- **URL types:** Listicle 41%, Comparison 15%, Product Page 11%, Homepage 9%, Article 9%, Other 6%, Category Page 3%, Alternative 3%
- **URLs table** ("Every page AI used for this brand"):
  - columns: 🔖 bookmark · URL (favicon, title, path) · **URL type** pill · **Domain type** pill · **"Zoho mentioned" Yes/No** · Mentions (logos) · **Retrievals +Δ** · Retrieved % · **Citation rate Δ** · Updated ("12 hr ago")

**URL item page:**
- breadcrumb "Sources › URLs › Item"
- "Updated · 12 hr ago", title, URL, **"View page content"**
- **meta strip:** URL type · Domain type · **Retrievals 30 +14** · **Citation rate 2.2 +0.2** · **No. of prompts 13 +5** · **First seen 7 days ago** · **Last seen today**
- **"Retrievals"** line chart, **current vs previous period**
- **"Retrievals by model"** bars, current vs previous
- **"Prompts"** ("No. of times this URL was retrieved per prompt"): Prompt · Topic · Retrieved · Citation rate

**Gap analysis** (tabs Domains · Hosts · URLs):
- **"Domain gaps — Domains where competitors are mentioned but your brand is not."**
- filters: **"Min 1 Competitor ▾"**, All Brands, All Domain types
- columns: 🔖 · Source · Domain type · Retrieved Δ · Retrieval rate · Citation rate · **Gap score** (0–100, sorted)
- **"URL gaps":** URL · URL type · Domain type · Mentions (competitor logos) · Retrievals Δ · Citation rate · **Gap score**; "1.1k items", paginated

## 6. Brand Insights (screenshots 12–13; video 9:00–11:00)

- **Headline sentence:** "**You're #2 in AI Visibility – Microsoft leads**", with the subline "You appear in most AI answers, but not often enough to be the default choice." The analysis is written as a verdict.
- **KPI strip:** Visibility 47.8% +1.2% · Sentiment • 63 −1.0 · Position #3.3 −0.3 · SoV 29.3% −0.3% · **Strongest model ChatGPT** · **Weakest model Perplexity**
- **"Your brand insights":**
  - a metric switcher (visibility / sentiment / position / SoV icons)
  - your visibility line vs **your domain's citation line**
  - ⚠ **dual y-axis** (57% left, 6% right). This is an anti-pattern; don't copy it.
- **"Performance matrix":**
  - a **heatmap table** of Brands × AI models (ChatGPT, Copilot, Perplexity), a sequential blue ramp, "You" tag
  - "Switch axis", "AI models vs Brands ▾"
  - a bucket legend 0%, 1–10% … 91–100%
- **"Top rankings"** ("Leading brands by position"):
  - a grid of AI models × rank #1…#8
  - each cell is a brand name, **your cells are highlighted orange with "You"**
  - "By AI models ▾"
- The reviewer notes an **inconsistency**: Perplexity is "weakest model" yet ranks Zoho #1 in Top rankings. The two metrics disagree and nothing explains why.

## 7. Actions (Beta) (video 11:00–15:00)

- **Earned (off-page):** suggestions grouped by domain type, each with a **severity** (medium…) and **Done**. Examples:
  - Reference: "Get mentioned on Wikipedia's *productivity software* page (retrievals 2, citation rate 1)", "Publish your own Wikipedia article"
  - Editorial: "Get featured on TechRadar; it should be a **listicle**", "**Contact the author** (Ben) of '19 best cloud CRM…'", "Get into TechTarget comparisons"
  - UGC: "Take inspiration from this review", Reddit threads to answer
  - LinkedIn: reach out to the named author of a cited post
  - Also: which Wikipedia pages already link to you
- **Owned (on-page):** content to create on your own site (formats that get cited).
- **Impact:** a short list of the most impactful tasks ("Get mentioned on X: their listicles are regularly cited").
- **Limit:** everything is manual. No drafts, no outreach and no writer. This is the weakness RadarKit and ReachRadar can beat.

## 8. Agent analytics (video 15:00)

- **Crawl insights:** connect Cloudflare (API token) to see AI bot visits
- **Crawlability:** fetches robots.txt and checks for blocked AI bots

ReachRadar's audit already goes deeper here (16 bots, A1–A8 and C1–C8 checks).

## 9. What Peec does better than RadarKit

1. **The onboarding checklist** ("Start here 0/4 · first win in 5 minutes") with 4 concrete steps and a human "Book kickstart". Best activation pattern seen.
2. **Verdict headline** on Insights ("You're #2 – Microsoft leads").
3. **Prompt metadata:** volume, branded/non-branded, intent, tags, location, web-search %, and **Active/Suggested/Archived** with a quota ring.
4. **Chat modal as a chat:** brand chips with logos and **per-brand sentiment scores inline**, Prev/Next, a Details panel (brands, fan-outs, sources).
5. **Sources split into Domains / URLs / Gap analysis**, with **movers (Top/New/Trending/Losing)**, **URL types**, a **URL detail page** (first/last seen, per-prompt retrievals, by model) and a **Gap score**.
6. **Performance matrix heatmap** and a **Top rankings grid** (models × ranks).
7. **Deltas on every column** of every table.
8. **MCP / API** for AI tools.

## 10. Where Peec is weak (our openings)

1. **Stops at suggestions:** no drafts, outreach, writer or proof of impact.
2. Dense and "a little complex" (reviewer); many near-duplicate modules repeated per page.
3. The **dual-axis chart**, and "weakest model" contradicting "top rankings".
4. $95 for 3 models and 1 project.
