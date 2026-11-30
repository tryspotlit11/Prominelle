# RadarKit — website teardown (1 Oct 2026)

_Scope: the public website only (radarkit.ai). The app is covered in [RadarKit deep dive](../2026-09-29-radarkit-deep-dive.md). Method: read-only probes in headless Edge at 1440×900 and 390×844 on 1 Oct 2026, page HTML/CSS, the public sitemap, the public WordPress REST counts and `/llms.txt`. Nothing was submitted, signed up for or accepted. Marketing copy is paraphrased; short quotes are marked with quotation marks. Key screenshots: `marketing/competitors/screenshots/radarkit/website-2026-10-01/` (01 hero, 02 mega menu, 03 feature row, 04 pricing, 05 feature-page bento, 06 blog post)._

## 1. Snapshot

| Item | Finding |
|---|---|
| Positioning (paraphrased) | One AI-search platform that tracks your visibility from worldwide down to city level, then puts agents to work to win the answers you are missing. |
| Who it targets | Brands and marketers (SaaS, local businesses, e-commerce), SEO pros and agencies. Plan labels: individuals ($29), advanced users ($79), small teams ($139), global brands and agencies (Enterprise). Client Portal and branded PDF reports are on every plan. |
| Business model | Self-serve subscription with a 7-day trial on every plan. No free plan. Sales-assisted Enterprise through a 15-minute booking call. Affiliate program (20–30% recurring for life). Acquisition by SEO content (91 blog posts), two free llms.txt tools and a free Chrome extension. API and MCP for developers. |
| Cheapest paid entry | **Lite, $29/month**: 2 projects, 15 prompts, refresh every 72 hours, all 6 engines, all agents with small credits. |
| Theme | Light. Warm off-white page (#FCFAF8), one coral accent (#E16540), one near-black band in the middle of the homepage. |
| Stack | Marketing pages: Laravel server-rendered pages behind Cloudflare (XSRF-TOKEN + `radarkit_session` cookies). CSS class names suggest a Webflow-style template base plus Tailwind v4 utilities. Vanilla JS, no animation libraries. Blog: WordPress 6.8.3 + GeneratePress Premium + Rank Math + WP Rocket. Docs: Mintlify at `/docs`. Booking: Cal.com embed. Chat: Tawk.to (desktop only, lazy). Analytics: one small script from datafp.com (Plausible-style file name). No cookie banner. |
| Company | Contact page lists an office in Mumbai, India. The co-founder (author name "Jay") writes the blog. A small South-Asia-based team competing globally, much like ReachRadar. |

**Overall impression**
- **Premium look on a small budget.** One font, one accent, generous space, and coded product windows on a painterly photo backdrop. It feels like a top-tier SaaS without video, 3D or animation libraries.
- **The product is the proof.** No customer logos, testimonials, case studies or user counts anywhere. Every section shows a realistic AI answer plus the metric RadarKit would compute, and claims are about method (real chat interfaces, residential IPs, 50+ countries).
- **Small, sharp site with loose ends.** About 13 designed marketing pages. Next to it sits a large, separate-looking WordPress blog (91 posts, about 78% named after a competitor or SEO tool). Loose ends: dead menu anchors, placeholder blog links, six different labels for the same sign-up action, and a trial FAQ that contradicts itself.

## 2. Site map and page count

**Total: about 143 public pages** (16 in `sitemap.xml` + 91 blog posts + 36 docs pages). Only about 13 are designed marketing pages.

| Section | Count | Purpose | Notes |
|---|---|---|---|
| `/` | 1 | Homepage | Title tag: `AI Search Tracking Tool: ChatGPT, Google AI Overview, Gemini & more` |
| `/features/*` | 4 | `agents`, `local-radar`, `shopping-radar`, `ads-radar` | The flagship visibility tracker has **no page of its own**; the menu links to a homepage anchor that no longer exists |
| `/pricing` | 1 | Plans + comparison table + FAQ | |
| `/free-tools` (+2) | 3 | Index, llms.txt validator, llms.txt generator | Third "tool" is the Chrome extension (external) |
| `/contact` | 1 | "Contact sales" + Cal.com booking | All demo CTAs land here |
| `/affiliate-program` | 1 | Partner recruitment + earnings calculator | |
| `/privacy`, `/terms` | 2 | Legal | |
| `/login`, `/register` | 2 | App entry (client-rendered) | Pricing buttons add `?plan=lite`, `growth` or `pro` |
| `/blog/` | 1 index + **91 posts** | WordPress: 44 in "Alternatives", 47 in "resources", 1 announcement; 328 tags; 10 index pages | Posts are **not** in `sitemap.xml` and no blog sitemap was found at the usual paths |
| `/docs/*` | **36** | Mintlify: API reference (26 endpoints), MCP docs (4), intro pages, changelog | Has its own `/docs/llms.txt` and a `Get API key` CTA |
| `/llms.txt` | 1 | A positioning + pricing sheet written for AI engines | Practises the GEO they sell |
| Chrome Web Store | 1 (external) | "AI SEO Extension": 513 users, 5.0 stars from 14 ratings (1 Oct) | Top-level nav item |
| Not present (404) | — | about, customers, case studies, agencies, solutions/use cases, integrations, `/vs`, `/compare`, `/alternatives`, glossary, careers, security, status | No programmatic pages on the main site |

**Programmatic / SEO-driven page types.** The main site has none. The "programmatic" engine is the blog, which repeats four fixed formats:

| Blog format (by title) | Posts | Share |
|---|---|---|
| "[N] Best [Competitor] Alternatives" | 51 | 56% |
| "[Competitor] Review 2026" | 16 | 18% |
| "[N] Best [Category] Tools" lists | 10 | 11% |
| "[A] vs [B] vs RadarKit" | 4 | 4% |
| Explainers / how-to | 5 | 5% |
| Other (news, startup list, tips) | 5 | 5% |

71 of 91 posts (78%) name a competitor or an adjacent SEO tool (Semrush, Ahrefs, Similarweb…); with category lists, 89% are "which tool should I pick" posts. Cadence: 14 posts in July, 11 in August, 15 in September 2026 (about 3 a week). RadarKit ranks itself first ("Best Overall") in its lists.

**Content engines:** (1) competitor-name blog posts built to rank and to be cited by AI; (2) free tools with no email gate; (3) Chrome extension; (4) docs/API/MCP; (5) affiliate program; (6) `/llms.txt`; (7) YouTube (footer icon; long product walkthroughs).

## 3. Header

- **Announcement bar:** fixed, full width, 34px tall, periwinkle #6E7BD0 with a white dotted mesh that fades out at both ends. Centred white text `Introducing Local Radar →`, linking to `/features/local-radar`. It stays on every page, including the mobile view.
- **Logo:** an orange outlined "R" monogram + lowercase wordmark `radarkit` (Inter Tight, variable weight 460, −0.7px tracking, slate #2D3748).
- **Top-level items, in order:** `Features ▾` (mega menu) · `Pricing` · `Blog` · `Free Tools` · `AI SEO Extension` (goes straight to the Chrome Web Store).
- **Right side:** `Log in` (text) · `Talk to sales` (glass button, → `/contact`) · `Sign up for free` (coral gradient button, → `/register`).
- **Behaviour:** fixed under the banner, transparent with a 12px backdrop blur (frosted glass), 16px/500 nav text in near-black. Flaw: over the dark homepage band the nav links almost vanish (no colour switch).

**Mega menu: Features** (opens on hover; trigger gets a light grey fill and the chevron turns 180°)

| Column | Item | One-line description | Link |
|---|---|---|---|
| FEATURES, col 1 | AI Agents | Outreach and Reddit on autopilot | `/features/agents` |
| | Local Radar | Your local listing in AI search | `/features/local-radar` |
| | Shopping Radar | Products AI shows for your prompts | `/features/shopping-radar` |
| | Ads Radar | Who is buying ads on your prompts | `/features/ads-radar` |
| FEATURES, col 2 | AI Visibility Tool | Track how your brand shows up in AI | `/#track-keywords` (**anchor missing**) |
| | Content Generation | Create content that gets cited | `/#craft-content` (**anchor missing**) |
| | Monitor Traffic | Track traffic from LLM referrals | `/#monitor-traffic` (**anchor missing**) |
| FEATURED (card) | MCP & API | Connect your visibility data to any AI assistant | `/docs/api/introduction` |

- **Layout:** one white panel about 810×280px, radius about 16px, soft shadow, left-aligned under the logo. A small grey uppercase label heads each area. Left area: 2 columns, 7 rows. Right: a featured card with an orbit-style illustration (a dashed circle with Claude, Cursor-style cube, VS Code and Codex icons) and an arrow.
- **Icons:** 32px rounded tiles, each a different pastel (violet, green, amber, rose, sky, indigo, purple) with a thin line icon. Title about 14px dark; description about 13px grey (eyeballed).
- **Mobile menu:** hamburger → full-height dialog panel (`role=dialog`, `aria-modal`) over a dark blurred backdrop. Top bar with logo + close. `Features` is a `<details>` accordion, then Pricing, Blog, Free Tools, Contact us, then Log in / Talk to sales / Sign up for free. The extension link is dropped on mobile.

## 4. Footer

- **Merged with the final CTA** into one large rounded card with the same lavender→peach sky gradient as the hero: the site-wide closing H2 (see §5, row 12) + a small pill button `Get started free`, a hairline divider, then the footer.
- **Left:** logo, a one-line mission about round-the-clock keyword tracking in AI assistants, three coloured square social icons (X, LinkedIn, YouTube).
- **Columns, in order:** Product: `Features` (→ dead anchor), `Contact Us`, `Pricing` · Company: `Affiliate Program`, `Privacy Policy`, `Terms of Service` · Resources: `Blog`.
- **Bottom:** centred `Made with 🖤 2026 Radarkit — All rights reserved`.
- **Only 9 links.** Missing: feature pages, free tools, docs/API, login, about, security, status.
- **Blog footer is different:** About, Terms, Contact, Privacy Policy, Refund Policy, all `#` placeholders (dead). The blog header's `Videos` link is also `#`.

## 5. Homepage

7,207px tall at 1440px wide (about 8 screens), 927 words, 12 blocks, 9 in-page CTAs plus the 3 header buttons.

| # | Purpose | Headline formula (paraphrase) | Supporting content | Visual type | CTA |
|---|---|---|---|---|---|
| 1 | Announcement | "Introducing [newest feature] →" | — | Periwinkle bar with dotted mesh | → Local Radar page |
| 2 | Hero | Verb + [animated AI-engine logo with a small country flag, cycling] + noun, then a scope line: "From Global to Local". The real H1 is a hidden keyword (`AI Search Tracking Tool`, `display:none`) | One-line sub: an all-in-one category claim + a three-verb loop (track, analyse, act) + agents that get results | Lavender→peach sky gradient, centred | `Start free trial →` (coral, → `/pricing`) + `Book a demo` (glass button **with the founder's photo**, → `/contact`) |
| 3 | Product tour (part of hero) | 4 pill tabs: AI Visibility Tool · AI Agents · Local Radar · Shopping Radar | Tab 1: a live dashboard for a real brand example (brand switcher, last 7 days vs previous, 6 engine chips, Visibility Score 70 +12, Brand Reputation 63 +10, Average Position 1.8, rank #1 vs four rival domains, sentiment). Tabs 2–4: agent chat, ChatGPT-style local answer, ChatGPT-style shopping carousel | Coded macOS-style window on a painterly landscape photo card; a fake cursor glides in and "clicks" a control after each tab switch | Scroll-cue arrow |
| 4 | Features intro | Badge `Features` + a contrast line: "Win the AI answer", not just the search result ("AI answer" in coral) | Two short lines promising that every mention is tracked and every gap gets closed; the data plugs into Claude/ChatGPT (inline logos) via MCP or API | Dashed "blueprint" guide lines with corner squares framing the whole section | — |
| 5 | Row: AI Visibility | Small icon label + verb-first H3 on tracking brand visibility in AI | 2 sentences: they open ChatGPT like a real customer, ask your prompts and record every answer. Spec rows: Method = "Real chat interfaces, no APIs"; Locations = 5 flags +45 | Lavender panel with a canvas "glyph" texture; prompt bubble; US/Germany toggle shows a different top brand per country; floating result card (Visibility 92%, Sentiment Positive, SoV 45%) | `Start tracking ⇢` (→ `/pricing`) |
| 6 | Row: Local Radar | H3 on city-level local visibility | Prompts run from a residential IP in the chosen city. Spec rows: Location / Tracks | ChatGPT-style answer for a dentist search with a map and pins; result card (Appearance 33.3%, Position #1, Answers 3/9) | `Explore Local Radar ⇢` |
| 7 | Row: Shopping Radar | H3 on product tracking in AI shopping answers | AI now answers shopping questions with a product carousel. Spec rows: Captures / Tracks | Carousel of 3 products with price, rating, store; sources line; result card (Visibility 41.7%, Avg position 2.4, Shown 5/12) | `Explore Shopping Radar ⇢` |
| 8 | Row: Ads Radar | H3 on catching the ads shown for your prompts | AI answers now carry ads; captured in a real browser from residential IPs. Spec rows: Captures / Tracks | AI answer with two "SPONSORED" cards; result card (With ads 47.1%, Top bidder, Your share 29%) | `Explore Ads Radar ⇢` |
| 9 | Row: AI Agents | H3 on turning insights into finished work | Four agents draft content, pitches and replies where AI recommends a rival. Spec rows: Trained on / Works from | Plan-agent chat explaining a lost prompt, task checklist, queue card (drafts, outreach sites, Reddit threads) | `Explore AI Agents ⇢` |
| 10 | Coverage + SEO band | Keyword sentence: their AI search tracking tool watches your brand keywords 24/7 | 6 engine chips: ChatGPT, AI Mode, Perplexity, Gemini, Copilot, AI Overview | Full-width near-black band; big radar with a coral conic sweep and floating keyword pills with coloured status dots | `Start 7-day trial →` (→ `/pricing`) |
| 11 | FAQ | Badge `FAQ` + plain "Frequently Asked Questions" | 9 questions: what it is, engines, local, agents, trial, competitors, query fan-out, agencies and client reporting, content agent | White rounded accordion cards, first one open, whole card clickable | Pricing link inside the trial answer |
| 12 | Final CTA + footer | Curiosity + ownership: "See what AI is saying about your Brand" | — | Sky-gradient rounded card that also holds the footer | `Get started free` (pill, → `/register`) |

**Hero analysis.** The visible headline is only about 6 words over 2 lines and states scope (global to local), not an outcome. The cycling engine logo + flag inside the headline replaces a long list of engines and countries. SEO is handled separately by the title tag, the hidden H1 and the keyword band. The product window starts about 530px down a 900px viewport, so the product is above the fold. Two CTAs: trial (coral) and demo (glass, with a human face).

**Social-proof placement.** None. No logos, testimonials, ratings, user counts or press. They do have small real proof (Trustpilot 4.4 from 11 reviews; extension 5.0 from 14 ratings) and use none of it. Trust comes from realistic demos with real brand names, method claims, engine logos and the founder's photo on the demo button.

**How they show the product.** Coded HTML replicas, not screenshots or video. The dashboard is a 1280px-wide HTML page scaled down with a CSS transform, so it stays sharp and animatable. Their best device is **the AI answer and RadarKit's measurement in one picture**: a real-looking prompt and answer, with a floating RadarKit result card laid over it. Each demo uses a believable buyer prompt (running shoes, a dentist, a standing desk, a CRM).

**Length.** Short for a SaaS homepage: hero + 5 feature rows + 1 band + FAQ + CTA. No "how it works" steps, no pricing teaser, no comparison, no blog teaser.

**Mobile (390px).** 9,581px tall, 894 words. Hero headline 36px; the two CTAs sit side by side; the 4 tabs become a 2×2 grid; the product window shrinks to a scaled mini-dashboard. Feature rows stack (small label, text, spec rows, link, then the demo), and the five feature H3s are hidden on phones, so only the small labels remain. The announcement bar and a hamburger header stay fixed.

## 6. Key page templates

**Pricing** (4,909px, 650 words). Order: badge `Pricing` → 2-line H2 "Powered by Agents to Empower You" (second line coral) + a one-line sub that repeats the track → analyse → act loop → 4 plan cards in one container → comparison table → 4-question FAQ → final CTA + footer.

| Plan | Price | Tagline / badge | Projects | Prompts | Refresh | Responses/month | CTA |
|---|---|---|---|---|---|---|---|
| Lite | $29/mo | Perfect for Individuals / Most Affordable | 2 | 15 | 72 hours | 900 | `Start 7-day trial` → `/register?plan=lite` |
| Growth | $79/mo | Ideal for Advanced Users / Most Balanced | 5 | 50 | Daily | 9,000 | `Start 7-day trial` |
| Pro | $139/mo | Built for Small Teams / Most Popular (coral) | 10 | 100 | Daily | 18,000 | `Start 7-day trial` |
| Enterprise | Custom / Annual | For Global Brands & Agencies / Tailored | Unlimited | Custom | Daily or weekly | Custom | `Contact sales` (outline) |

- Card list: projects, prompts with a small `UI BASED` pill, "Track all models" with engine icons and a tooltip, Content / Outreach / Reddit / Chat Agent, GSC integration, MCP & API, 50+ locations, AI traffic analytics. Enterprise lists "Everything in Pro, plus": unlimited projects, custom prompts, 70+ locations, state and city tracking, SSO, dedicated manager, custom contract, priority features, unlimited seats.
- **Comparison table**, grouped by job, with a header row (plan, price, button; Pro has the only filled coral button): **Insights** (6 engines on every plan; responses per month = prompts × refreshes × 6 models; projects; prompts; refresh; locations 50+/50+/50+/70+; state and city on Enterprise only; competitor, local, shopping and ads tracking on all plans) · **Agents** (Content articles 6/19/32; Outreach credits 10/20/40; Reddit credits 10/20/40; Chat messages 15/25/50) · **Integrations & access** (GSC, GA, WordPress on all; SSO Enterprise) · **Reporting & data** (Client Portal all; branded PDF reports 2/10/20; full history; MCP & API) · **Team & support** (extra seats 0/2/5/unlimited; Human/Human/Priority/Dedicated manager; custom contract Enterprise).
- **No billing toggle, no annual discount, no free plan.** Every paid tier has the same features; tiers differ only by volume (projects, prompts, refresh, agent credits, reports, seats).
- **What works:** the "responses per month" row turns 15 prompts into "900 responses", so a small plan feels big. Grouped rows make a 25-row table easy to scan.
- **Weak:** the FAQ says the trial needs no payment upfront (with a 48-hour refund after the first charge), but the "free trial?" answer says to email them. `/llms.txt` calls Growth "Most Popular" while the page gives that badge to Pro.

**Feature template: Local, Shopping, Ads Radar** (newest, Jul–Sep 2026; about 3,200px, 450–480 words)
1. Hero: 2-line H1 in the form "Track [object] / in AI [Search | Answers]" with the second line in coral; one-line sub that names the proof method (residential IPs, 50+ countries); `Start free trial →` + `Get a Demo`.
2. A ChatGPT-replica window on the photo card: model picker, prompt bubble, a "searched the web" step, a streamed answer (businesses with ratings, products with prices, or a sponsored ad), the composer bar, then a RadarKit overlay card with the measured result (for example: appears 3 times, 75%, average position 3).
3. Section badge + a three-beat H2 (three short fragments; examples in §7) + a one-line sub.
4. Bento grid of 4 cards (2×2, wide/narrow alternating). Each card has a benefit H3 (starting "Know…", "See…", "Always…"), one line of text and a mini live UI: % line chart with "3 of 9 answers", a rank list, engines "reading answers", a competitor table.
5. Cross-sell card for the core tracker (a method line saying queries go to the chat interfaces themselves rather than APIs; engine icons; `Book a Demo` + `Get Started Free`).
6. Final CTA + footer.

Why it works: one idea per screen, real-looking proof in the first viewport, numbers instead of adjectives, under 500 words.

**Agents template** (older, Jun 2026; 4,956px, 883 words): hero (2-line H1 on agents that grow the brand, sub, 2 CTAs, animated chat where a request becomes a step checklist and then a spreadsheet filling with outreach rows) → badge + a two-fragment H2 about four specialist agents sharing one brand memory (quoted in §7) → 4 alternating rows (Plan, Outreach, Reddit, Content). Each row: a bracketed mono label like `[ plan agent ]`, a short benefit H2 (the outreach one is quoted in §7), 2–3 lines, an `Integration Supported:` chip (Search Console, Gmail, RadarKit data, WordPress), and an animated window with a `Run Workflow` column → cross-sell card → final CTA.

**Customer story, solutions, agencies, about templates:** none exist (all 404). Agencies are served only through plan rows (Client Portal, PDF reports) and one FAQ answer.

**Blog template** (WordPress, a separate design). Orange #E16540 header bar with a "radarkit blog" logo, `Home` / `Videos` (dead) and search. System fonts, white page, 20px body.
- **Index:** gradient "Featured post" hero + a 3-column grid. Covers come from one template: a huge faded word (ALTERNATIVE), a competitor-logo sticker and a black title band. Category label, title, excerpt. Pagination (10 pages).
- **Alternatives post** (Peec example: about 4,100 words): category → H1 → author avatar + "Updated" date → cover → first-person intro → quick-pick list (RadarKit = Best Overall) → comparison table (tool, best for, starting price, engines, key strength) → what is [competitor] → how I picked → one H3 per tool + "where it shines over [competitor]" → which to choose → migration checklist → FAQs → final thoughts. Sidebar: "Written & Edited by" author box (co-founder, 10+ years in SEO, LinkedIn).
- **vs post** (about 4,600 words): quick decision, comparison table, three overviews, feature by feature, pricing, value for money, pros and cons, who should choose each, verdict, FAQs.
- **Review post** (about 3,500 words): key takeaways, summary ratings, what it is, best for, features, pricing, where it falls short, user feedback, vs RadarKit, FAQs, verdict.
- Schema: BlogPosting, Person, BreadcrumbList (Rank Math).
- **Zero links to pricing or feature pages and no CTA boxes.** The alternatives post links to the homepage twice; the vs and review posts checked have no product links at all. The posts appear built to rank and to be cited by AI, not to convert. How well they rank or get cited is **unknown** (not measured).

**Free-tool template** (validator; 3,072px, 415 words): badge `Free Tool` → H1 naming the tool with "Free" first → one-line sub → tool card (segmented tabs `Check Domain` / `Paste Content`, input, coral `Validate`, Cloudflare Turnstile) → explainer card (why validate; what we validate as 3 cards; common issues as 4 red-x rows; how to fix as 3 numbered steps; a cross-link to the generator; a valid example in a dark code block) → cross-sell card → final CTA. No sign-up, no email capture. The tools index is a simple 3-card grid (pastel icon tile, title, 2 lines, `Free` pill, coral action link).

**Programmatic template:** none on the main site (see §2). The blog formats above act as manual programmatic SEO: the same H2 skeleton and the same cover template for every competitor.

**Demo page** (`/contact`, 2,416px, 171 words): badge `Contact` → H2 "Contact sales." + one line (trials, enterprise, custom features) → split card: left = a short pitch, Mumbai address, two contact tiles (schedule a meeting / email); right = an **embedded Cal.com calendar** (15-minute meeting, Google Meet, timezone auto-detected) → 3-question FAQ → final CTA. No form fields: the calendar is the form.

**Affiliate page:** hero "Earn Passive Income, Forever." (up to 30% recurring for life) → `Become an Affiliate` / `Learn More` → earnings calculator slider ($79/mo average × referred users) → FAQ (60-day cookie, 20% base rising to 30%, paid 60 days after purchase, PayPal or crypto, $100 minimum).

## 7. Copywriting system

**Headline formulas**

| Formula | Example (paraphrased unless quoted) | Where |
|---|---|---|
| Verb first: "Track [object] / in AI [Search \| Answers]" | Track your local listing / every product / every ad in AI answers | Feature H1s, feature rows |
| Contrast, new vs old | The AI answer vs the old search result (§5, row 4) | Homepage features intro |
| Three-beat fragments | "How often. How high. Who else."; "Four specialists. One brand brain."; the shopping page lists products, stores and gaps the same way | Feature H2s |
| Scope range | The hero's global-to-local scope line (§5, row 2) | Homepage hero |
| "[Noun] built to [verb]" | Content "built to get cited"; the agents H1 uses the same pattern | Agents page |
| Autopilot | "Backlinks, on autopilot" | Agents row |
| Curiosity + ownership (closing) | The closing line in §5, row 12 | Final CTA on every page |
| Keyword sentence (SEO) | Their AI search tracking tool monitors your brand keywords 24/7 | Homepage dark band |

- **Sub-headline pattern:** one sentence of 15–25 words: "[what it does] — [proof method]", often joined with an em dash. Feature bodies use two sentences: "We [mechanism], so you see [payoff]".
- **Spec rows:** 2-row key/value tables (Method, Locations, Captures, Tracks, Trained on, Works from) turn claims into scannable facts.
- **CTA labels and frequency**

| Label | Count on homepage | Goes to |
|---|---|---|
| `Sign up for free` (header) | 1 per page | `/register` |
| `Talk to sales` (header) | 1 per page | `/contact` |
| `Start free trial →` | 1 | `/pricing` (pick a plan first) |
| `Book a demo` | 1 | `/contact` |
| `Start tracking ⇢` / `Explore [feature] ⇢` | 5 | `/pricing` / feature pages |
| `Start 7-day trial →` | 1 | `/pricing` |
| `Get started free` | 1 | `/register` |

Across the site the same sign-up action has 6 labels (Sign up for free, Start free trial, Start 7-day trial, Start trial, Get started free, Get Started Free), and the sales action has 5 (Talk to sales, Book a demo, Get a Demo, Book a Demo, Contact sales). Trial buttons lead to Pricing; plan buttons lead to `/register?plan=…`.

- **Tone:** confident, plain, second person, short. Homepage headings are mostly sentence case; feature pages use Title Case (mixed). The blog switches to a first-person "I tested" listicle voice with filler.
- **Jargon:** medium-high. Share of voice, query fan-out, GSC, MCP, residential IPs and citations are used without definitions; the demos do the explaining.
- **Feature naming:** a "[Domain] Radar" family (Local, Shopping, Ads Radar) that extends the brand. Agents are named by job (Plan, Content, Outreach, Reddit, Chat).
- **Proof claims:** method claims (real chat interfaces instead of APIs, residential IPs, 50+/70+ countries, 6 engines, daily refresh), backed only by the demos and the public API docs. No customer numbers, logos, testimonials or case studies. The comparison posts grade RadarKit "Best Overall" themselves.

## 8. UI design system

| Token | Value |
|---|---|
| Page background | #FCFAF8 (warm off-white); cards #FFFFFF; light grey #EFEDEB; hover/icon tile #F3F4F6 |
| Text | Primary #050505 / #030712; headline #111827; secondary #4B5563; muted #6B7280, #9CA3AF; feature H3 #3C3636 (warm) |
| Accent | Coral #E16540; hover #D55A37; button gradient #EE7C55 → #E16540 |
| Other | Announcement #6E7BD0 (periwinkle); deep indigo #1E0059 (token `--primary-black`) for some headings on tool pages; status green #10B981 / #059669, amber #F59E0B, red #EF4444 |
| Gradients | Hero sky: lavender top → peach bottom. Feature panels: radial blue rgba(57,97,242,.14) + radial coral rgba(225,101,64,.16) on #FCFAF8, 2px border #2000601A. Dark band: near-black with a coral conic radar sweep |
| Borders | 1px hairlines: #E7E8EC, #E5E7EB, rgba(0,0,0,.05) |

**Typography:** Inter Tight only (variable font, weights 400/450/460/500/600).

| Element | Size / line height | Weight | Tracking |
|---|---|---|---|
| Homepage hero lines | 52px / 56–64px | 400–600 (visible lines read as regular to medium) | −0.78px (−1.5%) |
| Feature / tool H1 | 50–52px | 460 | −1.25px (−2.5%) |
| H2 | 36px / 40px | 450 | −0.9px |
| Dark band H2 | 32px / 44px, white | 600 | −0.8px |
| H3 (feature rows) | 28px / 32px | 500 | −0.42px |
| Hero sub | 19px / 29.5px, #2D3643 | 400 | −0.19px |
| Body | 15.5px / 25.6px, #3A3A3A | 400 | normal |
| Nav / buttons | 16px | 500 / 600 | normal |
| Mock UI text | 12–13px | 400–500 | normal |
| Mobile hero | 36px | — | — |

- **Spacing and density:** airy. Hero top padding 185px (130px on phones); sections 100–160px vertical; content about 1,150px wide (hero card 1,152px); FAQ column about 630px; each feature row about 550px tall with a 50/50 split.
- **Radius:** buttons 8px; cards 12–16px; floating result cards 10px; hero card 14px (top corners); pills, badges and tabs 999px; footer CTA card about 24px.
- **Shadows:** very soft on product cards (0 1px 2px rgba(16,24,40,.05) + 0 1px 3px rgba(16,24,40,.04)). Floating result cards get a deep **indigo-tinted** shadow (0 24px 60px −18px rgba(37,42,96,.28)). Section badges get a faint violet shadow.
- **Buttons:** primary = vertical coral gradient + 1px darker coral border + inset 1px white ring + tiny drop shadow; hover darkens; press scales to 0.99. Secondary = translucent white glass + 1px rgba(0,0,0,.1) border. Inline links: coral 15px/500 text with an animated dotted arrow.
- **Imagery:** no stock photos, people or illustrations. (1) Coded UI replicas (dashboard, ChatGPT, Google AI Mode, spreadsheets) with macOS window dots; (2) one painterly landscape photo used as the backdrop card for product windows; (3) real favicons and logos of brands and engines; (4) canvas glyph fields (random characters) behind feature demos.
- **Animation and interaction:** no libraries, all vanilla JS + CSS (about 23 keyframes): hero lines fade up; engine logo + flag cycles inside the headline; hero tabs with a fake-cursor click; ChatGPT replicas "search", stream text and slide in a metric card; glyph canvas; radar conic sweep; accordions. Everything respects `prefers-reduced-motion`. Below-the-fold sections use `content-visibility:auto`; hero panels hydrate during idle time; chat loads only on desktop.
- **Icons:** thin outline icons in 32px pastel tiles (menu, tools); engine logos in small white rounded squares.
- **Premium signals:** restraint (one accent, one font), tight negative tracking, sky-gradient hero, frosted header, product windows that feel real, real favicons, tinted shadows, dashed blueprint frames, and the founder's face inside the demo button.
- **Weak spots:** nav contrast fails over the dark band; mixed Title Case and sentence case; the blog looks like a different company.

## 9. Conversion and trust

- **Where CTAs repeat:** every page shows the header pair (`Talk to sales` + `Sign up for free`), a hero pair (trial + demo), the cross-sell card (demo + get started) on inner pages and the final CTA band. The trial is offered 4–5 times per page; on the homepage each feature row also ends in a link.
- **Trial vs demo vs free tool:** trial-first. The coral button is always the trial, and trial buttons route through Pricing so the visitor picks a plan before registering. Demo is always second, a 15-minute Cal.com call with no form and a human face on the button. Free tools sit in their own menu item, are fully open, and capture no emails.
- **Lead magnets:** 2 llms.txt tools, the Chrome extension (513 users), 91 blog posts, YouTube. No newsletter, no email capture, and **no free scan or report before sign-up**.
- **Trust elements:** method claims, engine logos, realistic demos with real brand names, the founder's photo on the demo button, the co-founder author box on the blog, a street address on the contact page, public API/MCP docs (a maturity signal), a 48-hour refund and cancel-anytime in the pricing FAQ.
- **Missing trust:** customer logos, testimonials, case studies, review badges (despite real Trustpilot and Web Store ratings), an about/team page, security, methodology and status pages.
- **Friction points:**
  1. Contradictory trial information (one FAQ answer says no payment upfront, another says to email them for a trial), and `Sign up for free` when there is no free plan.
  2. Three dead mega-menu anchors, including the flagship AI Visibility Tool, plus the footer `Features` link.
  3. Blog dead ends: placeholder links, no path to pricing or features, and a different look and font.
  4. Six labels for one action.
  5. An extra Pricing step before registering (good for plan choice, but one more click).
  6. The core tracking product has no page that explains it in depth.

## 10. 80/20 for ReachRadar

ReachRadar context: dark theme is locked, the engine is simulated (Tavily + one LLM), there are no customers or published prices yet, the budget is near zero, and the founder works solo. RadarKit shows that about 13 excellent pages can look world-class. ReachRadar does not need 50 pages; it needs about 10 strong ones and one content habit. **Our edge over RadarKit:** ReachRadar's scan flow (built in code) shows a real first finding before sign-up on the "Is this right?" confirm screen. RadarKit gives no value before sign-up, so we should lead with this on every page. Whether it converts better is **unknown** until real users go through it.

**Copy or adapt (highest value first)**

1. **An AI answer with a verdict card on top.** In the hero and on each feature page, show a coded (HTML, not image or video) answer window: buyer question bubble → "searching the web" → streamed answer with cited pages → a small floating ReachRadar card (mentioned or not, which rivals were named, pages cited). The homepage already streams a sample answer; add the question bubble and the floating card. Build it in CSS with a reduced-motion fallback, scaled with a CSS transform (fits the perf rules in PRODUCT_CONTEXT §8). Keep the labels "Sample answer · fictional brand · simulated with live web search". Effort: small to medium.
2. **Proof by method, not logos: spec rows under every feature.** Copy the 2-row key/value block with true, checkable facts, for example "How we check: live web search + an AI model, 8 buyer questions, repeat runs" and "You get: every cited page, rival mentions, a fix list". Link it to the existing MethodCard / `/research`. No logo strip until real customers exist; real numbers only when true (the 500+ scans rule stays).
3. **One reusable feature-page template, and give the core tracker its own page.** Order: 2-line H1 (verb + object / accent line) → one-line sub with the method → `Scan free` + `See a sample report` → one coded demo → a three-beat H2 → 4 bento cards, each with a mini live UI → cross-sell card → closing CTA. First pages: visibility tracking (the page RadarKit lacks), sources/cited pages, competitors, fix playbooks + before/after record, and agencies (clients, white-label, reports). Build one component and reuse it.
4. **A small "Product" mega menu, done right.** One dropdown with about 6 items in 2 columns (tinted icon tile + title + a descriptor of 6 words or fewer) and one featured card (Sample report or Free tools). Every link must open a real page. Keep `Sample report`, `Pricing` and free tools reachable at the top, and keep `Sign in` + `Scan free` on the right (founder rule). Use frosted dark glass (12px blur) and check contrast over every section. Mobile: a full-height dialog with an accordion. An announcement bar for the newest real feature is a cheap freshness signal.
5. **Pricing devices, once prices are decided.** (a) A volume row such as "answers checked per month = questions × runs × re-checks", honest and concrete; (b) one comparison table grouped by job (Visibility / Sources / Fix / Reporting / Team) with plan names and buttons in the header row and one highlighted plan; (c) a 4-question FAQ (payment, refund, trial, cancel) whose answers agree with each other. Until then keep "Free beta" + "Not priced yet".
6. **An honest competitor-name content engine inside the main site.** RadarKit's 3 posts a week, mostly named after competitors, target the moment when people and AI engines ask for alternatives (how well this works for them is unknown; we did not measure their rankings or citations). Our 80/20 version: 1 post a week in the same Next.js design (not a separate WordPress look), in formats like "[Competitor] alternatives for small agencies" and "[A] vs [B]". Each post gets a method box (what we checked, prices with dates, a note that we make ReachRadar) and ends with the free scan CTA and the sample report (RadarKit's posts never link to the product). Put posts in the sitemap and keep an honest `/llms.txt`.
7. **A human face for a solo founder.** Put the founder's photo on the second CTA ("Talk to the founder"), linked to a free Cal.com 15-minute slot instead of a form, and add an author box with a short bio on articles. Cheap, true and hard for enterprise tools to match. The founder decides whether to show a photo.

**Do not copy**

1. **Real-app claims and look-alike UIs.** Claims of real chat interfaces instead of APIs, residential IPs, 50+ countries, walls of engine logos and ChatGPT-clone windows would all imply that ReachRadar reads ChatGPT. It does not (simulated engine, claim boundary in PRODUCT_CONTEXT §6). Use a neutral "AI answer" window until real-app data is live.
2. **SEO shortcuts.** The hidden keyword H1 (`display:none`), keyword-stuffed headings and self-ranked "Best Overall" lists without disclosure. They risk Google and AI trust and break our honesty rule.
3. **Their loose ends and their palette.** A blog that looks like another company, dead links, no path from posts to the product, six labels for one action, a trial FAQ that contradicts itself, dead menu anchors, and "Talk to sales" with no sales team. Copy the structure, not the light theme: our dark theme stays.
