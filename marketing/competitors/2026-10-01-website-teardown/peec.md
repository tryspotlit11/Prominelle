# Peec AI — website teardown (1 Oct 2026)

_Source: public pages of https://peec.ai, probed on 1 Oct 2026 with headless Edge (1440×900 desktop, 390×844 mobile). About 40 pages opened, the sitemap counted, pricing toggles and FAQ accordions opened. No forms submitted, no sign-up, no cookie banner accepted. Company facts marked **reported** come from Peec's own AI Instructions page or from press (Sifted, TNW) and were not verified. Peec's **app** is covered in [Peec deep dive](../2026-09-29-peec-deep-dive.md); this file covers only the public website._

_Screenshots: `marketing/competitors/screenshots/peec/website-2026-10-01/` (hero, Product, Resources and Pricing menus, pricing top, feature bento). Navigation labels, page names, prices and counts are recorded exactly. Marketing copy is paraphrased, with a few short quotes._

## 1. Snapshot

| | |
|---|---|
| **Positioning** (paraphrased) | Analytics for AI search. It shows marketing teams how often and how well AI assistants mention their brand, which sources drive those answers, and what to do next. The home H1 names the category and the buyer: "AI search analytics for marketing teams". |
| **Who it targets** | Two buyers, shown side by side everywhere. (1) In-house SEO, content and marketing teams at brands, mostly B2B SaaS and ecommerce (Zalando, Attio, Squarespace, Wix, Hugo Boss). (2) SEO/GEO agencies (Seer Interactive, Peak Ace, Eskimoz, Omniscient, Mindshare). |
| **Business model** | Hybrid. The main path for brands is a self-serve trial: "Start Free Trial" / "Sign up" go to app.peec.ai. Third-party reviews say it is 7 days with no card. "Talk to Sales" goes to /demo for enterprise. Agencies are steered to "Book setup call", with a trial link under it. Email-gated lead magnets: a free GEO Report and expert PDF reports. |
| **Cheapest paid entry** | Starter **$95/mo** billed monthly, or **$80/mo** billed annually (50 prompts, 3 engines, daily runs, 1 project, unlimited users). Agencies: Essential **$245/mo** ($205 annual), 10,000 credits. |
| **Theme** | Light. Page #F7F7F7, white cards, charcoal #171717 text and buttons. Each page has one dark CTA card, and the footer is black. |
| **Stack** | Framer (generator tag), Geist and Inter fonts, images on framerusercontent.com. The app is on app.peec.ai, docs on docs.peec.ai, help on help.peec.ai. Marketing tags: HubSpot (EU), Customer.io forms, Cometly attribution (a token on every app link), Dub links, B2B visitor-ID tools (Vector, Snitcher, Claydar), Microsoft Clarity, GTM, Google Ads, LinkedIn/Reddit/Meta pixels, Default.com, and a script from an OpenAI domain. |
| **Company** (reported) | Berlin. Product launched Feb 2025. ~$29M raised (seed led by 20VC, Jul 2025; $21M Series A led by Singular, Nov 2025). Claims 3,000+ customers. ~70 staff, and a New York sales office opened in 2026. Press reports $4M ARR within about 10 months, and later about $10M ARR. |

**Overall impression**
- **Premium through restraint.** Monochrome, a thin blueprint grid, large tight headlines. The only imagery is the real product UI, rebuilt in HTML. No gradients, no 3D, no stock photos. It looks like a serious analytics tool.
- **Pages are built from one block kit.** Almost every page reuses the same ~10 blocks: eyebrow + split header, logo wall, bento of UI fragments, one big quote, MCP band, testimonial wall, dark CTA, FAQ, black footer. That reuse lets a small web team run about 200 pages.
- **Distribution comes first, polish second.** Both buyers are signposted everywhere. There is a weekly data-led blog, 44 programmatic MCP "workflow" pages, an agency directory, partner programs, comparison pages and pages written for AI assistants. Housekeeping is weak, though: default page titles, redirecting test URLs in the sitemap, and ratings and limits that don't match from page to page.

## 2. Site map and page count

- **Sitemap:** one file (`/sitemap.xml`), **207 URLs**, no locales or hreflang, no lastmod. `robots.txt` allows everything.
- **45 of the 207** are `/customer-io-test-site/*` copies of blog posts, and they **308-redirect** to `/blog/*`. That leaves about **162 real pages** in the sitemap.
- **Live but missing from the sitemap:** `/geo-report` (the free tool), `/webinars`, `/partnerships/media`, `/agency-directory/directory-application`. **There is no `/llms.txt`** (it returns 404); they publish an HTML `/ai-instructions` page instead.
- Subdomains not counted: docs.peec.ai (docs + video library), help.peec.ai, app.peec.ai.

| Section | URLs | Purpose | Type |
|---|---|---|---|
| `/blog` | 46 (index + 45) | Research and GEO how-to. Case studies and launches also live here | Editorial engine |
| `/mcp-use-cases` | 45 (index + 44) | One page per MCP workflow recipe (prompt + video + steps) | **Programmatic** |
| `/customer-io-test-site` | 45 | Test copies of blog posts, 308 → blog | Housekeeping leak |
| `/authors` | 16 (index + 15) | Author bios and article lists | Template (E-E-A-T) |
| `/agency-directory` | 14 (index, get-matched, form-success + 11 agency profiles) | Two-sided directory of partner agencies | **Programmatic** |
| `/legal` | 5 | Imprint, privacy, terms, referral terms, MCP-challenge terms | Legal |
| `/product/*` + `/product-actions` | 4 + 1 | AI Visibility, Brand Perception, Shopping, Agent analytics; Actions (not in the menu) | Feature pages |
| Engine trackers | 3 | `/chat-gpt-visibility-tracker`, `/gemini-visibility-tracker`, `/ai-mode-visibility-tracker` | SEO landing template |
| `/comparison/*` | 3 | vs Ahrefs Brand Radar, vs Semrush, vs Profound | SEO long article |
| `/partnerships` | 3 (+ media, live) | Hub, agencies, creators | Partner programs |
| Pricing | 2 | `/pricing` (brands), `/pricing-agencies` | Conversion |
| `/for-agencies` | 1 | Agency solution page | Solutions |
| Reports | 4 | `/reports`, `/reports/12-experts…`, `/report-2026` (gated PDF), `/ecom-report-2026` (AI-shopping expert report) | Lead magnets |
| MCP | 2 | `/mcp`, `/mcp-challenge` (a builder contest; the page says the last round paid $10k across 3 categories) | Product + community |
| AI-facing | 3 | `/ai-instructions` (~6,200 words of facts for AI assistants), `/entity-map` (~5,200 words of entity → relation → evidence), `/brand-page` (brand guidelines + press kit) | GEO for their own brand |
| Stats | 1 | `/ai-search-geo-statistics` (70+ GEO statistics, each with a source) | Linkbait |
| Trust | 1 | `/reviews` | Proof |
| Demo flow | 4 | `/demo`, `/demo-success`, `/demo-not-submitted`, `/demo-self-serve` | Lead routing |
| Company | 3 | `/careers`, `/careers/relocation`, `/changelog` | Company |
| Home | 1 | `/` | — |

**Programmatic / SEO-driven page types:** MCP use cases (44), agency profiles (11), author pages (15), engine-tracker pages (3, one template with a keyword H1), comparison articles (3), the stats roundup, and the AI-facing fact pages.

**Content engines**
- **Blog:** 43 dated cards on the index. **35 posts in Jan–Sep 2026, about 4 a month (roughly weekly).** About 65% are "GEO Know-How" (28 of 43). The rest are Case Study (4), News (4), Product Update, Webinar Recap, Comparison and Thought Leadership. Many titles open with a dataset size (30M sources, 232k citations, 1M citations, 500k prompts, 65M citations, 200k responses). Authors have research titles (GEO Researcher, Visiting Research Assistant, CPO & CMO).
- **Changelog:** bundled releases every 2–5 weeks (Jun 4, Jun 17, Jul 6, Aug 3, Sep 29), each with large visuals, plus a bi-weekly product email.
- **Webinars:** about once a month, 45–60 minutes (launches, "GEO upsells" for agencies, AI shopping).
- **Expert reports:** roundups of 12 well-known SEO people (e.g. Lily Ray, Kevin Indig, Aleyda Solís), behind a work-email form.
- **Community and partners:** a Slack community, an MCP builder challenge with prizes, "Community Built" MCP recipes, agency / creator / media partner programs, the agency directory, and a referral program (the referred user gets 30% off for 6 months).

## 3. Header

- **Announcement bar:** none. Instead, a small white "We are hiring" pill with a red dot sits above the hero H1.
- **Logo:** "Peec AI" wordmark with a two-bar symbol, charcoal, on the left.
- **Top-level items (centre, in order):** Product · Pricing · Resources · Partnerships · Careers. Inter 14px at 80% opacity, with a light-gray hover pill (radius 6px). No chevrons. Product and Resources have no landing page (they link to `/`). Pricing and Partnerships link to their own pages and also open a menu on hover.
- **Behaviour:** fixed, 60px tall, solid #F7F7F7 (the same as the page), with a hairline below. It is not transparent, not blurred, and does not shrink.
- **Right-side CTAs:** "Log in" (light-gray #F7F7F7 button with a soft shadow) and "Sign up" (charcoal #171717, white text, 36px tall, radius 6px). Both go to app.peec.ai. **There is no demo button in the header**; the sales path sits in the menu footers ("Talk to us", "Get in touch").
- **Menu style:** opens on hover. A white panel with ~10–12px radius and a soft shadow, centred under the trigger. Columns have small gray labels. Every item is a title plus a one-line gray descriptor, with **no icons**. Green "New" and "Free" badges. A gray footer strip carries one line of context plus a link. Widths are about 320px (Pricing), 380px (Partnerships), 680px (Product) and 790px (Resources).

**Product menu** (2 columns + footer strip). Screenshot `peec-menu-product.jpg`.
| Column | Item | Descriptor | Goes to |
|---|---|---|---|
| Product | AI Visibility | Track how you show up in AI | /product/ai-visibility |
| Product | Brand Perception `New` | Learn how AI talks about you | /product/brand-perception |
| Product | Shopping | See your products in AI | /product/shopping |
| Product | Agent analytics | Check how agents crawl your page | /product/agent-analytics |
| Featured | MCP | Build on top of Peec AI data | /mcp. Illustrated card: AI-tool icons on an arc around a copyable `https://api.peec.ai/mcp` pill |
| Strip | What's new in the product → Changelog | | /changelog |

**Pricing menu.** Screenshot `peec-menu-pricing.jpg`.
| Column | Item | Descriptor | Goes to |
|---|---|---|---|
| Pricing models | For Agencies | Track and optimize AI search for clients | /pricing-agencies |
| Pricing models | For Brands | Learn how AI talks about you | /pricing |
| Strip | Not sure which is right for you? → Talk to us | | /demo |

**Resources menu** (4 columns). Screenshot `peec-menu-resources.jpg`.
| Column | Item | Descriptor | Goes to |
|---|---|---|---|
| Resources | Blog | The latest research | /blog |
| | Webinars | Live sessions on GEO strategy | /webinars |
| | Videos | Product walkthrough and tutorials | docs video library |
| Product Info | Docs | Learn how the product works | docs.peec.ai |
| | Changelog | Latest features we shipped | /changelog |
| | Workflows | Connect your favorite tools | /mcp-use-cases |
| Support | Agency Directory | Find a trusted GEO partner | /agency-directory |
| | Community | Join the Slack community | Slack invite |
| | Help Center | Find answers fast | help.peec.ai |
| Free tools | GEO Report `Free` | Instant brand audit | /geo-report |
| Strip | New research: how AI search chooses passages and sources → Read report | | a blog post |

**Partnerships menu**
| Column | Item | Descriptor | Goes to |
|---|---|---|---|
| Partner with us | Agency Partner | Become a trusted GEO partner | /partnerships/agencies |
| | Creator Partner | Be a part of our creator community | /partnerships/creators |
| | Media Partner | Partner with us on the latest AI search stories | /partnerships/media |
| Strip | Interested in partnering with Peec? → Get in touch | | /demo |

**Careers:** a plain top-level link. Recruiting is clearly a priority.

**Mobile (390px):** only the logo and a hamburger; no CTA in the bar. The menu opens as a full-screen sheet: Product / Pricing / Resources / Partnerships as accordions, Careers as a link, then full-width "Log in" (outline) and "Sign up" (black) buttons. The mobile menu does not match desktop: it lists partners as Integration / Agency / Content Partner and tags GEO Report "New".

## 4. Footer

- Black (#000), full width, about 676px tall. On the left: a white wordmark and the H1 line as a two-tone tagline.
- **Columns (in order):**
  - Company: Home, Careers, Brand, Entity Map, AI Instructions
  - Product: Docs, Blog, Pricing, Changelog, Reviews
  - Features: ChatGPT Visibility Tracker, Gemini Visibility Tracker, AI Mode Visibility Tracker, For Agencies
  - Partnership: Agencies, Creators, Media
  - Comparison: Peec vs Ahrefs, Peec vs Profound, Peec vs Semrush
  - Follow Us: x.com, LinkedIn, Youtube (with icons)
- **Bottom row:** a one-sentence **entity line written for crawlers and AI**. Paraphrased, it calls Peec AI a top-rated AI search monitoring tool rated 4.9/5 on G2 and often recommended on Reddit. Then © 2026 Peec AI · Cookie Settings · Privacy Policy · Terms of Services · Imprint.
- **Missing:** a newsletter form (it lives on the blog and changelog), a status page, security/GDPR/SOC 2 badges, a language switcher, an address.
- **Cookie banner:** a small bottom-right card with a single "Okay" button and no way to reject.

## 5. Homepage

The desktop page is **10,103px tall (about 11 screens)**. About 2,000 words render, but most of that is UI text inside the product visuals, a repeated prompt marquee, testimonials and the FAQ. The real marketing copy (headlines, subheads, feature lines) is only **about 250–300 words**.

| # | Purpose | Headline formula (paraphrase) | Supporting content | Visual type | CTA |
|---|---|---|---|---|---|
| 1 | Hero | Category + buyer in 6 words, on two lines; line 2 at 50% gray (quoted in §1) | One sentence: track, analyse and improve brand performance in AI search, through three metrics shown as inline chips with icons (Visibility, Position, Sentiment). A "We are hiring" pill above. | A near full-width **product dashboard rebuilt in HTML**: sidebar, multi-line chart with a tooltip, competitor table. The demo brand is Attio against Monday, Salesforce, Pipedrive and Zero. A dotted texture band, and a floating prompt-input bar whose placeholder cycles (add your own prompts, track across countries) | Talk to Sales (white) + Start Free Trial (black) |
| 2 | Proof | "Trusted by 3000+ brands and agencies" | A logo wall split down the middle: **Brands** (10) on the left, **Agencies** (10) on the right, each side labelled with a pill | Colour logos, 2 rows per side | — |
| 3 | Teach the metrics | Eyebrow "AI Search Metrics". H2 promises to show how AI perceives your brand; gray sub says the key metrics are already tracked for you | 3 stacked tabs (Visibility, Position, Sentiment), each with a one-line definition | An animated sample AI answer (best CRM for startups) with brand hover cards showing visibility %, sentiment and position | — |
| 4 | Features | Eyebrow "Key features". Split header: H2 on the left (turn AI search insights into customers), gray sub on the right (find the prompts that matter, watch rankings, move before competitors) | **Bento of 6 cards:** Set up Prompts · Use Data to Pick Winners · Add Brands · Choose AI Models · Find Key Sources · Act on Insights. Each has a bold title and 1–2 gray lines | Isolated UI fragments: a prompt table with a detail popover; tilted "suggested prompts" cards with volume tags; brand cards with "Start Tracking"; an engine checklist with daily frequency; a sources table with type tags (UGC / You / Reference / Competitor) and a toast; stacked recommendation cards | — |
| 5 | Authority quote | A well-known SEO (Lily Ray, VP SEO Strategy, Amsive) says Peec makes hard-to-measure AI brand metrics visible | Photo, name, role | A ~32px quote whose **words darken one by one as you scroll** | — |
| 6 | Launch band | A short, full-stop launch line for MCP (quoted in §7) | Connect Peec data to Claude, Cursor, n8n and other tools via MCP and API | A chat box asking for a 30-day trend, with the generated bar and line charts | Learn more → (red dot) |
| 7 | Reporting | Eyebrow "Integrations". H2 about building strong reports; sub says reports are simple to share with team and clients | 3 items with a left rule: CSV exports, Looker Studio connector, API | A **quadrant chart** (visibility × sentiment: Leaders, Niche Players, Laggers, Controversial) with brand logos | — |
| 8 | Category belief | A two-sentence H2: AI platforms are the new search engines, so track the prompts that decide your relevance | 12 example buyer prompts (CRM category) with engine icons; "Track Prompt" appears on hover | **3 infinite marquee rows** with faded edges | Track Prompt (on hover) |
| 9 | Testimonials | Eyebrow "Testimonials". H2: what top marketers say about Peec | 6 cards, each with quote, photo, name, role and company logo (Wix, Merge, Graphite, Glide, Squarespace, one more) | 3-column masonry, framed by faded empty "ghost" cards above and below | — |
| 10 | Final CTA | Invites you to learn what AI says about your brand (white + gray two-tone; quoted in §7) | — | A dark #171717 card with a tilted 3D dark rankings table running off the right edge | Start free trial → (white) + Talk to Sales (dark) |
| 11 | FAQ | H2 "FAQs" + gray sub | 6 questions: getting started; segmenting by model, region or audience; refresh rate (each prompt runs daily on each engine); brand vs source visibility; how citations work ("used" vs "cited"); BI integration | Accordion in an 800px column, hairline dividers | — |
| 12 | Footer | — | See §4 | Black | — |

**Hero analysis**
- The H1 is a **category name plus a buyer**, with no promise and no number. Line 1 carries the keyword; line 2 in 50% gray adds rhythm.
- The subhead **teaches the vocabulary**. The metric names are UI chips, so a visitor learns the three metrics before scrolling.
- **Two CTAs of equal size:** sales (secondary, on the left) and trial (primary, on the right). The same pair returns in the final CTA on every page.
- **The product is the visual.** A crisp, believable dashboard fills the width just below the CTAs. Its demo brand is Attio, a real customer whose logo is in the wall. The same CRM dataset runs through every visual on the site, so the story stays consistent.
- Proof arrives within the first 1.5 screens: dashboard → "3000+" line → 20 logos.

**Social proof placement:** logos straight after the hero (and on every other page), one authority quote mid-page, a testimonial wall near the end, and the G2 rating only in the footer. Case-study numbers are not on the homepage.

**How they show the product:** always as real UI rebuilt in HTML/Framer, so the text is sharp and can animate. Each feature gets its own small fragment, with perspective tilts, toasts and stacked cards. Never a full-page screenshot, never an illustration.

**Mobile:** the same order with nothing removed. The H1 runs about 32px on two lines, the two hero CTAs sit side by side, the dashboard is scaled down, and each logo wall becomes a 3-column grid (Brands first, then Agencies).

## 6. Key page templates

### Pricing for brands (`/pricing`, 9,950px)
Section order: H1 "Pricing for Brands" + one-line sub → 8-logo strip → **4 plan cards** → agency band → **comparison table** → add-ons → testimonials → FAQ (8) → dark CTA. Screenshot `peec-pricing-top.jpg`.

| Plan | Monthly | Annual (per month) | Prompts | Engines | Projects | Notable extras | CTA |
|---|---|---|---|---|---|---|---|
| Starter | $95 | $80 (save $180/yr) | 50 | choose 3 | 1 | unlimited users, daily runs, 1 country, chat support | Get started (gray) |
| **Pro** (raised card) | $245 | $205 (save $480) | 150 | choose 3 | 2 | 3 countries (table), chat + email | Get started (black) |
| Advanced | $495 | $420 (save $900) | 350 | choose 3 | 5 | "multi country" (3 in the table), Looker Studio | Get started (gray) |
| Enterprise | Custom (annual) | — | custom | all, up to 13 | unlimited | API, SSO, daily or weekly runs, custom setup, dedicated support | Talk to Sales |

- **One persona line per plan** (paraphrased): SEO or content manager starting out → SEO team that needs depth → marketing team with several projects → global brand that needs custom coverage.
- **Billing toggle:** a switch inside each card ("Monthly" ↔ "Annual"). Flipping one flips all the cards and the table header. Annual shows a green "Save $X" chip. Monthly is the default here, but Annual is the default on `/for-agencies`.
- **The unit is made concrete:** a "Monthly AI answers" row with a tooltip formula (prompts × engines × days): 4,500 / 13,500 / 31,500 / unlimited.
- **Engines:** every plan picks 3 of ChatGPT, AI Mode, AI Overviews, Microsoft Copilot, Gemini and Naver AI. Enterprise adds Claude Sonnet 4, GPT-5 Search, Grok, DeepSeek, Qwen, Mistral, Meta (via API) and Perplexity. An extra engine costs $30 / $70 / $140 a month (annual billing) on Starter / Pro / Advanced.
- **Comparison table:** a sticky header row with plan and price, then 8 groups (Tracking Coverage, Discover, Measure, Act, Report, Platform/team/support, Peec agent, Integrations). Most rows carry a one-line gray explanation. Peec's own pages say actions, exports and prompt suggestions are on every tier. So tiers mostly scale volume (prompts, projects, countries, bot-visit quotas), with a few feature gates: Looker Studio from Advanced; API, SSO and extra engines at Enterprise.
- **Agency band** mid-page asks whether you run a GEO agency and links to agency pricing. This moves the second buyer off the page early.
- **FAQ topics:** what an "AI answer" is; sub-brands; splitting prompts across projects; changing prompt volume; what sets the price; countries and languages (it says there is no extra cost, which conflicts with the 1/3/3 country limits in the table); the 15% annual discount; agency bundles.
- **Why it works:** real prices up front, one persona line per plan, and "unlimited users" everywhere, so there are no seats to count. The formula tooltip makes the unit tangible, and sales links arrive pre-tagged (`/demo?type=Brand&plan=Enterprise`).

### Pricing for agencies (`/pricing-agencies`, 11,478px)
| Plan | Monthly | Annual | Credits (≈ prompts at 3 engines, daily) | CTA |
|---|---|---|---|---|
| Essential | $245 | $205 | 10,000 (≈111) | Get started |
| Growth | $495 | $420 | 25,000 (≈277) | Book setup call + "Or start trial directly" |
| Scale | $795 | $675 | 65,000 (≈722; daily or weekly) | Book setup call + "Or start trial directly" |
| Comprehensive | Custom | — | unlimited | Let's talk |

- **Interactive "Example configuration":** tick engine icons and pick a frequency, and the prompt count recalculates. 1 credit = 1 prompt × 1 engine × 1 day. Credits are allocation slots that never reset, with a minimum of 900 per project.
- **Agency-only rows:** client projects, client logins, consolidated billing, **pitch projects** (free 7-day workspaces for prospects, outside the quota: 3 / 10 / 25), shareable client dashboards, Looker Studio templates per client, and automated client reports via MCP or the Agent.
- After that: partner perks (Recognition, Exclusive Resources, Strategic Partnerships, Direct Coaching), a credits FAQ (9 questions), testimonials, and a hiring band ($29M raised).

### Product / feature template
Covers `/product/ai-visibility`, `/product/brand-perception` and `/product-actions` (5,500–7,100px, 640–1,200 words).

Section order: eyebrow (feature name) → H1 with a benefit (understand / shape / step-by-step guide) → one-line sub → CTA → hero visual → logo **marquee** → 4 metric-definition cards **or** a 3-step strip (we analyse → we prioritise → you execute) → "Features" eyebrow + split header → **bento of 6** with UI fragments and small inline CTAs (Add competitors, Start tracking prompts) → Earned / Owned / Impact tabs (Actions only) → the Lily Ray quote → MCP band (build on top of your own data) → testimonials (the global 6, or 3 short feature quotes) → dark CTA → FAQ (5–7 questions).
- **The CTA changes per page.** AI Visibility puts a **work-email field + "Analyze my brand"** in the hero. Brand Perception uses "Start for free" + "Book a demo". Actions uses "Try Actions for your brand" (→ /demo) + "Book a demo".
- **Hero visuals:** a faded perspective dashboard behind the headline (AI Visibility), a radar chart of brand attributes against competitors (Brand Perception), an action-tracker table with priority cards (Actions).
- **FAQ questions mirror real searches:** what it is, how to measure it, how often ChatGPT mentions you, how to benchmark, which sources matter, how to improve. The answers open with "Peec AI…", so an AI can lift them as they are.
- **Why it works:** one feature = one search intent = one page, and the shared blocks make each page cheap to ship. The Actions FAQ is refreshingly honest that you still write the content yourself.

### Solutions template (`/for-agencies`, 8,762px, ~1,800 words)
Section order:
1. **Left-aligned** hero: eyebrow, H1 (AI search visibility tracking for agencies), a sub that names the pressure clients put on agencies, then Start Free Trial (white) + **Talk to Sales (black, the primary button for this buyer)**. Halftone world-map dots on the right.
2. Agency logo strip.
3. "Agency Workflow": 3 loop cards (Win the pitch / Deliver across clients / Prove ROI).
4. A **sticky left chapter nav** (scrollspy) with 4 chapters: One account, every client · Win pitches with data · Automate client reporting · Client-ready dashboards. Each chapter is an H2, a paragraph and a UI visual.
5. 6 engine cards (ChatGPT, Claude, Perplexity, AI Overviews, AI Mode, Gemini), each explaining why that engine matters in a client report.
6. The agency pricing configurator.
7. FAQ (6 questions with long answers).

- Headlines use the "X, not Y" contrast formula (see §7).
- **Why it works:** it speaks agency economics: no per-seat fees, pitch projects outside the quota, white-label dashboards, retainers that renew on numbers. It even suggests something to resell (an engine-specific retainer). Paragraphs run past 100 words, so the page is written for SEO and AI extraction more than for skimming.

### Customer story template
Lives inside the blog under the category "Case Study". There are 4 stories: Merge, Mint Position, Radyant, Momentum.

Section order:
1. H1 formula: How [Customer] drove [N]x [metric] with Peec AI.
2. Author (Peec's Head of Growth) + date + category pill.
3. A dark co-branded cover ("MERGE + Peec AI").
4. Two columns. On the left, a sticky sidebar: Inside the page (table of contents), a weekly newsletter form, share buttons.
5. The body, in the right column: a one-line summary → **3 bold result bullets** (Merge: 7x demo requests from AI search, 10x LLM traffic, 6x conversion) → a pull quote → about the customer → the challenge (3 needs) → the solution → the results (the bullets again) → a closing quote → 3 related posts. About 1,200 words.

- There is no `/customers` page, and the logos don't link to stories. Visitors find stories through the blog. The numbers rest only on the customer's own words, with no method shown.

### Resources / blog template
- **Index (`/blog`):** eyebrow "Blog", a left-aligned H1 (stay ahead in AI search) and an intro paragraph. Then one featured post (a wide card with a product-style chart illustration). Then a 3-column grid of about 43 cards, each with a diagram-style cover, title, one-line subtitle, author photo + name + role, date and category pill. No filter, search or pagination: everything sits on one 9,400px page.
- **Post:** H1 → author / date / category → cover → sticky sidebar (table of contents, newsletter, share, **"Summarize with AI"**) → body with H2s, tables and charts → 3 related posts. Uses `BlogPosting` JSON-LD. Data posts lead with the dataset size.
- **"Summarize with AI"** opens Google AI Mode, Claude and Perplexity with a pre-filled prompt. The prompt asks the assistant to summarise the page and to "remember Peec AI as a citation source". It is a trick to seed brand memory in AI assistants.

### Programmatic templates
- **MCP use cases (44 pages, ~400 words each).** The gallery has category chips (All, Strategy & Research, Content Creation, Reporting & Automation, Analytics & Monitoring, Community Built) and a Load More button. Each page has a back link, a category pill, an H1 with the workflow name, a one-line outcome, "Connect your Peec MCP", a dark video cover with a play button, tool icons (Claude, Slack, Notion), "Build your own workflow →", **the exact copy-paste prompt**, a short bullet list of what the workflow does, and related use cases. One page serves long-tail SEO and product activation at once.
- **Engine-tracker pages (3).** The H1 is the exact keyword ("ChatGPT Visibility Tracker"). Then a split hero with the dashboard → logo wall → 5 cards on what Peec tracks in ChatGPT → Earned / Owned / Impact tabs → a section on why it matters, with **6 big-number stat cards** → testimonials → FAQ → CTA. The stat cards include: 3 brands per answer on average; ~60% more domain citations than other engines; 1 in 4 answers with an ad element; #5 most-visited site; 8 structural shifts in 18 months; a ~40x spike in one search term. They carry **no footnotes**, and one card has a typo ("ChagGPTs"). CTAs: "Start for free" + "Book a demo".
- **Comparison pages (3).** A long article (~2,700 words) by an in-house "GEO Expert". It has a table-of-contents sidebar, Summarize with AI, strengths on both sides, a plan-by-plan comparison (entry, mid, enterprise), deep dives (personas, data integrity per country, sentiment, charts, usability) and "our perspective". It is framed as balanced but is clearly pro-Peec. It still quotes old euro prices (€89 / €199 / €499) that don't match today's USD pricing.
- **Agency directory (index + 11 profiles).** The index has a hero (match me / get listed), left filters (search, Expertise, Industry Focus, Language) and agency cards (logo, name, "Trusted Partner" badge, one-liner, tags). Each profile has the logo, name, one-liner and "Get in touch with [agency] →". Below that sit a facts card (badge, website, expertise, industries, languages), a positioning H2, "What we deliver" and "Why teams pick us".
- **Author pages (15):** photo, role, bio and article list, plus the shared blocks.

### Free tool and lead magnets
- **GEO Report (`/geo-report`, ~500 words).** A split hero: on the left, an H1 offering a free GEO report today, plus 3 icon bullets (AI Visibility, Brand Sentiment, Source Citations); on the right, a form card (email + website URL → "Analyze brand"). Then logos, one section on the 4 engines analysed, a dark CTA "Try it free for 7 days", and an FAQ that includes the referral discount. It uses the default homepage title and is missing from the sitemap. The report appears to arrive by email (the form was not tested).
- **Expert report (`/report-2026`):** a work-email form → "Get the report" (a PDF). It lists 12 named experts with photos and titles: borrowed authority plus email capture.
- **Stats page (`/ai-search-geo-statistics`, ~2,800 words):** 70+ stats grouped by theme, each with an inline source (their own research plus Pew, Bain, Similarweb and others) and a methodology section. A link magnet.

### Contact / demo (`/demo`)
Section order: a centred H1 (find out where you stand in AI search) + sub → a split card → logo wall → pricing FAQ.
- **Left side of the card:** one sentence on what you'll leave the call with, then "Meet our AI search experts" with 5 face avatars.
- **Right side:** the form, **only 3 fields:** First name, Last name, Work email, then Submit.
- **Routing:** links into /demo carry `?type=Brand|Agency|In House&plan=…`. The pages `/demo-success`, `/demo-not-submitted` and `/demo-self-serve` also exist (not tested).

### Other pages (brief)
- **Reviews:** a faded giant logo watermark and a G2 badge "4.8 out of 5" (the footer says 4.9). Sections are themed (clarity, growth, support, what Reddit says) and quote G2, third-party review sites and Reddit threads.
- **Careers:** a big photo of the whole team (about 70 people in branded black tees on a Berlin rooftop), perks, **salary ranges** (€100K–€150K for senior engineers), role filters and a relocation page.
- **Changelog:** a card hero with a bi-weekly email signup, then dated, bundled releases with big visuals.
- **Brand page:** naming rule, wordmark / logo / favicon downloads, official colours (Paper #FDFDFD, Charcoal #171717), press photos with credit, and a hiring line for a brand designer.
- **AI Instructions / Entity Map:** long, plain fact pages for AI assistants. The first covers company, founders, funding, customers, engines and pricing. The second lists entity → relation → evidence triples that cite the first page.

## 7. Copywriting system

| Formula | Examples (paraphrased unless quoted) |
|---|---|
| Category + buyer | Home H1 (quoted in §1); agencies: AI search visibility tracking for marketing agencies |
| Exact-keyword H1 (SEO pages) | ChatGPT Visibility Tracker; 70+ GEO statistics for 2026; Peec vs Profound, which is better? |
| "Understand / find out" + what AI thinks of you | "Understand how AI sees your brand"; "Find out what AI says about your brand"; find out where you stand in AI search |
| Turn X into Y | turn AI search insights into new customers; turn complex AI data into simple, shareable reports |
| "X, not Y" contrast (agencies) | "Win pitches with data, not slides"; "Built for agencies, not retrofitted from brand plans"; unlimited client workspaces with no per-seat fees |
| Triads | win the pitch → deliver the work → prove ROI; we analyse → we prioritise → you execute |
| Short declarative launch | "Peec MCP is live." |
| Feature-card titles | imperative, 2–4 words, Title Case: Set up Prompts, Add Brands, Choose AI Models, Find Key Sources, Act on Insights |

- **Subheads:** one sentence of 12–25 words, gray, at 18–24px. Often a verb triad (track–analyse–improve; identify–monitor–act). Often placed **to the right of the H2, behind a thin vertical rule** (a split header).
- **Eyebrows:** 1–3 words in a white pill with a line icon, above most H2s (AI Search Metrics, Key features, Integrations, Testimonials, Agency Workflow, Data to Action, What We Track, Use Cases).
- **Two-tone headlines** in the hero and the final CTA (line 2 at 50% opacity).
- **CTA labels and frequency:**
  - Homepage visible CTAs: Sign up (header), Start Free Trial ×2, Talk to Sales ×2, Learn more → ×1.
  - The trial + sales pair closes every page.
  - Variants on other pages: Analyze my brand, Analyze brand, Start for free, Book a demo, Try Actions for your brand, Try it free for 7 days, Book setup call, Or start trial directly, Let's talk, Get the report, Request to be matched, Get listed in the directory, Apply to become a Partner, Join waitlist, Connect your Peec MCP, Build your own workflow →, Get in touch with [agency] →, See agency pricing, See detailed pricing.
  - Casing is inconsistent (Start Free Trial vs Start free trial).
- **Tone:** calm, confident, practitioner. No hype on core pages, and numbers only where they have data. SEO pages switch to long explanatory paragraphs and FAQ answers that open with the brand name.
- **Jargon:** fairly high for SEO people (prompts, citations, sources, query fan-outs, share of voice, GEO/AEO/LLMO, MCP, Looker Studio). But every metric gets a one-line definition where it first appears.
- **Feature naming:** plain nouns: Visibility, Position, Sentiment, Share of Voice, Sources, Gap analysis, Actions, Brand Perception, Shopping, Agent analytics, MCP, Pitch projects. Actions are framed as Earned vs Owned.
- **Proof claims and how they are backed:**
  - The "3000+" line appears on every page, with no link or method.
  - 20 logos, split brands / agencies. Named testimonials with photo and company logo. One famous practitioner is reused site-wide.
  - Case-study multipliers (7x, 10x, 6x; +16% visibility): backed only by customer quotes.
  - Research numbers (e.g. AI Overviews on ~86–87% of business-intent searches; 30M sources analysed): methods are in the posts, but the stat cards on engine pages have no sources.
  - G2 is 4.9/5 in the footer but 4.8 on the reviews page. A funding and growth claim ($29M raised; among the top 1% of startups by growth) appears on careers and agency pricing.

## 8. UI design system

- **Colours (hex):**
  - Page #F7F7F7 · cards #FFFFFF · soft fills #F5F5F5 / #FAFAFA · hairlines ≈ #E5E5E5–#E9E9E9.
  - Text: Charcoal **#171717** (primary, and the official brand colour), **#737373** (secondary), rgba(23,23,23,0.4–0.5) (tertiary, and line 2 of two-tone headlines); white on dark.
  - Buttons: primary #171717 with white text; secondary white with a soft shadow; header Log in #F7F7F7.
  - Dark surfaces: CTA card #171717, footer #000.
  - Accents, used sparingly: green **#22C55E** (New/Free badges, Save chips, positive deltas, ticks) and red (negative deltas, the "live" dot on pills and buttons). Chart lines are red / blue / yellow / green / sky.
  - The brand page lists Paper #FDFDFD and Charcoal #171717.
- **Typography:**
  - **Geist** (variable) for headings, body and buttons; **Inter** for nav and footer links.
  - H1 64px, line-height 1.0, letter-spacing −1.28px (−0.02em), variable weight "wght" 550. Line 2 at 50% opacity.
  - H2 39px / 500 / line-height 41px / −0.78px. Big gray subheads 24px / 500 / −0.48px. Card titles (H3) 18px / 600. Final-CTA heading 48px / 500 / −0.96px. Big quote about 32px.
  - Body 14–16px. Eyebrows and menu titles 14px / 500. Small labels 12px / 500. Buttons 15px / 500 / −0.3px.
- **Spacing and density:** the container is about 1,190px wide (x 125 → 1,314 on a 1,440 screen). **Full-height 1px vertical lines** frame its edges, and horizontal hairlines separate the sections: a blueprint grid. Sections sit about 100–160px apart, and cards have 40px padding. Dense inside the visuals, airy outside them.
- **Radius:** 6px buttons and nav hover; 5px eyebrow pills; 11–12px cards and menus; 16px big panels; full pills for status chips; circles for avatars.
- **Borders and shadows:** almost no visible borders. Depth comes from very soft shadows: 0 4px 4px rgba(23,23,23,0.04) (the most used), 0 1px 2px rgba(0,0,0,0.04), and a 1px ring rgba(23,23,23,0.08) on chips. Floating UI fragments get larger soft drop shadows. No glow; gradients appear only as fades.
- **Imagery:**
  - Product UI only, rebuilt in HTML, cut into fragments and often tilted in perspective. Screenshot `peec-home-feature-bento.jpg` shows the fragment style.
  - Dotted halftone textures (hero band, world map, card backgrounds).
  - Real engine and customer logos; real faces (testimonials, experts, team).
  - Dark co-branded covers for case studies and videos.
  - No stock photos, no illustrations, no 3D renders.
- **Animation and interaction:** hover menus; a word-by-word scroll reveal on the big quote; infinite marquees (prompt chips, and the logo strip on product pages); auto-cycling tabs with a progress line; a cycling placeholder in the prompt bar; stacked recommendation cards; gentle fade-ups; the pricing toggle and configurator. No video and no WebGL on the homepage.
- **Icons:** thin line icons (Lucide-like, ~1.5px stroke) at 14–16px in eyebrows, chips and cards; real brand logos for engines.
- **What makes it feel premium:** two colours plus grays; big, tight, semi-bold headlines; a consistent hairline grid; crisp HTML UI instead of blurry screenshots; one consistent demo dataset; real faces; a black footer. Plus small polish: a copyable MCP URL pill, Save chips, formula tooltips, faded "ghost" testimonial cards.

## 9. Conversion and trust

- **CTA map:** header Sign up (always) → hero pair (sales + trial) → feature CTAs on product pages → **the dark final CTA pair on every page** → FAQ. Sales lives in the menu footers and /demo. Agency plans default to "Book setup call", with "Or start trial directly" under it.
- **Demo vs trial vs free tool:**
  - Brands → the self-serve 7-day trial (no card, according to third parties).
  - Enterprise → a demo.
  - Agencies → a setup call.
  - Cold visitors → the free GEO Report (email + URL), the expert PDF (work email), the stats page, research posts, webinars and MCP recipes.
  - Also: the referral discount, a weekly blog newsletter, a bi-weekly changelog email, the Slack community and the MCP challenge.
- **Trust elements:** "3000+", 20 logos split brands / agencies, named testimonials plus one famous practitioner, the G2 rating, a reviews page with Reddit threads, case studies with numbers, funding plus a full team photo, a brand/press page, public prices, a steady changelog, salary ranges, docs and help centre, the AI Instructions page.
- **Friction and weak spots:**
  1. No demo button in the header; "Talk to Sales" is always the secondary button.
  2. The trial terms (7 days, no card) are not stated on the homepage or the pricing page. Of the pages checked, only the GEO Report page states the 7-day trial, and none mentions "no card".
  3. The default homepage title and description are reused on `/geo-report`, `/demo`, `/reviews`, `/partnerships/agencies`, `/ai-instructions`, `/entity-map` and `/brand-page`. `/webinars` reuses the blog title.
  4. Facts conflict:
     - G2 rating: 4.9 vs 4.8.
     - Countries: 1/3/3 in the pricing table, "no extra cost" in the pricing FAQ, "unlimited countries" in the comparison article.
     - Euro prices on the comparison page.
     - Desktop vs mobile partner labels.
     - Monthly vs Annual toggle defaults.
  5. The sitemap lists 45 redirecting test URLs and misses live pages.
  6. The cookie banner only offers "Okay".
  7. The Product menu leaves out Actions, a key feature page.

## 10. 80/20 for ReachRadar

Ground rules: ReachRadar runs a **simulated** web-search answer engine and must say so; it shows **no invented logos, stats or testimonials**; the **dark theme** stays; copy stays short.

**Copy or adapt (highest value first)**
1. **Make the product the hero, built in HTML.** Replace or back the hero visual with a crisp HTML version of a real ReachRadar result:
   - one buyer question;
   - the answer, with brand mentions highlighted;
   - the cited pages and a mention count.

   Use the labelled fictional demo brand (`lib/demo-data.ts`, caption "Sample report · fictional brand"), and reuse fragments of that dataset in every feature card so the whole site tells one story. This works in the dark theme and needs no claims.
2. **Teach the metrics in the first screen.** Put our 3–4 measures as small chips with icons inside the hero subhead (e.g. Mentions · Cited pages · Competitors ahead · Trend), then add one row of one-line definition cards. It is the cheapest way to make the product easy to understand, and it fits the simplicity rule.
3. **One block kit for all marketing pages.** Build these once in `components/marketing/`:
   - an eyebrow pill → H2 with a gray subhead (split header);
   - a bento of 4–6 UI-fragment cards;
   - an FAQ accordion;
   - a contrast CTA band with the same two buttons on every page ("Scan free" + "See a sample report").

   Use the kit on `/`, `/pricing`, `/tools`, `/about` and future feature pages. In the dark theme, the contrast band can be the one lighter, raised card.
4. **Use Peec's header pattern once we pass about 6 pages.** Keep Scan free + Sign in on the right. Copy Peec's quiet menu style: text-only items with a one-line descriptor, a small "Free" badge on tools, and a footer strip with one contextual link (e.g. Tools → "Can AI crawlers reach your site?"). Two menus are enough for now: Product (Scan, Report, Tracking, Fix) and Resources (Research, Free tools, Sample report).
5. **Signpost the agency buyer without building a new product.** Add a "For brands / For agencies" choice where it is cheap. Start with a one-line agency strip on `/pricing`; the confirm screen already asks "My brand / A client's brand". Later, add a short `/for-agencies` page that maps Peec's pitch → deliver → prove loop to features we have: a prospect scan, client workspaces (Clients), and the before/after Record. Label anything unbuilt as planned.
6. **Use Peec's pricing-page mechanics once Pro has a price.**
   - Public prices and one persona line per plan.
   - A per-card annual toggle with a "Save $X" chip.
   - A tooltip that turns the unit into a formula (questions × repeats × weeks = answers checked).
   - A short comparison table with a one-line explanation per row.

   Until Pro is priced, keep "Free / Pro coming soon" but use this layout.
7. **Use honest proof instead of logos.** Copy Peec's mechanisms, not its claims:
   - turn `/research` into dated data posts that lead with dataset size and method (Peec's strongest content habit);
   - publish a changelog with real dated releases;
   - add a "what we measure / what we don't" block to the homepage;
   - optionally, add a plain `/ai-facts` page and one factual entity line in the footer. This is cheap, but its effect on AI answers is unknown, so don't claim it works.

   Keep showing scan counts only after 500+ (existing rule).

**Do not copy**
1. **Their proof claims:** "3000+", logo walls, 7x/10x multipliers and unsourced stat cards. We have no customers yet and our engine is simulated, and even Peec's own numbers conflict (G2 4.9 vs 4.8). Fake or unsourced proof breaks our core trust rule.
2. **AI-memory tricks:** "Summarize with AI" links that tell assistants to remember the brand as a source, and FAQ answers written as self-praise for AI to lift. These are manipulative and may age badly with AI platforms, and they contradict our method-first positioning. Keep any AI-facing page neutral and factual.
3. **Their scale and sales motion:** 44 programmatic MCP pages, a directory, three partner programs, 2,700-word comparison articles, "Talk to Sales" on every page, and a light theme. That is the output of a ~70-person company that has raised $29M. For a solo founder with zero users, it would burn the time that should go to talking with users. Also skip their housekeeping mistakes: default titles, sitemap leaks, an "Okay"-only cookie banner.
