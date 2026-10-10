# Profound — website teardown (1 Oct 2026)

_Scope: the public marketing site www.tryprofound.com only (not the app). Method: read-only probes in headless Edge at 1440×900 (and 390×844 for mobile) on 1 Oct 2026 across 30+ pages, the public sitemap (645 URLs), page text, computed CSS, response headers, plus Profound's newsroom/blog and third-party sources for funding and G2 (links at the end). Nothing was submitted, no account was created, and the cookie banner was never accepted. Marketing copy is paraphrased; a few short exact phrases are in quotes. Navigation labels, page names, prices, counts and design values are recorded exactly. Screenshots: [`Competitors/profound/website-2026-10-01/`](../../../Competitors/profound/website-2026-10-01/)._

## 1. Snapshot

| Item | Finding |
|---|---|
| Positioning (paraphrased) | An AI marketing platform whose "AI Marketer" (an agent called Aim) uses real AI-search data plus the company's own context to find, draft and measure the work that wins answers in ChatGPT, Perplexity, Claude and Gemini. |
| Shift to note | The site now leads with the agent / AI Marketer story. AI-visibility tracking (their original AEO product) is framed as the data layer underneath. Feature-page title tags still say "#1 AI Search Visibility Platform" and "The Complete AEO Platform". |
| Who it targets | Enterprise brands and large agencies (Fortune 100 logo walls). Roles: AEO/SEO teams, content teams, PR & brand teams, agencies. Industries: travel & hospitality, retail, pharma. |
| Business model | Demo-led enterprise sales ("Get a demo" is the primary CTA on every page), plus a free 7-day self-serve trial ("Get started"), a self-serve agency plan, and many gated lead magnets (free AEO Report, Profound Index, white papers, agent trial). |
| Cheapest paid entry | **Agency Growth, $99/month + add-ons** (agencies only; each full client workspace is +$399/month). Brands have **no public paid plan**: Trial (free, 7 days, 50 prompts daily, 3 engines), then Enterprise (custom). |
| Theme | Dark: pure black (#000) with near-monochrome greys and tiny accent colours. |
| Stack | Next.js (App Router, prerendered) on Vercel behind Cloudflare; Sanity CMS; Mux video; Inter Variable; utility-class CSS (Tailwind-style). The security policy also allows Ashby (jobs), Default.com (demo routing), Spara (chat/SDR), Vector (B2B visitor ID), Sequel (webinars), Unicorn Studio (WebGL), Liveblocks, G2 embeds, Turnstile/reCAPTCHA. |
| Scale signals | $180M Series D at a $1.8B valuation (15 Sep 2026), more than $335M raised in total; the Series D post claims 2,500+ brands; 74 open roles. |

Overall impression:
- **Linear/Vercel-grade restraint.** Black canvas, one font at one heading weight, hairline grid lines used as decoration, small quiet buttons, and real product UI in almost every section. The premium feel comes from discipline, not from effects.
- **A breadth machine.** 645 URLs, a template for every page type, about 11 blog posts a month, monthly webinars, a conference world tour, a community, certification, a podcast and a job board. Every road leads to "Get a demo".
- **Proof everywhere, but not always consistent.** Fortune 100 logos, metric carousels, G2 4.6/5 and SOC 2 appear on many pages, yet the same dataset is described as 1.3B, 1.5B and 2B+ prompts on different pages, and other numbers conflict (see §7).

## 2. Site map and page count

**Total: 645 URLs** in one `sitemap.xml` (472 with `lastmod`). There is **no About page**: the company story is spread over Careers, Design, Newsroom, Brand and AI Instructions.

| Section | URLs | What it is for | Type |
|---|---|---|---|
| `/blog` | 209 | 207 posts + index + 1 `.md` file. Product launches ("Introducing …") are 57% of dated posts, research 20%, company 12%. About 20 more posts are in the sitemap but **hidden from the blog index**: "best X tools" lists and competitor reviews (Peec AI, Scrunch, AirOps, Writesonic, AthenaHQ, Semrush, Ahrefs Brand Radar, Surfer, SE Visible), some with negative slugs | Content engine + hidden SEO layer |
| `/careers` | 75 | 74 job pages (Ashby) + culture page | Programmatic |
| `/agent-templates` | 59 | 58 ready-made agents in 5 categories, each with "Try Agent" | Programmatic SEO + product-led |
| `/integrations` | 47 | 46 "[Tool] + Profound" pages in 9 categories | Programmatic SEO |
| `/articles` | 42 | SEO articles: 14 "Profound vs X" comparisons, "best X" lists, how to rank in ChatGPT / Gemini / AI Mode, what is AEO / llms.txt | SEO |
| `/webinars` | 32 | Index + 31 webinars: a monthly "Shipped by Profound" product webinar plus topic sessions (3 upcoming, 27 past on the index) | Content engine |
| `/customers` | 22 | 21 case studies + index | Proof |
| `/newsroom` | 21 | Press releases (partners, G2, funding) | PR |
| `/partners` | 21 | Agency partner directory: 19 profiles + index + apply form | Channel |
| `/features` | 20 | Index + 7 product pages (Answer Engine Insights, Prompt Volumes, Agent Analytics, Agents, Shopping, Context Manager, Aim) + 12 sub-feature keyword pages (prompt tracking, query fan-out, competitors, sentiment, citations, FactCheck, AEO dashboard, crawlability, benchmarking, research reports, content creation, content optimization) | Product + SEO |
| `/reports-guides` | 14 | 13 gated white papers / reports + index | Lead magnets |
| `/events` | 11 | Event pages (Cannes, DMEXCO, Shoptalk, NYC Marathon, partner kickoff…) | Field marketing |
| `/profound-black-friday-index` | 10 | Index + 9 category leaderboards (electronics, appliances, TV & monitors, shoes, wearables, furniture, beauty, fitness & sports, toys) with "Claim Brand" | Programmatic data pages |
| `/podcasts` | 10 | Index + 9 episodes of "The Marketing Engineer" podcast | Content engine |
| `/legal` | 9 | Privacy, MSA, DPA, SLA, cookie, support policy (+2 old versions) | Legal |
| `/zeroclick` | 9 | Zero Click conference hub + 8 city pages | Events |
| `/aeo-guide` | 7 | Guide hub + 6 chapters | Pillar content |
| `/solutions` | 7 | 4 team pages (AEO Teams, Content Teams, PR & Brand Teams, Agencies) + 3 industries (Travel & Hospitality, Retail, Pharma) | Solutions |
| `/engineering` | 3 | Engineering blog | Recruiting / credibility |
| Single pages | 17 | Home, Pricing, Enterprise, Contact sales, Partner demo, Partner inquiry, AEO Report, Profound Index, Research hub, Community, Marketing Engineer manifesto, Try Agents, Brand, Design, AI Instructions, Vulnerability reporting, one 2025 shopping report | Core + lead magnets |

**Programmatic / SEO-driven types:** integrations (46), agent templates (58), job posts (74), comparisons (14), sub-feature keyword pages (12), Black Friday leaderboards (9), partner profiles (19), Zero Click city pages (8), AEO guide chapters (6). Roughly 250 of the 645 URLs come from templates. On top of that sits a bottom-of-funnel SEO layer: 14 "Profound vs X" articles plus about 20 hidden blog posts (best-X lists, competitor reviews), so the human-facing blog stays focused on product news and research while search still finds the comparison content.

**Content engines:**
- **Blog cadence:** 181 dated posts on the index since June 2024; 100 of them in Jan–Sep 2026 (about 11 per month; 13 in September 2026). Categories: Product 103, Research 37, Company 22, Technology 14, AI 3, Blueprints 2. Product-launch posts double as SEO and as visible momentum.
- **Research:** a Research hub (filters: Answer Engines / Industry verticals), 13 white papers (about 2 per month recently, including a Portuguese report on Brazil) and a periodic "Profound Index Report".
- **Webinars:** a monthly "Shipped by Profound" changelog webinar plus topic sessions (45–60 min).
- **Events:** the Zero Click conference (London 22 Oct, Sydney 27 Oct, Singapore 29 Oct 2026; New York and San Francisco recordings "unlocked"), plus trade-show pages.
- **Category creation:** a "Marketing Engineer" manifesto, a community (hackathon in San Francisco on 3 Oct with $40k in prizes; ambassador programme "coming soon"), Profound University certification (AEO and Marketing Engineer), a podcast, and an external job board (marketingengineer.jobs).
- **Support sites:** help center, developer docs (API) and a status page, all linked from the site.
- **LLM-facing pages:** `/ai-instructions` is a canonical fact sheet for AI assistants (founders, funding, customers, products, method, plus a section telling AI models how to describe Profound). It says it was last updated in June 2026 and is already stale (old funding total and customer count).
- **Correction to the brief:** the sitemap holds only **one** `.md` URL (`/blog/ai-shopping-journey-2025.md`, a 2025 report served as `text/markdown`). Blog posts do **not** have `.md` copies (they return 404). `robots.txt` allows `/llms.txt`, but `/llms.txt` returns 404.

## 3. Header

Screens: [home-hero.jpg](../../../Competitors/profound/website-2026-10-01/home-hero.jpg), [menu-platform.jpg](../../../Competitors/profound/website-2026-10-01/menu-platform.jpg), [menu-resources.jpg](../../../Competitors/profound/website-2026-10-01/menu-resources.jpg), [menu-solutions.jpg](../../../Competitors/profound/website-2026-10-01/menu-solutions.jpg).

| Part | Finding |
|---|---|
| Announcement bar | Sits **under** the nav row, full width, 47px tall. An orange tag (#FF5100, white text, 6px radius) reading "Zero Click World Tour", then a white line inviting people to the London, Sydney and Singapore stops, with an arrow, linking to `/zeroclick`. On mobile the tag is dropped and only the line shows. |
| Logo | Icon + "Profound" wordmark, left. |
| Top-level items (in order) | **Platform ▾ · Resources ▾ · Solutions ▾ · Customers · Pricing · Careers** (centred, 14px, weight 500, grey #828282; the current page turns white). |
| Right side | **Log in** (text button, white) → `platform.tryprofound.com/welcome`; **Get a Demo** (white fill, near-black text, 8px radius, 14px/500, 32px tall) → `/contact-sales`. |
| Behaviour | Sticky on every page: a 56px bar, black at 85% opacity with an 8px backdrop blur and a 1px #232323 bottom line. The announcement bar sticks with it (about 103px in total). Not transparent over the hero. Content width 1056px. |
| Menu look | Opens on hover. The trigger gets a dark pill (#2C2C2C) and a small notch points up from the panel. The panel is a black card with a 1px border and 8px radius, placed under its trigger (not full width): Platform about 810px wide, Resources and Solutions about 1000px. Each item is a white title (about 15px) over a smaller grey description; column headings are small grey labels. |

**Platform menu** (2 columns + featured card; items have monochrome line icons in dark rounded squares)

| Column | Item | Description |
|---|---|---|
| Monitor | Answer Engine Insights | Monitor how AI talks about you |
| | Prompt Volumes | Discover what millions of people ask AI |
| | Shopping | Track product placement in AI |
| | Agent Analytics | See how AI uses your website |
| AI Marketer | Agents | Automate your marketing workflows |
| | Context Manager | Power your Agents with trusted context |
| Featured card | AI Marketer | Your brand's superintelligent teammate (the card carries a mini product screenshot of an "opportunity" card) |

**Resources menu** (3 columns + featured banner; text only, no icons)

| Column | Item | Description |
|---|---|---|
| Discover | AEO Report | Your brand's custom AEO analysis |
| | Profound Index | The most visible brands in AI Search |
| | AEO Guide | Complete guide to Answer Engine Optimization |
| | Events | Meet us in-person |
| | Webinars | Live and on-demand |
| | Research hub | Latest research and insights |
| | Blog | News and updates |
| | Reports and guides | In-depth white papers |
| | Newsroom | Press releases and news coverage |
| Marketing Engineer | Marketing Engineer manifesto | A new marketing discipline appears |
| | Profound Community | The home for Marketing Engineers |
| | Become a Marketing Engineer | Get Marketing Engineer certified (external university site) |
| | Podcast | Interviews with leading practitioners |
| | Marketing Engineer Job Board | Roles for Marketing Engineers (external site) |
| Get Started | Profound University | Become AEO Certified (external) |
| | Agent templates | Ready to use Agents to start fast |
| | Integrations | Connect your stack to Profound |
| | Help Center | Guides and troubleshooting (external) |
| | Developer Docs | Build on the Profound API (external) |
| Featured | Zero Click 26 World Tour | Event banner with dotted-pattern art |

**Solutions menu** (3 columns, no featured card, no icons)

| Column | Item | Description |
|---|---|---|
| For Teams | AEO Teams | Increase AI Search visibility |
| | Content Teams | Create AI-optimized content |
| | PR & Brand Teams | Shape AI conversations |
| Partners | Agencies | Profound for agency partners |
| | Profound Partners | Connect with verified Profound Partners |
| | Become a Partner | Apply to become a Profound Partner |
| Industries | Travel & Hospitality | Win AI Search in travel |
| | Retail | Win AI Search in retail |
| | Pharmaceuticals | Win AI Search in pharma |

That is 36 menu destinations, each with a 3–6 word description that starts with a verb or a short noun phrase. Column headings group by job (Monitor vs AI Marketer; Discover / Marketing Engineer / Get Started; For Teams / Partners / Industries).

**Mobile (390px):** the header becomes logo + white "Get a Demo" pill + hamburger. The menu opens as a full-screen black overlay with a close (X): Platform / Resources / Solutions as accordions, then Customers, Pricing and Careers as large plain links. (The cookie banner covered the bottom of the overlay in our run, so where Log in sits inside the mobile menu was not seen.)

## 4. Footer

| Area | Content (in order) |
|---|---|
| Left | Logo; lower down, a green status badge "All services are online" (green dot) → `status.tryprofound.com` |
| Platform | Aim, Agents, Prompt Volumes, Agent Analytics, Answer Engine Insights, Shopping |
| Resources | Articles, Events, Webinars, Help Center, Customers, Blog, Brand Assets, Engineering Blog, AEO Report, Integrations |
| Company | Enterprise, Pricing, Careers, Newsroom, Contact us (mailto), Media (mailto), Vulnerability Reporting, AI Instructions, Legal ▾ (expands to privacy, MSA, supplemental terms, cookie policy, DPA, SLA, support policy) |
| Solutions | AEO Teams, Content Teams, PR & Brand Teams, Agencies |
| Data | Profound Index, Research Hub |
| Social | Twitter (X), LinkedIn (with icons) |
| Bottom row | "© 2026 Profound" on the left, "All rights reserved." on the right |

Layout: a logo column plus a 3×2 grid of link columns; white 14px headings, grey links, lots of black space. Extras: the live status badge and the "AI Instructions" link. **Not in the footer:** a newsletter (it lives on blog, research and report pages), security badges (SOC 2 lives in page content), a language switcher, an address. Just above the footer, almost every page repeats a centred final CTA band (headline + one line + Get a demo / Get started).

## 5. Homepage

Desktop height 13,283px (about 15 screens), mobile 15,233px, about 1,085 words, 25 visible headings.

| # | Purpose | Headline formula (paraphrase) | Supporting content | Visual type | CTA |
|---|---|---|---|---|---|
| 1 | Hero | Category + destination: "The AI marketing platform to win in [engine]", with the engine logo and name rotating | One sentence (26 words): do more with an AI Marketer trained on what consumers ask AI, what AI cites, and your team's private context | Black with a soft radial glow and faint star specks | Get a demo (white) + Get started (dark grey) |
| 2 | Product demo | Screen-reader heading only (see the AI Marketer at work) | Full-width app window for a fictional brand (Wrenfield, e-bikes): the real sidebar (AI Marketer, Projects, Context Manager, Agents, Sheets, Documents, Recents); a chat streams an answer with a live "Working 4s" timer that spots a topic, cites prompt volumes and builds an agent. Clicking a Recent (AEO content / Paid ads campaign / Landing page) switches the scenario | Live HTML product replica (not a video) | — |
| 3 | Logo strip | Short label about powering marketing teams + "Meet our customers →" | 6 logos in bordered cells (Estée Lauder, RBC, Monster, Walmart, Ramp, Comcast; 13 logos loaded in total) | Logo grid | Meet our customers |
| 4 | Problem | Pain statement: AI search has created more work than marketers can handle | Pinned scroll section: the words un-blur one by one while a canvas network of source logos (Wikipedia, Reddit, YouTube, LinkedIn, GitHub, X…) grows around them | Scroll story + canvas | — |
| 5 | Solution | "Your [icon] AI Marketer makes it possible"; sub: it finds the work worth doing, drafts it, and asks you to approve | 7 pill tabs by function (AEO/SEO, Content, Social, Growth, PR and Comms, Product Marketing, Brand). Each tab = an outcome line, 3 short sentences and a chat panel (for example, it rewrites nine losing pages and stages them as drafts, with a page list and a Publish button) | Tabbed product mock | — |
| 6 | Data layer | Opens with "Underpinned by…": the data behind the agent | 3 blocks: what people ask AI (prompt-volume query tree), what AI says back (visibility-by-engine bar chart), live brand context (Company / Audience / Competitor context cards) | Product UI fragments | See Prompt Volumes · See Answer Engine Insights · See Context Manager |
| 7 | Customer proof | Opens with "Engineered for…": built for marketers with high standards | Carousel of tall photo/video cards, one big metric each: 50%, 30%, 100x, 7x, 16 competitors passed | Cinematic customer portraits | View story (×4) |
| 8 | Feedback loop | Opens with "Reinforced by…": the agent learns from results | Carousel of 5 cards: Agent Analytics (bot-visit lines), Benchmarking (percentile gauge), FactCheck (inaccurate-claim card), Sentiment, Shopping | Data-viz cards | See [feature] (×5) |
| 9 | Enterprise | Proof as headline: enterprise features "trusted by a third of the Fortune 100" | Command Center carousel (agent runs, power-user leaderboard), an RBAC/SCIM/SOC 2 tile, a "200+ Integrations" tile | UI + abstract icons | Explore Command Center · Explore enterprise security · Browse integrations |
| 10 | Research authority | Opens with "Backed by…": research and data science | Folder-tab switcher (Popular / Answer Engines / Industry verticals) over 3 paper-style cards with generative noise art | Skeuomorphic paper cards | See All |
| 11 | Final CTA | Restates the category: the frontier platform to win AI search; sub: reach consumers who use AI to discover brands | — | Centred, plain | Get a demo + Get started |

**Hero analysis**
- **Length:** 8 fixed words + 1 rotating slot; a 26-word subline; 2 small CTAs. The H1 is 48px, the same size as every section H2 on the homepage: the hero stands out through position, the rotating logo line and empty space, not through a bigger font.
- **Verbs:** "win" in the headline, "multiply" in the subline. The promise is an outcome in a named place.
- **Engine names:** ChatGPT → Perplexity → Claude → Gemini, each with its official logo glyph, swapping about every 3 seconds. Screen readers get the fixed words "AI search platforms".
- **Product vs illustration:** real product, rebuilt in HTML with a fictional brand. Screen-reader text labels it as an animated demo whose other controls are illustrative. No illustration and no 3D object.

**Social proof placement:** logos directly under the demo (screen 2), a metric carousel in the middle, the Fortune 100 headline near the end, and a research section as authority. There is no G2 badge and no quote testimonial on the homepage.

**How they show the product:** every section carries a slice of real UI (chat, query tree, charts, gauges, tables, leaderboards) with believable fictional data. The product is the hero visual from top to bottom.

**Mobile:** same order. H1 drops to 36px, the demo window stays (cropped), the logo grid becomes 2 columns, and the header collapses to logo + Get a Demo + hamburger.

## 6. Key page templates

### Pricing (`/pricing`)
Screen: [pricing-top.jpg](../../../Competitors/profound/website-2026-10-01/pricing-top.jpg). 6,805px, about 540 words.

1. Hero "Meet your AI Marketer" + one line; a segmented toggle **For brands | For agencies** (no monthly/annual toggle).
2. Two plan cards for brands:

| Plan | Price | For | Includes | CTA |
|---|---|---|---|---|
| Trial | Free | Companies that want to try before a demo | Limited AI Marketer credits; 50 prompts run daily for 7 days; ChatGPT, Gemini, Google AI Overviews | Get Started → app sign-up |
| Enterprise | Custom (tailored packages) | Companies running AI search insights and agents at scale | AI Marketer credits for the whole team; tailored prompt plan; up to 9 engines; dedicated support; SSO/SAML + SOC 2 | Get a Demo |

3. Logo strip (WHOOP, Clay, U.S. Bank, Mejuri).
4. Comparison table with a sticky header row (plan names, prices, CTAs) and grouped rows, some with dotted-underline tooltips:
   - **AI Marketer:** credits (limited / custom), Agents (yes / yes), Context Manager (yes / yes), Opportunities (limited / unlimited), Projects (no / yes), Profound Sheets (yes / yes).
   - **Answer Engine Insights:** prompts (50 / custom), frequency (daily for 7 days / daily), engines (3 / 9: ChatGPT, Perplexity, Google AI Mode, Gemini, Microsoft Copilot, DeepSeek, Claude, Google AI Overviews, Exa Search), languages (1 / custom), regions (1 / custom), ChatGPT Shopping (no / yes).
   - **Agent Analytics:** domains (unlimited / unlimited), integrations (Akamai, AWS, Cloudflare, Fastly, Google Analytics, Google Cloud Platform, Netlify, Vercel, WordPress).
   - **Prompt Volumes:** searches (5 / custom).
   - **Data:** history (none / all time), exports (none / CSV, JSON), API (none / yes).
   - **Organization:** seats (unlimited / unlimited), support (none / email, dedicated Slack, a dedicated specialist with a 24-hour SLA), SSO (no / yes).
5. One testimonial (a Statsig marketing lead says they tried the others and Profound felt like the deepest tool).
6. FAQ with 11 questions: scope beyond AI search, how visibility is measured, prompt customization (the Trial gets an industry prompt set it cannot edit), limits, Trial vs Enterprise, setup time (answered as "Instant"), agent credits, overage options (overage billing or pause), usage tracking.

**For agencies tab** (hero about flexible plans for every agency size):

| Plan | Price | Key terms |
|---|---|---|
| Agency Growth | **$99/month + add-ons** | 10 pitch workspaces/month (7-day prospect audits, 25 prompts, ChatGPT / Perplexity / AI Overviews); full client workspace add-on **$399/month** (100 prompts daily, 400 agent credits/month, 4 opportunities/week, Google Analytics integration, all-time history, CSV/JSON exports); **+5 trial workspaces for $199/month**; agency mode; consolidated billing; 5 agency seats; email support; no API, no SSO |
| Agency Enterprise | Custom | Tailored client and trial workspaces, a dedicated agency partner, go-to-market support, premium Slack support |

**Why it works:** only two choices per audience; the free path removes risk while the table makes Enterprise look like the real plan; credits are explained in plain FAQ language; the only public price targets agencies, who become a self-serve channel (pitch workspaces are a prospecting tool). **Gated:** anything past 7 days, more engines, languages and regions, prompt editing, exports, API, history, Shopping, Projects, support and SSO.

### Product / feature page (`/features/answer-engine-insights`, `/features/aim`)
Screen: [feature-page-hero.jpg](../../../Competitors/profound/website-2026-10-01/feature-page-hero.jpg). About 10,800px and 900–1,200 words each.

Classic product template (Answer Engine Insights):
1. Sticky secondary nav listing the product family (Answer Engine Insights · Prompt Tracking · Query Fanout · Benchmarking · Sentiment Tracking & Analysis · Citation Tracking & Analysis · FactCheck →).
2. Left-aligned hero: a coloured eyebrow with the product icon (AEI = mint #08FFB6), an H1 at 56px with very tight tracking, a one-line sub, Get a Demo (in the product accent colour) + Get Started.
3. A 4-step tab strip (track presence / analyse responses / uncover citations / check accuracy) with a progress line that drives one large dashboard screenshot below.
4. Logo strip.
5. Spotlight on one sub-feature (FactCheck) with a tilted 3D chart card.
6. A 2×3 bento grid of capabilities, each with a monochrome micro-visual (glowing line chart, sentiment radar, blurred list with one sharp item, claim vs ground-truth cards, bars with engine icons).
7. A sticky split section: headline on the left, 3 stacked differentiators on the right (daily runs because answers vary; answers captured from the consumer browser rather than the API; content optimization).
8. An engine logo stack (ChatGPT, Perplexity, Claude, Gemini, Google AI Overviews, Copilot, DeepSeek).
9. Security 2×2 (SOC 2 Type II, SSO, RBAC, automated backups) with abstract 3D icons.
10. FAQ (10), related blog posts, 2 case studies, final CTA.

Flagship variant (Aim): a centred hero ("Meet your AI Marketer"), CTAs "Try Aim" + "Get a Demo", a row of integration app icons feeding the Aim logo, and a fanned stack of "opportunity" cards; a large quote; then numbered monospace labels [01] Identify → [02] Plan → [03] Execute → [04] Measure → [05] Co-work, each with a product mock; FAQ (6).

Sub-feature keyword pages (12, for example the page titled "Comprehensive Prompt Tracking Tool for AI Search Performance"): a keyword H1, a breadcrumb (Features / Answer Engine Insights / Prompt Tracking Tool), 4 capability tabs, logos, a sticky split list, a "4.6 / 5 on G2" block with review cards that link to G2, 2 case studies, related reading, 8 FAQs (including whether it is easy to use and hard to set up), final CTA. Built to rank for "[feature] tool" searches.

**Why it works:** one reusable skeleton (eyebrow → H1 → CTAs → product proof → bento → differentiators → security → FAQ → stories) makes 20 pages feel like one product, and the product accent colour is the only colour on each page.

### Solutions
- **By role** (`/solutions/aeo-teams`, 5,869px, only about 300 words): a centred hero with an eyebrow (Profound for AEO Teams), a 5-word H1 ("Show up in Answer Engines"), a one-line sub about the shift from blue links to AI answers, **Get Started** (white) + Contact us (self-serve leads here); logo strip; 3 outcome columns with micro-visuals (more mentions / more citations / more share of voice); one testimonial (Xero's head of SEO); 3 product modules with UI (Agent Analytics, Prompt Volumes, AEO-optimized content); one case-study card (Statsig, full visibility in under 2 hours); a final CTA band ("Get your brand mentioned by ChatGPT", with the ChatGPT logo in the headline).
- **By industry** (`/solutions/retail`, about 390 words): an H1 about the customer's customer (getting recommended to shoppers); a hero with retail-specific product UI (a visibility chart + an AI Marketer task list such as refreshing best-seller pages or pitching a gift guide); an **inline gated white-paper form** (first name, last name, work email, company); a retail logo strip (Wayfair, Walmart, Estée Lauder, Carvana, Mejuri); 4 product modules re-worded for retail (2B+ shopper prompts, AI Shopping placement, sources, AI Marketer); a **second gated form** for an industry leaderboard report with a heatmap preview; final CTA.
- **Why it works:** very little copy, every block shows product, the same modules are re-labelled per audience, and industry pages double as lead capture.

### Customer story
- **Index** (`/customers`, 21 stories): an H1 calling customers visionary teams, a sub claiming 25,000+ marketers in 90+ countries; a logo marquee (Clay, Ramp, Notion, LinkedIn, Docusign, Kayak, Cursor); a video carousel with big metrics; short quote cards with portraits; an "impact so far" row with 3 big numbers (235,000+ agents built, 120,000+ hours saved, 4x more referrals); an "All stories" grid filterable by **Industry** and **Size** (logo tile + metric title + tags such as "Finance · Mid-market"); G2-style review quotes; final CTA.
- **Story** (`/customers/ramp`, about 770 words): back link; an H1 built as "How [company] grew [metric] [N]x in [area]"; a lede with before → after numbers and a time frame (3.2% → 22.2% visibility in one month); a 3D render of the customer's own product as hero art (a Ramp card); a sticky left column with Company size, Industry and a "Ready to get started?" Get a Demo button; a right column with Key Results (pull quote), The Opportunity, The Solution, The Results, The Outcome; then more stories.
- **Why it works:** a number in every title, the same 5-part story every time, and a demo CTA that follows the reader down the page.

### Resources / blog
- **Blog index:** eyebrow, H1 (news and updates about Profound), RSS link; 2 large featured posts; category pills (All posts, Company, AI, Research, Technology, Blueprints, Product); **text-only cards** (author avatars, date / category, title, 2-line excerpt, no thumbnails); a newsletter box (email only).
- **Post:** back link; date / category; big H1; author with a role (for example "Founding Marketing Engineer"); a sticky table of contents on the left; one readable text column with blue inline links; FAQ at the end; one inline demo link. The "best AEO platforms" post ranks Profound #1 of 19, with Peec, Otterly and others below it.
- **Research hub:** a featured study with a pull statistic, filters, and cards that open blog posts. **Reports & guides:** 13 white papers behind an email form. **AEO Guide:** a hub with 6 chapter cards and two named authors.
- **Hidden SEO posts:** listicles and competitor reviews use the same post template but are left out of the index and category feeds; they are reachable from search and the sitemap only.
- **Why it works:** text-only cards are fast, calm and cheap to produce; named authors with job titles add credibility; every post ends with FAQ blocks that answer engines can lift.

### Programmatic templates
- **Integration page** (about 250 words): back link; an H1 built as "[Tool] + Profound: [one benefit sentence]"; a connector visual (two app tiles joined by a glowing line); a side card (logo, domain, category, Connect); an Overview (how it works, key benefits); "You might also like" (2); final CTA. **Index:** featured integrations, a sticky left search + 9 categories with counts (Ads 2, Application Development 1, Content Delivery Network 8, Content Management System 10, Lifecycle Marketing 3, Marketing Intelligence 5, Productivity Tools 10, Web Analytics 3, Web Search 4), 2-column cards, a G2 partner quote, and a "Suggest integrations" form.
- **Agent template page** (about 190 words): back link; date / category; H1 = template name; one paragraph on what it does; Try Agent; a node icon; an "Agent node overview" (for example LLM, Get Sitemap). **Index:** 4 featured, left categories (Content Creation 15, Research 18, Content Optimization 14, Reporting & Monitoring 7, Outreach & Distribution 4), "Load more".
- **Comparison page** (`/articles/profound-vs-peec-ai`, about 3,800 words; 14 such pages: Adobe, Ahrefs, AirOps, AthenaHQ, Bluefish, BrightEdge, Conductor, Evertune, Otterly, Peec AI, Rankability, Scrunch, Semrush, Writesonic): the page title asks which AEO platform is right for your brand; a VS logo hero; one H2 per dimension ("Profound vs. X: [dimension]") with a short H3 for each side (the rival gets a polite but limiting summary, Profound gets the strength); a final verdict; FAQs that plant doubts (for example whether the rival is SOC 2 compliant). Same author as the listicles.
- **Leaderboard page** (`/profound-black-friday-index/electronics`): a left card (brand, category, rank #1, website, "Is this your brand? Get started now" + **Claim Brand**), a right chart (visibility score with engine / region / date filters) and a full ranking table. A data page that turns a brand's curiosity into a sign-up.
- **Why it works:** each template is thin (190–250 words) but structured, cross-linked, and ends in a CTA; the directory layout (search + category counts) makes 46–58 items feel like a big ecosystem.

### Demo / contact page (`/contact-sales`)
Two columns. Left: an eyebrow (Contact sales), the H1 "Talk to our Sales team", one line, 2 checkmarks (a platform demo and a custom report of your brand's visibility), and a large Ramp quote. Right: a form card titled "How can we help?" with Full name, Work email, Company, Company size, "How did you hear about Profound?" (required free text), a "We're an agency" checkbox, Send message, and a sales-email fallback. A logo strip sits below. No calendar embed is visible before submitting (Default.com is allowed in the security policy, so routing or scheduling probably happens after submit — not verified). **Why it works:** the promised custom visibility report turns a sales call into a deliverable, and the big customer quote sits right next to the form.

## 7. Copywriting system

**Headline formulas**

| Formula | Paraphrased example |
|---|---|
| Category + named destination | AI marketing platform to win in ChatGPT / Perplexity / Claude / Gemini (rotating) |
| Personify the product | Meet your AI Marketer; your AI Marketer makes it possible |
| Past-participle section openers (one rhythm) | Underpinned by the right context · Engineered for high standards · Reinforced by every data point · Backed by research |
| Proof as headline | Enterprise features trusted by a third of the Fortune 100 |
| Verb + object feature lines | Know what people ask AI · Understand what AI says back · Prove impact on AI traffic · Verify AI claims |
| Pain statement | AI search has created far more work for marketers |
| Outcome for the buyer's buyer (industry pages) | Get recommended by AI to shoppers |
| Case study | How [brand] grew [metric] [N]x in [area] |
| SEO keyword-first | [Feature] tool for AI search performance; [Tool] + Profound: [benefit] |

- **Sub-headlines:** one sentence of 8–26 words that explains the mechanism, often as a list of three (research, write, report; what people ask, what AI cites, your context).
- **CTA labels and frequency:** primary "Get a demo" / "Get a Demo" (in the header on every page + hero + final band; 3–5 per page, with mixed capitalisation); secondary "Get started" (to the free trial). Solution pages flip to Get Started + Contact us. In-section links: "See [feature]" (8 on the homepage), "Explore [feature]", "Learn more about [feature]", "View story" / "Read story". Lead magnets use first-person outcome labels: "Analyze my brand", "Get my industry report", "Download white paper", "Try a Profound Agent", "Try Aim", "Claim Brand". Sign-up and pricing CTA links carry placement-specific UTM tags (homepage-hero, homepage-footer, pricing-cta, pricing-trial-cta); the header and homepage demo links do not.
- **Tone:** confident, elite and future-facing ("frontier", "superintelligent teammate"). Short sentences, no exclamation marks, no emojis.
- **Jargon level:** medium-high (AEO, Answer Engines, citations, query fan-out, share of voice, credits, RBAC/SCIM). They coin and own terms: Marketing Engineer, AI Marketer, Citation Decay, Parrot Problem, Zero Click.
- **Feature naming:** capitalised, descriptive product nouns that double as nav labels (Answer Engine Insights, Prompt Volumes, Agent Analytics, Context Manager, Command Center, FactCheck, Sheets, Projects), plus one short brand name for the agent (Aim). Grouped as Monitor vs AI Marketer.

**Proof claims and how they back them**

| Claim | Where | Backing shown |
|---|---|---|
| A third of the Fortune 100 | Home, Series D post | Logo strips |
| 2,500+ brands / 700+ enterprise brands / 25,000+ marketers in 90+ countries | Series D post / AI Instructions (June) / Customers | None on the page; numbers differ by page and date |
| 235,000+ agents built, 120,000+ hours saved, 4x more referrals | Customers | No method shown |
| 7x (Ramp, 3.2% → 22.2% in one month), 300% referral traffic (Plaid), 100x revenue for one client (GR0), and more | Case studies | Named customer + quote |
| 4.6 / 5 on G2, #1 for AEO | Features and sub-feature pages | Review cards linking to G2 |
| 1B+ citations, 30B+ crawler visits and 10M+ prompts analysed daily | Enterprise | None |
| Answers captured from the consumer browser, not the API | AEI, AEO Report, AI Instructions | Explained as their method |
| Size of the real-prompt dataset | Home "billions", Features 1.3B+, Profound Index 1.5B+, Retail 2B+, AI Instructions "hundreds of millions" | Inconsistent |
| 200+ integrations | Home | The directory lists 46 |

**Observed inconsistency (1 Oct):** the homepage card gives Plaid a 50% visibility gain, while the customers grid gives that 50% headline to MongoDB and a 300% referral-traffic headline to Plaid. This is probably a copy mix-up. Lesson: many numbers need one source of truth.

## 8. UI design system

| Token | Value (computed on 1 Oct) |
|---|---|
| Page background | #000000 |
| Surfaces | #0D0D0D, #131313, #141414 (cards); #1A1A1C, #242426, #252525 (raised) |
| Secondary button / active pill | #333333 / #2C2C2C |
| Hairline border | 1px solid #232323 (dashed #232323 for layout guide lines); some cards use a 1px ring shadow (#333) instead of a border |
| Text | Primary #EDF2F5 (cool off-white, used for headings and key text), #FAFAFA / #FFFFFF for some titles, secondary #9F9F9F, muted/nav #828282, dim #505050; body paragraphs at 60% opacity of #EDF2F5 |
| Accents (rare) | Announcement orange #FF5100; AEI mint #08FFB6 (eyebrow, CTA, positive deltas); blues #4B8DF8 / #3569FA (charts, heatmaps) and a blue Profound Index eyebrow; red #FF2323 (negative deltas, wrong claims); purple #BB3EFF (minor UI details) |
| Font | Inter Variable only (system fallbacks); monospace only for step labels such as [01] on the Aim page |
| H1 | Home and pricing 48px / 56px line, weight 500, -1.08px (about -0.02em); product pages 56px / 64px, weight 500, -2.94px (about -0.05em, the tightest on the site); mobile 36px / 40px |
| H2 | Homepage: every section H2 is also 48px / 56px, weight 500, -1.08px (one size for H1 and H2). Product and pricing pages: 40px for a spotlight block, 24px / 32px for section titles, 16px for card titles. Never bold (plan names use 600) |
| Type scale | Only about six sizes site-wide: 56 · 48 · 40 · 24 · 16–18 · 12–14px, all Inter, weight 500 for headings and 400 for body |
| Body | 16px base; hero and section subs 18px / 24px; feature-card text 16px / 24px; nav and buttons 14px / 500; small labels 12px |
| Buttons | 32px tall, 6px × 12px padding, 8px radius, 14px / 500; primary white with #222 text, secondary #333 with off-white text, ghost for Log in |
| Radius | 8px dominant (buttons, inputs, cards, menus); 4–6px for chips and badges; 12–16px for big panels and the app window; full pill for tab chips and filters |
| Shadows | Almost none. Depth comes from 1px lines, background steps, an inset 8% white top highlight on chips, and blur around a focused item |
| Grid and spacing | A 1056px container framed by vertical dashed lines that mark a visible 4-column grid (264px columns); full-width 1px rules between sections; 100–160px empty "spacer rows" that keep the grid lines; about 24px card padding; about 1,000px per homepage section |

- **Imagery:** real product UI rebuilt in HTML (sharp and animated), monochrome abstract micro-visuals, official engine logos, customer logos in bordered cells, cinematic customer video portraits, 3D renders for case studies and enterprise icons (isometric cubes, a shield, a toggle), and generative noise art on research "paper" cards. No stock photos, no cartoon illustration, no mascots.
- **Animation and interaction:** the rotating engine word with its logo; a streaming chat with a live "Working Ns" timer; a pinned scroll story with a word-by-word blur reveal over a canvas network; tab strips with progress bars; carousels with small square arrow buttons; hover mega menus; a sticky sub-nav and sticky split sections; blurred-to-sharp focus effects. No GSAP, Lenis or three.js globals were detected (one canvas on the homepage), and the CSS has 14 `prefers-reduced-motion` rules.
- **Iconography:** thin monochrome line icons in dark rounded squares; brand-colour logos only for engines and integrations.
- **Performance and accessibility:** pages are prerendered and cached at the edge (Vercel + Cloudflare); in our run (cookies not accepted) only first-party scripts loaded; there is a skip link, screen-reader text for the demo and the rotating word, and "(opens in a new tab)" labels.
- **Premium signals:** restraint (one font, one heading weight, a near-monochrome palette), small quiet buttons, the grid as visible architecture, real product in every section, one consistent template system across 600+ pages, cinematic customer video, and a public "Design at Profound" page (the CTO is a design engineer, and design and taste are stated core values).

## 9. Conversion and trust

- **Primary CTA:** Get a demo → 5 required fields + an agency checkbox. It repeats in the sticky header (every page), the hero, the final band (every page), pricing, the case-study sticky sidebar, and inside blog posts.
- **Secondary CTA:** Get started → app sign-up for the free 7-day trial (whether a card is required is unknown; we did not sign up). Shown in the hero, the final band and pricing.
- **Demo vs trial vs free tool:** demo first, trial second, free tools as lead magnets:
  - AEO Report: URL first (enter website → "Analyze my brand"); promises visibility, citations, sentiment and content-AEO insights across ChatGPT, Perplexity and Google AI Overviews, with a sample report preview on the right. Whether it then asks for an email, and how fast the report arrives, is unknown.
  - Profound Index: work email → an industry leaderboard (50+ industries, refreshed weekly).
  - Try a Profound Agent: work email.
  - Industry white papers (4-field form), Black Friday leaderboards ("Claim Brand"), webinars, events, newsletter, certification, community.
- **Trust elements:** logo strips on almost every page; metric case studies and customer video; G2 4.6/5 with review cards (third-party summaries cite 4.5/5 from 1,100+ reviews and G2 Leader status); SOC 2 Type II, SSO (SAML/OIDC), RBAC/SCIM, backups; a live status page in the footer; analyst mentions in blog posts (a Gartner 2026 vendor-innovations report, a Gartner Market Guide for answer-engine visibility tools, a Forrester AEO landscape); a "Featured in" press row on Enterprise; investor logos on Careers; a vulnerability-reporting page. The cookie banner is a bottom-right card with Accept all / Reject all / Customize as equal-weight buttons.
- **Friction points:** no public paid plan for brands (trial → sales); a 5-field demo form with a required free-text question; several work-email gates; heavy jargon; a 15-screen homepage that leads with the agent story rather than the core question of how visible a brand is; a trial limited to 3 engines with fixed prompts; inconsistent numbers that a careful buyer may notice.

## 10. 80/20 for ReachRadar

Ground rules from our context: the dark theme is locked, marketing pages stay static, no Lenis or global GSAP, three.js only in the homepage hero. ReachRadar runs a **simulated** web-search answer engine, so the site must never show fake logos, stats or testimonials, or ChatGPT/Perplexity logos as data sources.

**Copy or adapt (highest value first)**

| # | What | How, at our scale | Effort |
|---|---|---|---|
| 1 | Their visual system | A 1056–1120px container with a hairline frame and dashed 4-column guide lines; #000 background; 1px #232323 lines; Inter (variable) headings at weight 500, one 48px size for the H1 and section H2s with slight negative tracking (about -0.02em), and only about six type sizes in total; small 32px buttons (white primary, #333 secondary); 8px radius; colour only for data (one green for up, one red for down). CSS only, and it fits our static pages. | S |
| 2 | Header pattern | Sticky 56px bar, black at 85% + 8px blur, hairline bottom line. Keep it to Product ▾, Free tools ▾, Research, Pricing + Sign in + Scan free (white). Each menu item = title + a 3–6 word verb description; the Product menu gets one featured card with a mini screenshot of the sample report. Use the announcement slot under the bar only for real news. | S–M |
| 3 | A hero demo you can click | Our product window already streams a sample answer. Add 2–3 clickable sample questions (like their "Recents"), keep the cited pages visible, add a visible "Sample brand · simulated answer" chip and screen-reader text. Rotate buyer questions or categories in the H1, never engine logos. | M |
| 4 | URL-first scan block | Reuse the AEO Report layout: left = short H1 + URL field + "Scan free" + a 4-item checklist of what you will see; right = a preview of the real report (sample brand). Use it on `/scan` and as the final CTA band on every page, the way they repeat their final band. | S |
| 5 | Section rhythm and copy formulas | Cut the homepage to 6–7 sections: hero + demo → a one-line problem (CSS word reveal) → [01] Scan [02] See sources [03] Fix [04] Prove → 3 verb + object benefit cards with "See X" links → a "How we get answers" honesty block → free tools / research → final CTA. One-sentence subs under 20 words; one CTA casing everywhere. | S copy, M layout |
| 6 | Reusable page templates | Build 3 templates once: tool page (back link, keyword + benefit H1, side card, how it works, FAQ, related tools, final band), article (date / category, author with role, sticky table of contents, FAQ), directory (left search + category counts, 2-column cards). This is how they run 600+ pages without design drift. | M |
| 7 | One data-led programmatic page type (later) | Once we have enough scans (our 500+ rule), publish category leaderboards from our own simulated answers, each showing method, date and sample size, plus "Is this your brand? Track it free". This mirrors Profound Index / Black Friday Index honestly. | M–L |

Cheap extras: UTM-tag every CTA by placement (hero, final band, pricing) so we learn what converts; add a status / changelog link in the footer; if we publish an AI facts page or `llms.txt`, keep it accurate and dated (theirs is stale and their `llms.txt` returns 404). That is hygiene with an unproven effect, not a growth lever. If we write comparison pages later, keep them fair, dated and sourced, not like their hidden competitor "review" posts with negative slugs.

**Do not copy**

1. **Proof theatre.** Logo walls, Fortune 100 claims, metric carousels, G2 badges and video testimonials. We have none and must not fake them. Use checkable proof instead: the live sample report, a method page, dated research from our own scans and a public changelog. Never borrow their main technical claim (browser capture rather than API); our honest line is that answers are simulated with live web search.
2. **The demo-first funnel and hidden pricing.** Our edge is a free scan with no friction and plain prices. Their 5-field demo form, work-email gates and price-less brand plans would break our simplicity rule.
3. **Scale-only sprawl and motion.** 645 URLs, a conference world tour, certification, a podcast, a job board, coined jargon, a canvas network and pinned scroll stories need a large team and would break our performance rules. Keep one signature motion moment (the existing hero), CSS reveals elsewhere, and one useful page or post per week.

## Sources

- Profound pages probed on 1 Oct 2026: home, pricing (both tabs), features (+ Answer Engine Insights, Aim, prompt tracking), solutions (AEO Teams, Retail), customers (+ Ramp), blog (+ one post), research, reports-guides, AEO Report, Profound Index, Black Friday Index (electronics), integrations (+ Google Search Console), agent templates (+ one template), Profound vs Peec AI, AEO Guide, contact-sales, enterprise, careers, design, try-agents, webinars, zeroclick, marketing-engineer, community, partners, ai-instructions, robots.txt, sitemap.xml. Raw probe files stayed in the session scratchpad (not saved to the repo).
- Series D: [Profound newsroom](https://www.tryprofound.com/newsroom/profound-raises-usd180m-series-d-at-usd1-8b-valuation-to-build-the-ai-platform-for-marketing-teams), [Profound blog post](https://www.tryprofound.com/blog/series-d), [Bloomberg](https://www.bloomberg.com/news/articles/2026-09-15/profound-hits-1-8-billion-value-to-boost-brands-in-ai-search), [FinSMEs](https://www.finsmes.com/2026/09/profound-raises-180m-in-series-d-funding-at-1-8b-valuation.html).
- G2 rating summaries (third party; some written by competitors): [G2 pricing page](https://www.g2.com/products/profound/pricing), [Trakkr review](https://trakkr.ai/reviews/profound-review), [Vismore review](https://www.vismore.ai/blog/profound-review).
