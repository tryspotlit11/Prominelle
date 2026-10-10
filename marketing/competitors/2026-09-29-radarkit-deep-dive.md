# RadarKit deep dive: product shape, metrics, UI, agents

_Written 29 Sep 2026. It combines:_
- _the founder's 15 screenshots (Overview, ranking modals, Prompts, Prompt detail, Responses, response modal, Citation Data + filters)_
- _the full auto-caption transcript of "RadarKit Complete Walkthrough 2026" (co-founder demo, 61 min), https://www.youtube.com/watch?v=QkU0UMC1iZc. Timestamps below point into that video._

_The notes are paraphrased; the transcript is not stored verbatim. The demo project is **Zoice** (AI avatar tool), tracked from US and Germany IPs._

_The founder's position: RadarKit is the **main reference** for ReachRadar's product. Copy what works, then do it better with 80/20._

---

## 0. The core idea in one line

**Track → Analyze → Act.**
- **Track:** real engine UIs, per country.
- **Analyze:** every metric shows your number, your rank among all brands, and the top 5.
- **Act:** every table leads to an action (write content, outreach, Reddit), and agents do the action.

---

## 1. Information architecture (sidebar, exactly)

```
[Brand switcher: logo + name ▾]   [collapse sidebar]
[ Dashboard | Agent ]              ← segmented toggle: two modes of the app
Workspaces
INSIGHTS ▾   Overview · Prompts · Citation Data · Sentiment · Query Fanouts · Competitors · Comparison
CONTENT ▾    Create Content · Optimize Content
ANALYTICS ▾  GA4 Analytics
(bottom)     Pro Limits · Earn (affiliate)
```

**Top bar on every Insights page:**
- `‹` back arrow
- **date range** ("Last 7 days" ▾) with a **"vs previous 7 days"** label: every delta compares with the previous period of equal length
- **refresh**
- **country flag** (location of the tracking IP)
- right side: **Export** and **Project settings**

**Global strip under the top bar:**
- **AI Models** filter: 6 model logos (ChatGPT, Copilot, Perplexity, Gemini, Google AI Mode, AI Overview) with an "All Selected" badge; click one to scope every number to that model
- **Visibility Score** (5.9, −0.8 pill) with a mini sparkline and "View"
- **Brand Reputation** (7, −3) with a sparkline and "View"

---

## 2. Onboarding (0:00–2:30)

1. **Add project:**
   - name, URL, **location** (country)
   - one project per country, e.g. "Zoice Germany"
   - engines are "monitoring via browser" for all models
2. RadarKit **visits the site** and proposes **10 prompts**.
3. The user **clusters prompts into topics** (folders), because a brand serves different segments.
4. The user can rename the topic, remove prompts or **add their own**.
5. Click "Create project". Prompting runs **inside the real LLM UIs**; the **first data takes 15–30 min**.

Takeaway: auto-suggest prompts, but **the user confirms and edits them before tracking starts**. This fixes the Trakkr failure (wrong category).

---

## 3. Metric definitions (from the transcript, 2:41–7:14)

| Metric | Definition | Example |
|---|---|---|
| **Average Position** | Your mean place **only in answers that mention you**, across models and days | 2.6 |
| **Average Position Rank** | Your rank among **all brands/domains**, ordered by mentions and their average position | Zoice #16: 37 mentions of 3,022 total; HeyGen 435 mentions at avg 1.6 |
| **Share of Voice** | Your mentions ÷ **all brand mentions** across responses | Zoice 1.2%, HeyGen 14.4% |
| **Share of Voice Rank** | Your rank by share of voice among all brands | #19 |
| **Visibility Score** | % of responses (prompts × models × days) that mention you | Zoice 5.9%, HeyGen 70.3% |
| **Visibility Rank** | Your rank by visibility | #17 |
| **Brand Reputation** | Sentiment score of how AI describes you | 7 |

**Key pattern: "your number + where you rank among everyone".** A small brand sees an average position of 2.6 but also sees that it is #16 by volume. That gap is the insight.

The leaderboards are **domains** (with favicons), not brand names. Non-competitors like youtube.com appear too, because they get mentioned and cited.

---

## 4. Overview page (screenshots 1, 4)

Each metric is **one wide card split in two halves**.

**Left half:**
- metric name + (?)
- **big number** + delta (↘ 0.3, red or green)
- one-line definition ("Position of zoice.com when it appears in AI answers.")
- **smooth area chart** over the date range (orange line, soft gradient fill, dates on the x-axis)

**Right half:**
- "…Rank" label + model logos + (?)
- **huge "#16"**
- table **Domain | value** for the top 5, with favicon, value and a **per-row delta**
- **"View all →"** link

**Cards, in order:**
1. Average Position
2. Share of Voice (left half is a **donut**: top 5 + "Other 54.9%", with a legend and percentages)
3. Visibility Score

**"View all" opens a modal** (screenshots 2 and 3):
- title "Average Position Rankings" / "Share of Voice Rankings"
- **"Total mentions: 3,022"** and a one-line explanation
- model logos
- **search brands** box
- **card rows:** `#rank`, big logo, domain + external-link icon, "435 mentions" (+ delta %), and on the right the big value + label ("1.6 avg position" / "14.4% share of voice")
- **pagination:** "Showing 1 to 8 of 20 results", Prev · 1 2 3 · Next

---

## 5. Prompts list (7:14–8:00, screenshot 5)

- A **"Next update: Jul 03, 2026 1:54 PM"** pill tells the user when fresh data arrives.
- An **"+ Add / Remove"** button (orange, primary) edits prompts.
- **Table columns:** Prompt · **Mentioned On** · Prompted Time · ›
- **Grouped by topic folder**: "Zoice · 17 prompts", collapsible, and the folder row shows the models where you appear.
- **Each prompt row shows:**
  - the prompt text
  - **"Ranking:"** a row of competitor favicons in answer order, so you see who wins this prompt at a glance
  - **Mentioned On:** logos of the models that named you, or "Not mentioned" in grey
  - timestamp
- Clicking a row opens the **full prompt page** (not a drawer).

## 6. Prompt detail page (8:00–10:06, screenshots 6–10)

**Header:**
- breadcrumb "Prompts › Prompt Overview"
- the prompt as H1
- **model selector** (single-select, with "×" to clear back to all models)
- date range + "vs previous"
- refresh, country flag
- Export
- **"Rerun Prompt"**: a live re-run that costs one credit; data arrives in 5–10 min

**Tabs:** **Overview · Responses · Citation Data** (the active tab is a filled orange pill).

**Overview tab:**
- **"Web Search Performed":**
  - "100% of times search performed" / "7 out of 7 responses triggered a search on ChatGPT"
  - purple progress bar with Yes/No counts
  - **"View N Search Queries" ▾** shows the query fan-outs for this prompt
  - Why it matters: you can only influence an answer when the model searched the web.
- The same **Average Position**, **Visibility Score** and **Rank** cards as the Overview, scoped to this prompt. Your own domain is highlighted in the rank table with a **"Brand" tag**.

**Responses tab:**
- **Table:** Date & Time · **Model** (logo + name) · Response (2-line snippet + **"View"** button) · **Presence** (✓ Yes green / ○ No red) · **Position** (#4) · **Sentiment** (👍 positive). Paginated.
- **"View" opens the response modal:**
  - header: model logo, prompt, "Response from Perplexity · date"
  - left rail with accordion tabs **Sources (n) · Rankings (n) · Competitors (n)**; each entry is a logo card, domain, link and **"Rank #1"** badge
  - right side: **"Assistant Response"**, "Browser UserAgent Version: Chrome/144" (proof it came from a real browser), and a legend: **Your site** (orange) / **Competitors** (purple) highlights in the text
  - **Copy** button, and **"+ Add Competitors"**: turn brands found in answers into tracked competitors with one click
  - the full formatted answer

**Citation Data tab** (per prompt, 10:06–15:27):
- **Content Type Distribution:**
  - "97% of AI citations come from these 5 content types"
  - a **stacked bar**
  - a table **Content Type (icon) · Leaders (favicon stack) · Share**
  - types: Listicle 61.8%, Product/Tool Page 15.5%, Social/Platform 12.7%, Community/Forum 3.6%, Review 3.6%, "2 other types"
- **Citation Rank #46**: "zoice.com's rank among AI-cited sources", with a table Source · Total Citations · Citation Share
- **Citation Data table:**
  - search domains
  - **filter dropdown** (see §7)
  - **"Export 308 URLs"**
  - columns: # · Domain (expand ›, favicon, link) · **Content Type** (pill + count, "+1 more") · **Outbound** (favicons of the brands this page **links to**) · Citations (×38, 12.3%) · **Models** (logos) · Date
- **Expanding a domain row** shows "Unique URLs cited for youtube.com · 50". Each URL line has: date, content-type pill, **model pill**, **prompt pill**, and an external link.

## 7. Citation Data page (15:27–21:26, screenshots 11–15)

This page has the same layout as the per-prompt Citation Data tab, project-wide.
- Header: 95% in 5 types, Citation Rank #59, 3,955 sources, "Export 4k URLs".
- **Competitor domains are shown in purple.**
- Expanding a URL shows **every model and every prompt** it was cited for, as pills.

**The source filter is the money feature:**

| Filter | Meaning | Action |
|---|---|---|
| All sources (3,955) | everything cited | — |
| **Brand** (13) | your own URLs that get cited | protect and refresh them |
| **Links to Brand** (121) | third-party pages that mention or link you (with the anchor text) | nurture |
| **Competitors** (1,116) | competitor pages that get cited, with content type | copy the page type ("they have a listicle/tool page that gets cited → build one") |
| **Links to Competitors** (1,786) | third-party pages linking competitors **but not you** | **outreach list**: "you mention all our competitors, why not us?" |

**Outbound column:** RadarKit reads the links on each cited page. Example: veed.io, a competitor, links to D-ID, HeyGen and Synthesia but not Zoice. That makes it an outreach target.

## 8. Other Insights pages (from the transcript)

- **Sentiment** (21:26):
  - overall positive / mixed / negative
  - **insight phrases** ("highly realistic" ×14, "all-in-one ecosystem" ×8), each with its dominant prompt and model
  - click a phrase to open the responses behind it
  - filter by sentiment
- **Query Fanouts** (23:37):
  - the hidden searches the model ran, captured from the browser; "40 variations" for one prompt
  - dominant fan-out, per model, exportable
  - fan-outs include location ("…services USA") and year variants
  - **Use:** turn fan-outs into content ideas ("X alternative" articles)
- **Competitors** (26:56):
  - suggests domains from the citations; the user adds **real competitors (they recommend ≥15)**
  - then shows mentions and visibility per competitor
- **Comparison** (28:00):
  - your brand on top, then competitors
  - columns: **Visibility score · Citation share · Dominant model · Dominant prompt**

## 9. Content module (29:22–45:43)

**Create Content wizard:**
1. Pick a keyword + the **prompt** to optimise for (fan-outs suggest keywords), country, language; optionally competitor URLs.
2. Choose the **format** (listicle, …), tone, extra notes ("keep Zoice #1"), tables, pros/cons, **FAQ schema**.
3. Pick **6 baseline articles**: 3 from Google SERP and 3 from AI citations ("keep it 50/50").
4. RadarKit writes an **outline with reasons**: each H2/H3 is tied to a fan-out, an entity, a **"GEO metric"** (add stats/facts, because LLMs love citing numbers) or a PAA question.
5. Writing takes about 25 s to 2 min.
   - Word count and readability come from the baselines.
   - An image is generated.
   - Sources are cited as no-follow links.

**Editor side panel:**
- **Optimization:**
  - auto-optimize adds missing terms, with accept/deny
  - **insert internal links** from your indexed pages
  - score (75→79)
  - terms / topics / entities coverage
- **GEO:**
  - create **FAQ JSON-LD**
  - facts included
  - **fan-outs covered (5/6)**
  - PAA
- **Outline:**
  - content score, headings, words, SEO title, slug, meta description
  - competitor outline comparison
- **Inline AI:** shorter / longer / custom instruction / grammar

**Export & publish:**
- export as MD, HTML or TXT; versions are kept 30 days
- status (draft/published)
- **draft to WordPress**, never auto-publish ("keep a human in the loop")

## 10. Agent mode (45:43–end)

**The "Agent" side of the toggle has four sections:**
- **Presets:** ready prompts per agent
- **Brand Kit:**
  - what you do, logo, positioning, audience, products, **key differentiators**, **writing rules** (tone), **proof facts** (awards, case studies)
  - Their reasoning: if 10 sources say the same thing about you, it becomes the LLM's narrative, so every agent writes from the brand kit
- **Sheets:** the agents' output, like a spreadsheet of tasks. Each row can be run ("run workflow"). It replaces a VA.
- **Connectors:** GSC, Gmail, WordPress

**The agents:**
- **Plan:**
  - "find new prompts to track from GSC" (adds them to the project)
  - "build AI visibility strategy": reads citations, content types and GSC, then creates a sheet with **content**, **outreach** and **Reddit** tabs
  - "summarize this week's wins" with a chart plus GSC clicks and impressions
- **Content:** runs the content workflow per sheet row and picks the format from the data (comparison vs listicle vs blog)
- **Reddit:** finds **Reddit threads AI cites** (e.g. cited 29×), checks your presence and the competitors named, and drafts a reply for you to post manually
- **Outreach:**
  - asks "buy backlinks or get mentions?", project or one prompt, which domains
  - **follow-ups** (e.g. 2, every 2 days) and a **negotiation rule** (counter 20% lower)
  - finds emails and sends them from your Gmail

## 11. UI patterns worth copying

1. **Two-half metric card:** value + trend on the left; **rank + top 5 with deltas + View all** on the right.
2. **Every delta** is "vs previous period", shown as a coloured pill or arrow.
3. **Logos everywhere:** models as icon chips and brands as favicons. The ranking is a **favicon strip**.
4. **"View all" modal** with search and pagination instead of a new page.
5. **Prompt page with tabs** (Overview / Responses / Citations). Responses is a **table with Presence / Position / Sentiment** and a **"View"** modal.
6. **Highlight legend** in answers: *your site* vs *competitors*.
7. **One-click "Add competitors"** from inside an answer.
8. **Source filters that are actions:** Brand, Links to Brand, Competitors, Links to Competitors.
9. **Expandable rows** that show which **model** and which **prompt** cited each URL.
10. **"Next update at …"** and **"Rerun"** make freshness visible and controllable.
11. Style:
    - light theme, white cards, generous whitespace
    - one warm accent (orange) for primary actions and the active tab
    - grey micro-labels, very large numbers

## 12. ReachRadar vs RadarKit: what we can build now vs later

| RadarKit feature | ReachRadar data today | Verdict |
|---|---|---|
| Rank among all brands + top 5 + View all modal | yes (brands, mentions, avg rank, share, visibility) | **Build now.** Pure UI on existing data. |
| "vs previous period" deltas | yes (timeline / scans) | **Build now** |
| Brand leaderboard as domains with logos | partly (logo resolver) | **Now:** show domain where resolved. **Engine:** store domains. |
| Prompt list with "Ranking" favicon strip + Mentioned status | yes (places per answer) | **Build now** |
| Prompt detail as a full page with tabs | yes (runs, answers, sources) | **Build now** (move the drawer to a page) |
| Responses table: Presence / Position / Sentiment | presence + position yes, sentiment no | Now without sentiment |
| Response modal: Rankings / Sources / Competitors + highlights | yes | **Build now** |
| "+ Add competitors" from an answer | needs a competitor store per brand | **Engine next** (would also fix the Frase/Peec miss) |
| Content Type distribution + leaders | yes (site types) | **Build now** (rename to their clearer types) |
| **Citation Rank** (your own domain among cited sources) | yes | **Build now** |
| Source filters Brand / Links to Brand / Competitors / Links to Competitors | partly: brandPresent per domain, competitor domains | Brand / Mentions-you / Competitor **now**; "Links to" needs outbound links → **Engine** (crawl cited pages) |
| Web search performed % + search queries | our engine always searches; fan-outs exist in the audit | Show honestly later |
| Topics (prompt folders), Add/Remove prompts, confirm on setup | prompts are frozen per domain, no UI | **Engine + UI next.** High value (Trakkr's wrong-category failure). |
| Multi-model, country IPs, real browser | no (Tavily + Gemini) | **Engine phase.** The biggest gap. |
| Sentiment, Brand reputation | no | Engine phase |
| Content writer, Agents, Brand kit, Sheets, Connectors | no (we have fix artefacts) | Later. Start with a Plan agent over our own data. |

## 13. 80/20 build order (proposal)

1. **Overview v2:**
   - two-half metric cards (value + trend | rank + top 5 + deltas) for Visibility, Share of voice, Average rank
   - a "View all" rankings modal with search and pagination
2. **Prompts v2:**
   - list with the ranking favicon strip and a "Named / Not named" column
   - the **full prompt page** with tabs Overview / Answers / Sources and a response modal
3. **Sources v2:**
   - content-type distribution with leaders
   - **your citation rank**
   - filters Brand / Mentions you / Competitors, with expandable URLs showing prompt pills
4. **Engine next:**
   - prompt confirm + topics at setup
   - a per-brand competitor list ("+ Add competitor")
   - outbound links on cited pages (unlocks "Links to competitors" = the outreach list)
5. **Later:** multi-model / real UIs, sentiment, content writer, agents.

---

## 14. Round 2 screenshots: Sentiment, Query Fanouts, Competitors, Comparison

_8 more screenshots (29 Sep), read together with the transcript at 21:26–29:22._

### 14.1 Sentiment page (21:26)

**Page-level details:**
- Top bar: "Last 30 days · vs previous 30 days". The period label follows the chosen range.
- **URL carries all state:** `?date_from=…&date_to=…&load_domain_urls=guideflow.com&source_filter=links_to_competitors&tab=sentiment`. There is one dashboard route, the tab is a param, and filters survive navigation and links.
- The global strip shows **Visibility 8.7 (−10.4)** and **Brand Reputation 11 (−7)**. Reputation is a score, not a %.

**Split card:**
- **Left: "Positive Sentiment Trend"**
  - **100%** with "↗ Positive" (green)
  - "260 of 260 mentions show positive sentiment"
  - an area chart over the range (flat at 100% here, y-axis 98–102%)
- **Right: "Sentiment Breakdown"**
  - 100% positive sentiment
  - a full **green progress bar**
  - legend Positive (260) · Mixed (0) · Negative (0) in green / amber / red
- **"Top Sentiment Insights":** 👍 phrase + ×count ("highly realistic ×14"), then "+171 more insights below"

**"Detailed Sentiment Insights" table:**
- subtitle: "Most common sentiment phrases from AI responses about your brand"
- **filter pills:** All (174) · Positive · Mixed · Negative; the active pill is orange
- **columns:** # · Sentiment Insight (thumb icon + phrase in Title Case) · Type (green "Positive" pill) · Count (×14) · **Prompt** (where it's said most) · **Model** (logo) · Date
- clicking a phrase opens the responses behind it (transcript)

**Weakness we can beat:** the phrases are not clustered. "Highly Realistic", "High Realism", "Highly Realistic Toprated", "Highly Realistic Professional" and "Best Overall Realistic" are separate rows of one theme. **Group them into themes** ("Realism: 34 mentions") and show **negative themes as action items**.

### 14.2 Query fan-out tree (video graphic, 23:37)

The video explains fan-outs with a **mind-map**:
- root topic ("credit score")
- → sub-questions
- → ~10 leaf questions each, with ⊕ buttons

This is not a RadarKit page. It is the mental model: one prompt makes the model search many hidden queries.

### 14.3 Query Fanouts page (23:37–26:56)

- Title "Query Fanout" with the subtitle "Analyze search query variations generated by AI models for your prompts".
- Right side: **model logos**, **Export CSV**, and "Showing all models" / "Showing for Copilot".
- **Table:**
  - \# · Prompt (expand ›, external link, sub-line "40 query fanout variations")
  - **Query Count** (?)
  - **Avg Queries/Execution** (?), e.g. 1.2: how many searches the model ran per answer
- **Model filter state:** selecting one model changes the chip label to "**Copilot Selected ×**", and every number re-scopes to that model (Visibility 9.3 +3.1, Reputation 0 −13).
- **Expanded prompt: "Search Queries for this prompt · 7 Variations"** with a **Copy** button. Each query row has:
  - the query text
  - "**Seen 12 times**" + a green **×12** pill
  - a **"Write"** button that jumps into Create Content with this query as the keyword
- Transcript points:
  - fan-outs add **location and year** variants ("…services USA", "…2026", "Synthesia alternative")
  - Use them for **topic ideas**: write the "X alternative" pages the model is already searching for

### 14.4 Competitors page (26:56)

- Project scope: "Zoice germany" with the 🇩🇪 flag. **One project = brand + country.**
- **"Competitor Settings":**
  - "Manage your competitors to get better insights and comparisons"
  - a **"0/15"** counter pill (orange; the plan limit and a "fill this" nudge)
  - "+ Add Competitor"
- **"Your Competitors" empty state** (dashed box): "No competitors added yet · Add competitors manually or select from suggestions below".
- **"Suggested Competitors"** ("Based on AI mentions in your tracked keywords"):
  - a 2-column grid of cards: logo, domain, "**35 mentions · Last seen Jul 03, 2026**", "+ Add"
  - Suggestions include non-competitors (openai.com). **The user decides.** (The transcript says to add ≥15 real competitors.)
- **With competitors added (5/15):** each row shows:
  - \#rank, logo, domain + link
  - "**Mentioned in 7 of 7 prompts • 83.3% visibility**"
  - actions **"+ Add Alias"** (name variants, so mentions aren't missed) and **"Remove"** (red)

**Project switcher (dropdown):**
- search projects
- "YOUR PROJECTS" list (logo, name, domain), with a ✓ on the current one
- "+ New Project" at the bottom

### 14.5 Comparison page (28:00)

- "Competitor Comparison" with the subtitle "Compare visibility, citations, and performance across AI models", model logos, "All Models are Selected".
- **Columns:**
  - \# · Domain (logo, link, **"Brand" tag** on yours)
  - **Visibility Score** (5.9% ↘0.8% with a delta)
  - **Citation Share** (0.3%)
  - **Dominant Model** (logo + "5/15 queries")
  - **Dominant Prompt** (text + "• 17 mentions")
- **Your brand is pinned to row 1** even when it scores lowest. The comparison is always "me vs them".

### 14.6 What this round changes for ReachRadar

| Feature | Our data now | Plan |
|---|---|---|
| Sentiment trend + breakdown + insight phrases | none | **Engine:** one cheap LLM pass per answer that names you → polarity + phrases. **Better:** cluster phrases into themes, turn negatives into fixes. |
| Query fan-outs with "Seen ×N" + **Write** | engine uses the question as the search query; the audit has LLM-generated fan-outs | **Honest version:** show the search query per answer now; add Gemini grounding `webSearchQueries` later. **"Write" → our fix/content flow.** |
| **Competitor store:** suggested (mentions + last seen), add/remove, **aliases**, N/15 limit | competitors are auto-extracted per scan, not stored or editable | **Engine next, high value:** fixes missed rivals (Frase/Peec case) and wrong ones (openai-type). Aliases fix brand-name detection. |
| Comparison table (visibility, citation share, dominant prompt; brand pinned first) | yes, except "dominant model" (one engine) | **Build now.** Replace the model column with "strongest question type". |
| Project = brand + country, switcher with search + "New project" | client = brand; no country | Switcher search + "New brand" now; country later with the engine |
| All filters and tab in the URL | yes (range/type/open) | keep; add `source` and `model` later |

### 14.7 Updated 80/20 build order

1. **Competitors v2 (UI + small DB):**
   - stored competitor list per brand
   - suggestions from mentions (count + last seen)
   - add / remove / **alias**
   - a limit counter
   - The engine then tracks exactly these rivals, so every page gets better.
2. **Overview v2:** two-half cards (value + trend | rank + top 5 + deltas) and a "View all" modal.
3. **Prompts v2:** ranking favicon strip, full prompt page with tabs, response modal with "+ Add competitor".
4. **Comparison table** on the Competitors page (brand pinned first).
5. **Sources v2:** content-type leaders, your citation rank, Brand / Mentions-you / Competitor filters.
6. **Engine:**
   - prompt confirm + topics at setup
   - sentiment pass with themes
   - search queries / fan-outs with "Write"
   - outbound links on cited pages (outreach list)
   - multi-model later
