# Trakkr — website teardown (1 Oct 2026)

_Researched 1 Oct 2026 from public pages only: headless Edge probes at 1440×900 and 390×844, a sitemap count, prerendered HTML, and the public JS/CSS bundles. Nothing was submitted, no account was made, no cookie banner was accepted. Trakkr's app and onboarding were covered earlier in [Otterly vs Trakkr](../otterly-vs-trakkr-teardown.md) and [Onboarding flows](../2026-09-27-onboarding-flows.md). Screenshots: `marketing/competitors/screenshots/trakkr/website-2026-10-01/` (hero, both mega menus, pricing top, homepage evidence section, customer-story chart). Marketing copy is paraphrased; the few short quotes are marked._

## 1. Snapshot

| | |
|---|---|
| Positioning (paraphrased) | An AI-visibility platform that goes past tracking. It ranks your brand against rivals across 8 AI models, shows what drives each answer, and turns the gaps into actions your own AI assistant can apply. The footer tagline frames the goal as becoming the brand that AI recommends. |
| Who it targets | In-house brand and marketing teams (the default), marketing and SEO agencies (white-label, pitch reports; Scale is tagged "Popular with agencies"), startups, and enterprise (many brands and markets). Title tag: "AI Visibility Platform for Brands & Agencies". |
| Business model | Self-serve SaaS. 14-day trial, card required. Growth $100/mo ($1,000/yr), Scale $500/mo ($5,000/yr), Enterprise from $1,000/mo billed annually. Add-ons: prompt packs, article credits, extra markets. Annual billing = 2 months free (−17%). |
| Cheapest paid entry | Growth at $100/mo (about $83/mo on annual). No free plan. The free tools need no signup. |
| Theme | Light only (the CSS has no dark mode). White, warm stone greys, one mint green (#0e9373). |
| Stack | One Vite + React SPA serves both marketing and app (about 1,100 lazy chunks). HTML is prerendered at the edge on Cloudflare (`X-Trakkr-Homepage-Render: prerendered`). Tailwind tokens, Inter + JetBrains Mono, Supabase, PostHog (funnel events), Intercom, GTM, Meta and LinkedIn pixels, Microsoft Clarity, HubSpot. An edge-assigned A/B test on the hero. JSON-LD Organization with the founder, `llms.txt` (40 KB) + `llms-full.txt`, a robots.txt that welcomes AI crawlers, hreflang for 11 languages. Main JS ≈2.3 MB and CSS ≈590 KB uncompressed. |
| Changed since the August teardown | Prices moved from £79 / £395 / from £790 to $100 / $500 / from $1,000. White-label is now included in Scale (it was +$49 per brand). |

Overall impression:

- The most "engineered" site in the category: quiet light UI, blueprint grid lines, mono index numbers and coded, live-looking product mockups. It feels premium through precision, not through big visuals or heavy motion.
- A tiny header (Product, Resources, Pricing, Demo) sits on top of a huge content machine: about 16,000 sitemap URLs, 12 free tools, public datasets, 12 research studies and an MCP server. SEO and GEO are clearly the main growth engine.
- Strong honesty devices (method notes, limits, sources, dates, even a correction history) sit next to weak ones: mock dashboards that use real brands with no "example" label, an unlinked logo wall, counters that disagree from page to page, and a trial that needs a card.

## 2. Site map and page count

**Total: 16,044 URLs** across 36 sitemap files. `sitemap-main.xml` holds 236 core URLs; the rest are split by content type. Only about 60 pages are the hand-built "website". The other ~99% are content or programmatic pages.

| Group | URLs | Sections (counts) | Purpose |
|---|---|---|---|
| Public data ("Trakkr Data" sub-site) | 4,913 | `/data` 4,885: citations 3,607 (one page per cited domain), industries 501, brands 439, investors 200, agencies 103, crawlers 15, sectors 7, hubs; `/rankings` 28 | Pages built from their own tracking data. Link and citation magnet, plus a "why am I ranked here?" hook. |
| AI-recommendation pages | 2,478 | `/ai-recommends` | "What AI recommends for X". Every sampled page (8 of 8) now shows an "Unsupported report withdrawn" stub with a correction history dated 18 Aug 2026. URLs are kept and still set to index. |
| "The Shortlist" (best-of) | 1,178 | `/best`: products 449, alternatives 449, compare 137, consensus 51, categories, methodology, an "AI Pick badge" | "Best X, according to AI" sub-site with its own app-style shell. |
| Category programmatic | 3,013 | `/ai-analysis` 1,012 (brand-vs-brand snapshots, Jan 2026), `/ai-visibility` 1,001 (category guides), `/prompts` 1,000 (prompt banks) | Long-tail SEO for every software category. |
| Industry programmatic | 1,002 | `/resources/industry-tools` 651, `/industries` 301, `/ai-search-for` 50 | e.g. best AI visibility tools for law firms. |
| Articles and guides | 1,543 | `/article` 1,316, `/guides` 54, `/insights` 51, `/playbooks` 51, `/market-reports` 50, `/platforms` 21 | Long-tail answers, statistics roundups, playbooks, RFP templates. |
| Competitor capture | ~910 | `/compare` 673 (8 "X vs Trakkr" + ~660 third-party pairs), `/alternatives` 50, `/reviews` 142 (17 tools with sub-pages), `/ai-search-tools` 41, `/switch`, a "Profound review" page in each of 10 languages | Catch buyers who are researching competitors, Profound above all. |
| Research and PR data | 308 | `/trakkr-research` 200 (12 studies + answer/fact sub-pages), `/bias` 108 (AI political bias index) | Original research and link magnets. |
| Reference | 368 | `/glossary` 178, `/bots` 99 (AI crawler directory), `/fix` 91 (problem → fix guides) | Definitions and how-to. |
| Docs | 188 | `/learn`: docs 65, how-to 96, API 26, what's new | Product docs and API reference. |
| Free tools | 11 | `/free-tools` hub + 10 tools | Lead magnets; value before signup. |
| Core site | ~45 | `/`, `/features`, `/pricing`, `/demo`, `/trakkr-for/{startups,agencies,enterprise}`, `/customers/futuro`, `/about`, `/security`, `/status`, `/roadmap`, `/changelog`, `/integrations` (10), `/mcp`, `/openai-ads-mcp`, `/open-source` ("Live Workspace"), `/partners`, `/support`, `/mack-grenfell`, `/blog` (8), `/privacy`, `/terms` | The real marketing website. |
| Keyword landers | ~31 | `/track-brand-mentions-in-{chatgpt,claude,gemini,perplexity,grok,meta-ai,deepseek}`, `/ai-citation-tracking`, `/ai-brand-monitoring`, `/google-ai-mode`, `/ai-overview-tracking`, `/aeo`, `/ai-share-of-voice`, `/chatgpt-traffic`, `/ai-search-traffic`, `/state-of-ai-search`, … | Single SEO pages that are not in the header (a few sit in the footer "More" group). |
| Locales | 60 | 10 languages × 6 pages: home, pricing, share of voice, best tools, Profound review, AI Overviews tracking | International SEO on a lighter template. |

**Programmatic / SEO page types:** data entities (brand, domain, industry, agency, investor, crawler), "best X according to AI", brand-vs-brand analysis, category guides, prompt banks, industry tool guides, tool-vs-tool comparisons, alternatives, reviews, glossary terms, AI bot profiles, problem → fix guides, locale landers.

**Content engines:**
1. **Own tracking data → public datasets** (rankings, citations, crawlers, AI traffic index) that refresh daily and come with public JSON feeds.
2. **AI-written programmatic families** scaled to every category. One family (AI Recommends) was pulled back in August for weak evidence.
3. **Competitor capture**: comparisons, alternatives, reviews, a Profound pricing calculator, a switching guide, and an alternatives table on the pricing page.
4. **Original research** (12 numbered studies, interactive), a political-bias index and an AI search traffic index. These are PR and link bait with full methods.
5. **12 free tools**, several of which run in the browser with no upload.
6. **A founder-led blog** (only 7 posts, research-heavy), plus glossary, fix guides, how-to and docs.
7. **Agent distribution**: a public MCP endpoint (no account) so AI agents can cite Trakkr pages, and a 40 KB `llms.txt`.

## 3. Header

- **Announcement bar:** none.
- **Logo:** a mint square tile with a lowercase green "t". No wordmark in the desktop header.
- **Top-level items, in order (centred):** `Product ▾` · `Resources ▾` · `Pricing` · `Demo`. Pricing and Demo are plain links (`/pricing`, `/demo`).
- **Right side:** `Sign in` (text link → `/login`) and `Get started` (a mint-tinted button, green text → `/start`). There is no solid, loud button anywhere in the header.
- **Behaviour:** sticky at top, 56px tall on desktop and 52px on mobile, white at 95% opacity with a light backdrop blur and a 1px warm-grey bottom border. Menus open on hover; the active trigger gets a light grey pill and its chevron flips.
- **Not in the header:** Blog, the free-tools hub, Integrations, Glossary and Compare. They live in the footer only. The Company links are tucked into the bottom row of the Resources menu.

**Product menu** (panel ≈600px wide; two zones split by a vertical line):

| Column heading | Item | Description (exact) | Link |
|---|---|---|---|
| FEATURES | Citations | See what AI reads about you | `/features#citations` |
| | Perception | How AI understands your brand | `/features#perception` |
| | Competitors | Track and outpace rivals | `/features#competitors` |
| | Automations | Automate your AI visibility | `/features#automations` |
| | Agent | Your AI strategy assistant | `/features#agent` |
| SOLUTIONS | Startups · Agencies · Enterprise | — (text links) | `/trakkr-for/*` |
| TOOLS | AI Query Scanner · AI Site Grader · llms.txt Generator · Visibility Leaderboard · AI Traffic Index | — (text links) | `/free-tools/*`, `/data/rankings`, `/ai-search-traffic` |

**Resources menu** (panel ≈560px wide):

| Zone | Item | Description (exact) | Link |
|---|---|---|---|
| Featured card (left) | Switching guide | Bring your prompts and tags · `Explore →` | `/switch` |
| List (right) | Documentation | Platform guides, tutorials, and quickstarts | `/learn/docs` |
| | Data | Live AI visibility benchmarks | `/data` |
| | API Reference | Build custom integrations | `/learn/api` |
| | MCP Server | Connect Trakkr to Claude, ChatGPT & Cursor | `/mcp` |
| | Research | Original AI visibility research | `/trakkr-research` |
| Bottom row (small links) | Customers · About · Security · Status · Roadmap | — | `/customers/futuro`, `/about`, … |

**Menu layout and icons:** a white panel with a 1px border and a faint shadow, anchored under the trigger. Column headings are tiny green uppercase labels. Feature and resource items have a ~28px isometric mint line illustration, a 13px title and a 12px grey description. Solutions and tools are text-only. No images, videos or promo banners, apart from the switching-guide card. See `menu-product.jpg` and `menu-resources.jpg`.

**Mobile menu:** a hamburger (`aria-label="Open menu"`) opens a full-screen white sheet with a close X. Top list: Features (mint highlight), Pricing, Demo, Documentation, Changelog. Then SOLUTIONS and TOOLS, each item with a small icon tile. A bottom CTA area was cut off in our shot and is not verified. A floating `English` language pill sits bottom-right on every page (11 languages).

**Page-level variants:** the `/data` ("Trakkr Data") and `/best` ("The Shortlist") sub-sites swap the marketing header for an app-like shell: left sidebar with dataset counts, ⌘K search, share button, GitHub icon, "Built by Trakkr ↗". Locale pages use a stripped header (Produkt, Preise, Ressourcen, Anmelden, Kostenlos testen). The customer story adds a second sticky bar with chapters. Comparison pages add a sticky bottom CTA bar.

## 4. Footer

Six columns on the blueprint grid (vertical hairlines continue from the page):

| Column | Links, in order |
|---|---|
| Brand | Logo tile; a two-line tagline (become the brand AI recommends; track and improve it across AI platforms); LinkedIn icon |
| PRODUCT | Features · Integrations · Pricing · Data · Free Tools · More ▾ (AI Citation Tracking · Live Workspace) |
| LEARN | Blog · Guides · Documentation · API Reference · Research · Resources ▾ (Glossary · Tool Reviews · Compare Tools · Switch to Trakkr · AI Crawler Directory · AI Political Bias) |
| SOLUTIONS | For Agencies · For Enterprise · For Startups · Book Demo |
| COMPANY | Customers · About · Roadmap · Security |
| GET STARTED | `Get started →` mint button + `14-day free trial · Cancel anytime` |

Bottom bar: © 2026 Trakkr. All rights reserved · Privacy · Terms … a green dot "All systems operational" (→ `/status`) · "Made in London". Extras: two collapsible groups ("More", "Resources") keep the footer short; the floating language switcher; the status dot as a quiet trust signal. Locale pages use a mini footer (Product, Pricing, Resources, Legal). The data sub-sites have no marketing footer.

## 5. Homepage

| # | Purpose | Headline formula (paraphrase) | Supporting content | Visual type | CTA |
|---|---|---|---|---|---|
| 0 | Hero: promise + capture | Contrast (tracking is not enough, change it): "Don't just track your AI visibility, change it." Half of visitors see the variant "Turn AI search visibility into proof." | One ~25-word sub with three verbs: see how every model ranks you against rivals → see what drives it → connect your own AI to fix it | Domain input only, 8 AI-model logos, no image | `Get started` (domain → `/start`) + `14-day free trial` |
| 1 | Product proof above the fold | none | Brand switcher (Nike), score 82 +3.2 and "#2 of 9", 7D/14D/30D chart against rivals, ranking table of 8 shoe brands with deltas, crawler bars by model, "conversations citing nike.com" heat strip with a live prompt feed, Actions list "sorted by ROI" with `Run action` | Coded live dashboard, wider than the grid, soft shadow | in-mock `Run action` |
| 2 | `[01] WHY NOW / The Shift` | Stat-led: one big "72%" plus a plain claim that shoppers now ask AI first, and a line saying you are either on the shortlist or invisible | Source line (Capital One Shopping, 2026); two marquee rows of everyday buyer questions with model icons | Big number in corner brackets + marquee | none |
| 3 | `[02] PLATFORM / Features` | Verb-first 3 steps: 01 TRACK (where AI sends buyers), 02 UNDERSTAND (which sources shape answers), 03 IMPROVE (gaps → actions) | Two-line body each; a "BUILT FOR" strip: Brand teams · Marketing agencies → · Startups → · Enterprise → | Alternating text and UI cards: KPI + trend + by-model; citation footprint + top sources + queries; code diff "Applied / Re-crawl queued"; huge faint 01–03 numerals | `Explore tracking`, `See how it works`, `Start improving` |
| 4 | `[03] WHY TRAKKR / Approach` | Grey kicker line, then a dashboard-vs-playbook contrast (quoted in §7) | Three "X, not Y" columns: full 8-model coverage; ready-to-run actions instead of reports; plugs into the AI you already use (nothing ships without approval). Stat strip: 26,182 brands tracked · 100,142,863 prompts analysed · 3,386,403 citations · 3,767,982 competitors mapped | Model list, ticked checklist, auto-playing agent chat, count-up numbers | `See all features`, `See how actions work`, `See how it connects` |
| 5 | `[04] EVIDENCE / Method and public proof` | Trust contrast: open, checkable evidence beats a black-box score | Three method steps (ask buyer questions → record each answer → keep signals separate), with a link to metric definitions and limits. "Open results": 3 index cards (AI Citation Index 48.4M appearances across 1,643 brands; AI Search Traffic Index, 4,928 GA4 properties and 443 daily observations; Bias Index, 4,392 raw answers), each with a one-line limitation. "Public research verified 2026-08-18" | Text grid, no imagery | 6 text links to methods and data |
| 6 | `[05] REVENUE / Proof` | Outcome promise: trace each AI visitor to revenue | Connect GA4, no code, 2-minute setup. Mock panels: 2,847 sessions, recent pages, $12,847 revenue by model, $15.17 average session value, 34% top-page conversion | Mock analytics panels | `Connect Analytics →` |
| 7 | `[06] CUSTOMERS / In their words` | A big pull-quote | One featured quote (Futuro: AI citation traffic tripled in 60 days) + 5 smaller named quotes with photos; "USED BY TEAMS AT" grey logos: Nike, Spotify, Walmart, Dropbox, FT | Quote grid + logo strip | none |
| 8 | `[07] PRICING / Plans` | A simple-pricing promise + trial line | Monthly / Annual −17% toggle; Growth $100 (POPULAR, with a "14-day free trial" tab) and Scale $500 (POPULAR WITH AGENCIES), 7–8 bullets each | Two plan cards | `Start free trial`, `Start with Growth`, `Compare features` |
| 9 | `[08]` Build + public data | Tiles, then an open-data block on how AI search behaves | Documentation / API / MCP tiles; a live AI-referral traffic chart by model ("updated 29 Sept"); dataset tiles: Rankings 9.3K, Citations 313K, AI traffic 4.1K, Queries 11.5K | Isometric icons + area chart | tiles link out |
| 10 | Closing | Competitor fear: your rivals already act on a plan while you watch a number | Recap of 5 capabilities across 8 models + the trial | Domain input again on a dot-grid background | `Get started` + `14-day free trial · Cancel anytime` |

**Hero analysis**

- Centred and quiet. The headline is small (32px desktop, 22px mobile) and ends with a green full stop. Widths: headline 820px, sub 540px, input 460px.
- The domain input is the only CTA; there is no "Book demo" button in the hero. The submit button stays disabled until a domain is typed, and the globe icon turns into the site's favicon as you type.
- Under the input: the trial line on the left, 8 AI-model logos on the right. Coverage is used as trust.
- The coded dashboard starts at about y=526, so about 40% of it shows on a 900px screen. It is the only element that breaks out of the 1,120px grid (≈1,280px wide), which pulls the eye down.
- **A/B test:** the edge sets an anonymous cookie and a header (`X-Trakkr-Landing-Hero: control`). The config in the HTML lists 5 hero variants. On 1 Oct only "control" and "proof" get traffic (50/50; the mobile probe got "proof"). Three variants sat at 0%. Each promised a first finding, opportunity or fix before signup, with task CTAs (find missed demand, see what AI gets wrong, audit my site; paraphrased). Hero focus and domain submit are tracked as PostHog funnel events (`funnel.hero_input_focused`, `funnel.hero_domain_submitted`).

**Social proof placement:** none in the hero apart from the model logos. It builds up from there: stat strip (section 4) → method and open results (5) → quotes + logo strip (7) → testimonials again on pricing, the demo page and the `/start` page (a quote card on the right half).

**How they show the product:** coded React mockups with numbers and feeds that tick live ("now", "7s ago"). On the homepage and feature pages there are no screenshots and no video; the homepage has 0 videos and 0 canvases. Each feature block gets one focused UI fragment. All demos use real brands (Nike against other running brands).

**Length:** 8,728px at 1440 wide (≈9.7 screens), about 2,500 words including mock-UI text, 11 sections + footer, 124 images.

**Mobile (390px):** the hero stacks; the input is full width with the model logos under it; dashboard cards stack into one column; section labels become inline (`[01] WHY NOW`). The floating language pill overlaps the content, a small flaw.

## 6. Key page templates

### Pricing (`/pricing`, 6,586px, ~1,500 words)

Order: a two-beat H1 (quoted in §7) plus a sub (no add-ons, no per-model fees) and three trust bits (14-day free trial · All AI models included · Cancel anytime) → `[01] PLANS` → `[02] CONFIGURE` → `[03] COMPARE` → `[04] ALTERNATIVES` → `[05] CUSTOMERS` → `[06] FAQ` → closing band.

| Plan | Price | What's listed | CTA |
|---|---|---|---|
| Growth (POPULAR) | $100/mo, or $1,000/yr | Track 1 brand daily · 50 prompts per brand · All 8 models included · 25 articles per month · 3 seats included · Citations & Perception · Site optimization · Exports & Sharing · MCP access · Reports your team can share | `Start free trial` |
| Scale | $500/mo, or $5,000/yr | Track 10 brands daily · 50 prompts per brand · All 8 models · 100 articles per month · Everything in Growth · Unlimited team seats · White-label client portals · REST API access | `Start with Growth` ("Free trial starts on Growth. Upgrade anytime.") |
| Enterprise | From $1,000/mo, billed annually | Unlimited brands & prompts · SSO & security review · Custom contracts & terms · Dedicated success manager · Volume discounts · Priority support SLA · Custom integrations · Onboarding & training | `Talk to sales` |

- **Toggles:** Brand / Agency, USD / GBP / EUR, Monthly / Annual −17%. Agency mode reframes the cards per client: about $50 per client at 10 brands, "you bill each client", a client billing-rate field, and a cross-sell line (Win pitches in 60s · Client portals · Brand Comparison).
- **Configure:** plan switch, brand stepper, prompt packs (+50 / +100 / +200), article credits (+25 / +50 / +100), extra markets stepper, and a live estimated total. Below it, a "bring your existing setup" block (upload a CSV or paste prompts) with honest fine print: `Card required for the trial. Historical scores start fresh.`
- **Compare table:** grouped rows (Intelligence, Site Optimization, Content, Sharing & Export, Automations, Team & Agency). Examples: data points 12,000 vs 120,000; history 1 year vs unlimited; AI Pages requests 2,500 vs 10,000/mo; automations 3 vs unlimited; client access, REST API and white-label on Scale only.
- **Alternatives table:** Trakkr vs Profound vs AthenaHQ vs Peec. Rows: Best for · Starting plan · Included engines · Included usage · Evaluation path · Actions · Data access · **Avoid if** · **Decision changes when**. Source links and "Last checked 17 Sep 2026".
- **FAQ:** 10 accordions (trial, what a data point is, limits, plan changes, models, annual billing, Growth vs Scale, why Trakkr over Profound/Athena/Peec, white-label, non-US pricing) + "Still have questions? Get in touch".
- **What works:** one price with every model included is easy to grasp; the calculator answers "what will I pay"; the competitor table admits when you should *not* buy; the fine print is honest about the card.

### Feature page (`/features`, 7,317px)

Hero with the domain input → 8 numbered sections. Each has a right-side tag ("/ Command Center", "/ Battleground Intel", …), a grey kicker line, a short H2, a 1–2 sentence sub and one large coded demo:

- Dashboard: a "daily ritual" headline (quoted in §7) over a KPI row, chart, rankings, a "what changed overnight" feed, and tiles linking to the deeper features.
- Live index: a feed of prompts with model, cited domains and winning brand, plus model sparklines.
- Citations: AI answer text with numbered citation chips next to a "sources behind the answer" list.
- Perception: 20 dimensions × 5 models, with quoted phrases.
- Competitors: a head-to-head scoreboard (3–2) with per-prompt ranks.
- Automations: a trigger → detect → act timeline.
- Agent: a two-beat "research before answering" headline (quoted in §7) over a consultant memo with sources and an Approve button.
- Power tools: Research (500+ prompts), Content hub, Reports, Page audit, API, Integrations.

Closing CTA: `Get visibility report`. What works: one claim + one proof visual per section, all sharing one visual language.

### Solutions (`/trakkr-for/agencies`; startups and enterprise follow the same skeleton)

Agencies, in order:
1. Eyebrow "FOR AGENCIES" and an H1 promising your own AI visibility platform. The sub is staccato fragments listing custom domain, branded emails, client logins and no Trakkr branding.
2. Domain input with the placeholder `yourfirstclient.com` and the button `Start free`.
3. A browser-frame mockup at `ai.acme-digital.com`.
4. Stat strip: 10 brands included · unlimited team seats · 30 sec to add a brand · no commitment.
5. A pain block that quotes the question clients will soon bring to their agency.
6. White-label brand kit under an ownership headline (quoted in §7).
7. Multi-client structure (3 cards).
8. Pitch reports: a 60-second audit sent as a branded link or PDF.
9. Portfolio view with status chips (Top / Healthy / At risk).
10. Scale pricing ($417/mo on annual) with a per-client cost link against Profound.
11. Prompt import, then the closing CTA.

- **Startups:** an underdog angle (out-rank much bigger rivals). Stats: 2 min to set up, 60 sec to a first score, $0 to start. An old-SEO vs new-AI-visibility comparison, gap analysis, same-day action ideas.
- **Enterprise:** a tailored, white-glove angle, from $1,000/mo. A done-for-you block (they write your first 50 prompts, a Slack channel with the founders, warehouse sync, they attend your meetings), a 4-step one-week launch timeline, integrations (Snowflake, BigQuery, Slack, Jira).
- **What works:** the same skeleton is re-spoken for each buyer's fear, and the input placeholder changes to match the reader.

### Customer story (`/customers/futuro`, the only case study; "Customers" in the nav links straight to it)

Order:
1. Breadcrumb and date window (May to August 2026).
2. An editorial H1 (how the customer became the most-cited name in AI answers about its niche, the niche in green).
3. An animated green halftone illustration with a Pause button.
4. Three metrics with sources and dates: #1 most-cited domain on its tracked salon questions; 5.7× AI-referred conversion against the site average (the customer's own GA4); over 5× the daily AI reading rate (server logs).
5. A "How the results were measured" link, then a sticky chapter bar (The result · The work · The breakthrough · The impact · `Your first report ↗`).
6. A dated work log in three pushes.
7. An **annotated chart** from server logs with fix markers (Cloudflare unlocked, /pricing fixed, llms.txt live), a date scrubber and an assistants/crawlers toggle.
8. A breakthrough timeline (tracking begins → page goes live → the answer holds).
9. An impact section with a GA4 toggle.
10. An "About the record" box ("Real work. Defined measurements."): what the charts measure, how to read them, dates and scope, the customer's role.
11. Closing `Start my report` + `Card required to start the trial`.

What works: it reads like a lab report, not a testimonial. See `customer-story-annotated-chart.jpg`.

### Blog (`/blog` + `/blog/answer-bubbles`)

- **Index:** H1 + sub → `[01] LATEST / Featured` (one big card: illustration, category + FEATURED badge, title, 2-line dek, read time, date, `Read article →`, author row) → `[02] ARCHIVE / All posts` with filter chips (All 6 · Research 6 · Strategy 1) → closing domain CTA (`Scan`, promising a free report in about a minute). Only 7 posts, all research-style, by the founder.
- **Post (~2,700 words):** back link, a small isometric illustration, category, H1, dek, author + date + read time, share (X, LinkedIn, copy link), a sticky "On this page" TOC, a reading-progress bar, callout cards for cited papers, big stat call-outs, 3 related posts, the closing domain CTA.

### Free tools (`/free-tools` + `/free-tools/ai-site-grader`)

- **Hub:** H1 + sub, a domain input (`Run audit`) with "No signup · Local analysers never upload files" → `[01] PICK A TOOL / Use a domain, CSV, or local log`. Twelve cards, each with an isometric illustration, a category (AUDIT, BENCHMARK, TRAFFIC, CRAWLERS, COMPARE), a badge (Start here, New, Private, Live, 15,000+ brands) and a verb CTA (`Run audit`, `Scan my queries`, `Check my rank`, `Find the gaps`, `Check readiness`, `Generate file`, `Browse rankings`, `View index`, `Compare cost`, `Analyse CSV`, `Analyse logs`). Then an FAQ (the tools stay free because the paid product is continuous monitoring) and a closing CTA.
- **Tool page (Site Grader):** the H1 promises to show how the three big assistants read your site. The sub is a 60-second, one-brief promise with evidence behind every finding (quoted in §7). Input `Audit` + `Free · No signup · About 60 seconds`. Then "OR AUDIT ONE OF THESE" chips (Stripe, Linear, Notion, Vercel, Figma) → `[01] SEE ONE IN ACTION / Real audits` (example cards with a one-line verdict each) → `[02] WHAT IT CHECKS` (6 rows: Crawler access, Content surface, Declared map, Cold knowledge, Off-site signals, Evidence trail) → `[03]` an SEO-style FAQ.
- **Method in the subhead:** the AI Rank Tracker names its engine plainly (gpt-4o-mini, no web search, the model's full reply shown as proof). The AI Query Scanner labels its sample as "Example data".

### Programmatic templates

| Type | Template, in order | Notes |
|---|---|---|
| Comparison (`/compare/profound-vs-trakkr`, 3,236 words) | Back link · logos "vs" · HEAD-TO-HEAD tag · keyword H1 (cost, plans, cheaper alternative) · author, read time, last updated · **Quick answer** box (verdict + when the rival wins) · evidence checked · pricing at a glance · TL;DR table with ticks · per-prompt cost cards ($4.98 vs $2.00) · a price calculator for your spec · coverage · fit by buyer type (POOR / GOOD FIT) · a section on when Profound is the right answer, which admits bias · bottom line · customer-story card · related links · methodology (public pricing, G2, sales calls; verified Sept 2026) · FAQ · import block · closing domain CTA · **sticky bottom CTA bar** | 8 of these are "X vs Trakkr". Most of the other ~660 are third-party pairs. |
| The Shortlist (`/best/crm-software`) | App shell · H1 category · a one-sentence verdict in a quote bar naming the brand ChatGPT lists first, then the runners-up · meta (asked via ChatGPT · date · 7 products · confidence dots) · landscape · "In short" bullets · ranking table with tiers (Leaders, Best value, Enterprise, Rising) · how the field breaks down · how to choose · what AI is unsure about · FAQ · related · CTA asking whether your tool is on AI's shortlist | Has an "AI Pick badge" page, a likely backlink engine. |
| Trakkr Data (`/data`, `/data/rankings`) | App shell with dataset nav and counts (Rankings 9.2K, Citations 313K, Content 1.5K, Models 8, Queries 11.5K, Crawlers 700K, Web adoption 834K, AI traffic 4.1K) · KPIs · most-recommended brands bars · biggest movers · FAQ · CTA. Entity pages: facts, top items, methodology, public JSON feed | Leaderboard table: rank, brand, sector, score bar, 24h, 7d, mentions, industries; Table/Chart toggle. |
| AI Recommends (`/ai-recommends/*`) | "UNSUPPORTED · REPORT WITHDRAWN" badge · no direct answer · an evidence-status table · what is missing · what happens next · correction history (18 Aug 2026) · CTA to track the query with your own evidence | A rare public retreat from thin programmatic pages. |
| Fix guide (`/fix/*`) | Back to "Problem Guides" · PROBLEM & FIX tag · severity chip (HIGH) + time-to-fix chip · a TL;DR box with "quickest fix" and "most common cause" · diagnosis · how to confirm · causes · solutions · quick wins · FAQ | Problem-phrased URLs (e.g. ai-doesnt-know-my-brand-exists). |
| Article (`/article/*`, 1,316) | Guide tag · question H1 with a green "?" · dek · read time, updated date, author · an "IN THIS GUIDE" numbered grid TOC · numbered sections with labels | Same blueprint system as the core site. |
| Glossary term | Definition · deep dive · why it matters · examples · misconceptions · key takeaways · related terms · CTA · FAQ | 178 terms. |
| Locale (`/de` etc.) | Simple header · breadcrumb · eyebrow · a very large H1 (78px) · two buttons (analyse my brand / see prices) · a "verified facts" side panel (updated date, country, language) · stat row · what AI visibility measures · resources · FAQ · CTA → `/start?source=localized_de_home` | Six pages per language, not a full translation. |

### Demo page (`/demo`, 2,478px, ~480 words)

An H1 about seeing your brand the way AI search does + a sub offering two ways to start + model logos → a split card. Left: **Start free · Recommended** (14-day trial, full features; ticks for all 8 models, live in about 10 minutes, no call and no sales pitch; `Start free →`). Right: **Book a demo** (30 minutes live, aimed at agencies and multi-brand teams; a form with work email, company website and role chips One brand / Agency / Enterprise / Exploring; `Continue →`; "30-minute call · no commitment") → `[01] TRUSTED BY BRANDS AND AGENCIES / Live platform data` (Futuro quote + 4 live counters) → `[02] COMMON QUESTIONS / Before you start` (5 FAQs: is it really free, do I need a demo, trial or demo, what happens on the call, how many models + "Still unsure? Start free") → closing with both buttons. What works: the "Demo" nav item quietly pushes self-serve.

### Other notable pages

- `/switch`: a two-beat H1 (quoted in §7). A current-tool dropdown → `Bring my prompts`; a "what comes with you" table; export steps for Profound, Peec AI, Scrunch, OtterlyAI, Promptwatch, Semrush and Ahrefs Brand Radar; 4 steps; advice to give the trial a fair test.
- `/mcp`: `Add to Claude` / `Add to ChatGPT`, example prompt chips, a public MCP endpoint that needs no account.
- `/open-source` ("Live Workspace"): Trakkr's own crawler analytics for trakkr.ai, open read-only. They dogfood in public.
- `/about`: a company facts table "reviewed 25 September 2026" (founded 2025 by Mack Grenfell, London, independent and bootstrapped).
- `/roadmap`: a vote board with 6 planned features.
- `/changelog`: 75 entries.
- Also `/security`, `/status`, and `/partners` (one partner, Visum Labs).

## 7. Copywriting system

| Formula | Pattern | Examples (paraphrased unless quoted) |
|---|---|---|
| Contrast / reframe | "Don't just X — Y" · "Not X. Y." · "X, not Y" | Hero control (§5); a grey kicker saying other tools stop at a dashboard, then "Trakkr gives you a playbook."; the three "X, not Y" column heads in Why Trakkr |
| Two-beat fragments | Two short sentences, the second one lands | Pricing H1 "One price. Every AI model." · Agent "Investigates first. Then answers." · Switch H1 "Keep your prompts. Find your next platform." |
| Ritual / ownership | Put the reader in a daily moment | Features dashboard "The screen you'll open every morning." · Agencies "Your brand, their dashboard." |
| Stat-led | Big number + plain claim + inline source | 72% of shoppers ask AI first (source line under it) |
| Verb-first feature heads | Track / Understand / Improve | where AI sends buyers → which sources shape answers → gaps turned into actions |
| Fear close | "Your competitors are already …" | rivals act on a plan while you watch a number; competitors are already optimising |
| Story headline | "How [customer] became [result] in [niche]" | Futuro story |
| Honest method line | Say exactly what the tool does | Site Grader sub "Every finding linked to the evidence."; the Rank Tracker names its model and says "no web search" |

- **Sub-headline pattern:** 1–2 sentences, 15–30 words, often a tricolon of verbs (track → see why → fix). One idea per line, no buzzword stacking.
- **Kicker + H2:** a small grey sentence sits above many H2s and sets up the bold line (for example, one-line lead-ins about head-to-head data, going beyond visibility, or a pitch nobody can argue with).
- **Eyebrows and section tags:** small-caps green eyebrows (FOR AGENCIES, TRACK, UNDERSTAND, IMPROVE) and a `[0N] NAME / subtitle` row on every section (e.g. `[04] EVIDENCE / Method and public proof`).
- **Punctuation as brand:** almost every headline ends with a green full stop; question headlines end with a green "?".
- **CTA labels and frequency:** the global `Get started` appears in the header on every page, plus hero, closing and footer (3 in-body uses on the homepage). Context labels for the same `/start` action: `Start free trial`, `Start with Growth`, `Start free`, `Check visibility`, `Get visibility report`, `Start my report`, `Scan`, `Run audit`. Secondary: `Book a demo` / `Book Demo`, `Talk to sales`. Text links are verbs (`Explore tracking`, `See how it works`, `Start improving`, `See how actions work`, `Connect Analytics`, `Compare features`, `Use my existing prompts`, `See what transfers`). About 9 labels lead to one action: each fits its page, but together they are inconsistent.
- **Microcopy under CTAs:** `14-day free trial · Cancel anytime`, `Setup in 5 minutes`, `Free · No signup · About 60 seconds`, `No signup · Local analysers never upload files`, `$0 today`, `Card required for the trial.`
- **Tone:** confident, plain, slightly contrarian, never cute. Spelling mixes British ("analyse") and US ("optimize").
- **Jargon level:** the headlines are plain English. Bodies use AEO/GEO, citations, crawlers, JSON-LD, MCP and share of voice freely; the glossary carries the definitions.
- **Feature naming:** plain nouns (Citations, Perception, Competitors, Automations, Agent, Actions, Research, Content hub, Reports, Page audit), each with a one-line benefit in the menu ("See what AI reads about you").
- **Proof claims and how they are backed:**
  - The **72% stat** has an inline source.
  - The **open-results cards** carry sample size, date window, a limitation and a method link. This is the best-backed claim type.
  - **Platform counters** (26k brands, 100M prompts, 3.4M citations, 3.8M competitors) are live numbers with no method link. They also disagree with other pages (9.2K brands ranked on `/data`; 19M citations tracked on `/data` vs 48.4M citation appearances on the homepage; "five models" on `/features` vs 8 everywhere else).
  - **Testimonials:** 7 named people with photos and titles. One of them (Visum Labs) is also the listed agency partner.
  - **One deep case study** with full methodology.
  - The **logo strip** (Nike, Spotify, Walmart, Dropbox, FT) has no stories or links.
  - **Mock dashboards** use real brands and a revenue panel ($12,847) with no "example" label that we could find in the page text or the landing code on 1 Oct. The August teardown recorded such a label, so it seems to have gone.

## 8. UI design system

| Token | Value |
|---|---|
| Page / surfaces | `#ffffff` page; subtle `#f8f8f7`; grey-50 `#fafaf9`; grey-100 `#f5f5f4` |
| Borders | default `#e7e5e4` (warm grey-200); 1px hairlines everywhere |
| Text | primary `#1c1917`, secondary `#57534e`, tertiary `#78716c` (warm "stone" greys, not cool) |
| Accent | green `#0e9373`, hover `#0c7a60`, subtle `#e4f6f2`, green-100 `#c8ede5`; `theme-color` `#0e9373` |
| Status | negative `#ef4444` / `#dc2626`, warning `#f59e0b` (severity chips); AI-model logos keep their own colours |
| Fonts | Inter (weights 350–700) for everything; JetBrains Mono for numbers, `[01]` indices, code and dates; Source Serif 4 and Newsreader are loaded for editorial pages |
| Hero H1 | 22 / 26 / 32px (mobile / tablet / desktop), weight 600, tracking −0.025em, line-height 1.2 |
| Section H2 | 26–28px, 600, −0.02em, line-height 1.25 |
| Inner-page H1 | features 44px, agencies 42px, blog 48px, about 56px, customer story ~57px at weight 550, locale 78px |
| Body / UI | body 15–16px; UI text 13px; labels 10–12px uppercase with wide tracking. Type tokens: hero 56, stat 28, metric 24, page 20, section 16, ui 14, body 13, caption 12, data 11, label 10 |
| Radius | 4px default (buttons, inputs); tokens 6 / 8 / 12 / 16px; grid cells are square |
| Shadows | very soft: card `0 1px 3px #0000000a`; md `0 2px 8px #0000000a, 0 4px 16px #00000005`; overlay `0 4px 16px -4px #00000014` |
| Easing | spring `cubic-bezier(.34,1.56,.64,1)`, smooth `cubic-bezier(.16,1,.3,1)` |

- **Layout and density:** a 1,120px centred container framed by 1px vertical rails (160px gutters at 1440), with mobile side gutters of about 16px. Each section opens with a bordered label row: green mono `[0N]` in the left gutter, small-caps name, and a right-aligned "/ subtitle". Inside, content sits in 2–4 column grids split by hairlines. There is lots of air between sections (80–130px) but the UI mockups are dense. Dot-grid backgrounds sit behind visuals.
- **Buttons:** primary buttons are soft (mint background, green text) and turn solid green with white text on hover. Secondary buttons are white with a border. No gradients or glows.
- **Imagery:** no stock photos. A custom isometric mint line-illustration set (menus, tools, blog, docs), coded product UI, the 8 AI-model logos as a recurring "coverage" row, green halftone art (`/start`, customer story), testimonial avatars, greyscale customer logos.
- **Animation:** count-up stats; two marquee rows going opposite ways; live ticker feeds; an auto-playing agent chat; a code diff going from "Applying changes…" to "All changes applied"; charts that draw in; reveal on scroll; an animated illustration with a Pause button. The CSS has 133 keyframes, with `prefers-reduced-motion` handled in 10 places.
- **Icons:** thin line icons in the UI, isometric icons in the menus.
- **Premium signals:** restraint (one accent, hairlines, small type), precision (mono numbers, dated method notes), product realism (live-looking data), one consistent illustration set, a status dot, 11 languages, and a single element (the hero dashboard) breaking the grid.

## 9. Conversion and trust

- **Where CTAs repeat:** `Get started` in the header on every page. The domain input appears in the hero and the closing band on home, features and about, in the hero on agencies and the free tools, and at the end of the blog, comparisons, glossary, AI-recommends and the customer story. Comparison pages add a sticky bottom bar. Pricing has three card CTAs + a closing band. The Demo nav item forks to "Start free (recommended)" or "Book a demo".
- **Value-before-signup funnel (seen from outside):**
  1. Hero domain → `/start?domain=…&from=landing` (+ experiment params).
  2. `/start` is a split screen: a minimal form on the left (a short heading promising your AI ranking, a disabled button reading `Enter a domain to continue`, `14-day free trial · $0 today · cancel anytime.`, `Schedule a call`); on the right, a halftone panel with a quote card.
  3. Per the 27/29 Sep notes: analysing → "myself or a client?" → confirm brand and competitors → a **real teaser** (AI didn't cite you in N buyer searches + a site finding) → email (Google or magic link) → topics and prompts → market → trial timeline → card → dashboard.
  4. Hero variants that promise a first finding before signup exist but get 0% traffic on 1 Oct.
- **Demo vs trial vs free tool:** the trial is the default and is marked "Recommended". The demo is framed for agencies and multi-brand teams. Enterprise means `Talk to sales`. The free tools are the top of the funnel and need no signup: Site Grader (~60 s), Rank Tracker (gpt-4o-mini, no web search), AEO Checker (7 live checks, cached 24 h), Query Scanner (read-only Search Console connect), in-browser analysers for share of voice, GA4 referrals and crawler logs ("never upload files"), llms.txt generator, Visibility Index, AI Search Traffic Index, Profound pricing calculator, ChatGPT Ads hints.
- **Lead magnets:** the free tools, public datasets and leaderboards, 12 research studies, the bias index, prompt banks, RFP templates, the switching guide, the public MCP, an "AI Pick badge" for brands.
- **Trust elements:** method and limit notes with dates; a correction history on withdrawn pages; named testimonials with photos; one deep case study; competitor tables that say when not to buy Trakkr; security and status pages; roadmap and changelog; a named founder (JSON-LD, author pages, About facts); "independent and bootstrapped"; card requirements disclosed in fine print.
- **Friction points:**
  - A card is required for the trial (stated in small print, softened with "$0 today").
  - An email gate after the teaser.
  - No free plan, and a $100 minimum.
  - About 9 CTA labels for one action.
  - Very long pages (the comparison page is 12,559px).
  - Mock data with real brands can read as real.
  - Counters that disagree.
  - A heavy JS bundle, offset by prerendered HTML.

## 10. 80/20 for ReachRadar

Copy or adapt these (all fit a solo founder, the locked dark theme, static marketing pages and our claim boundary):

1. **Make the domain box the one action, and repeat it at the end of every template.** Put `ScanForm` into the shared `PageCTA` on every marketing and tool page. Keep the current trust line (`Free, no card · About 2 minutes · Every source linked`) only while it stays true. Add three small things Trakkr does well:
   - a favicon preview as the user types;
   - a disabled button that says what to do ("Enter a website to scan");
   - a "See a sample first" chip that opens `/report/demo` (fictional brand).

   Our real edge is that Trakkr asks for a card after its teaser, while ReachRadar gives the whole scan with no account. Say that plainly next to the input. *Effort: S.*
2. **Add an "Evidence / method" section with limits and dates.** This is Trakkr's strongest trust block, and it is cheap to copy honestly:
   - three steps: the questions we ask → what we record (answer, sources, position) → what we do not claim;
   - then 1–3 "open results" cards, each with what it counts, sample size, date and a one-line limit, linking to `/research`.

   Here our claim boundary becomes a selling point: state once, calmly and with a date, that ReachRadar runs its own AI model with live web search and does not read the ChatGPT app. Use only numbers we already have. *Effort: S–M.*
3. **Adopt the blueprint section system, in dark.** Mono `[01]` gutter index, small-caps section name on the left, "/ subtitle" on the right, hairline rails around a ~1,120px container, a grey kicker line above each H2, one accent full stop per headline. It is static CSS (fits our performance rules) and gives every page a "precise instrument" feel. Keep our big 72px hero: Trakkr's 32px hero works for a brand people already know, not for a new one. *Effort: S.*
4. **Show each capability as a small coded fragment, labelled "Sample · fictional brand".** Trakkr's fragments: a rank table with deltas, answer text with numbered citation chips + a "sources behind the answer" list, an action card sorted by impact, a code diff marked "fix applied". `ProductShowcase` already streams an answer with sources. Add 2–3 fragments for Scan → Fix → Prove: a sources list, a ranked fix list, a before/after line. One-shot animation, safe under reduced motion, and always labelled (Trakkr's are not). *Effort: M.*
5. **Build the proof-story template now; publish only with real data.** The Futuro structure maps one-to-one onto our Scan → Fix → Prove loop:
   - 3 metrics with date windows;
   - a chapter bar (result / work / breakthrough / impact);
   - a dated work log;
   - an annotated chart with fix markers;
   - a "how we measured" box.

   Case #0 can be our own site, dogfooding like Trakkr's read-only "Live Workspace": scan reachradar, ship llms.txt and schema fixes, rescan, and show the dated before/after with our engine's limits. *Effort: M.*
6. **Give the free tools Trakkr's hub and page format.**
   - Hub card: illustration, category tag, status badge (Start here / New), a one-line job, a verb CTA.
   - Tool page: an H1 that says what you will see, a one-line promise, the input with `Free · No signup · ~N seconds`, example chips (famous domains → a pre-run sample), a "what it checks" table, a short FAQ and the closing scan CTA.
   - Name the method in the subhead, the way their Rank Tracker names its model.

   We already have 4 tools under `/tools/*`, so this is a layout pass, not new features. *Effort: S–M.*
7. **Add a "Demo" fork for agencies, then an honest compare table.** Like Trakkr's `/demo`, make self-serve the recommended path and the call second. Our version: "Scan free (recommended)" vs "Ask for a done-with-you check for one client". That is the manual first-user offer in MARKETING_CONTEXT §2, so the page also works as the outreach landing page. Later, one `/compare` page with a dated table (price, engines, what's measured, trial terms, "avoid if"), sources linked and a "last checked" date. Trakkr's pricing-page alternatives table is the model. *Effort: S, then M.*

Do **not** copy:

1. **Mass programmatic pages.** Trakkr has ~16,000 mostly generated URLs, and its "AI Recommends" family (~2,500 URLs) now shows "report withdrawn" stubs dated 18 Aug 2026 because the records failed its own evidence standard. For a solo founder with a simulated engine, thin generated pages risk Google's scaled-content penalties and break our honesty rule. Write a few deep pages and our own research instead.
2. **Unlabelled demo data with real brands, unlinked logos and stacked counters.** Nike/Adidas dashboards, a "$12,847" AI revenue panel and a Nike/Spotify/Walmart/Dropbox/FT strip with no stories behind it, plus counters that disagree (8 vs 5 models; 26k brands tracked vs 9.2k ranked; 48.4M vs 19M citations). This breaks our rules: demos must be fictional and labelled, and volume claims must come only from our own counted data (the 500+ scans threshold).
3. **The card-gated trial and early A/B testing.** Trakkr wants a card after the teaser and runs a 5-variant hero test. Our no-account, no-card scan is the differentiator. A card wall before we have users would cut the few we get, and a hero A/B test needs thousands of visits a week to read. Revisit once traffic exists.

---

_Pages probed or fetched (1 Oct 2026): home (desktop, mobile, mobile menu), pricing, features, trakkr-for/agencies, startups, enterprise, customers/futuro, about, demo, start (first screen only), blog + one post, free-tools + ai-site-grader, ai-rank-tracker, aeo-checker, ai-query-scanner, ai-share-of-voice, compare/profound-vs-trakkr, alternatives/profound-alternatives, reviews/profound-review, best/crm-software, data, data/rankings, ai-recommends (8 samples), ai-analysis, ai-visibility, prompts, article, fix, glossary, resources, guides, research, switch, mcp, open-source, roadmap, changelog, security, status, partners, integrations, de (locale), robots.txt, llms.txt._
