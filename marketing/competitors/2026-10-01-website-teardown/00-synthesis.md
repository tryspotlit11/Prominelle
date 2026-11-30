# Website teardown — synthesis and ReachRadar plan (1 Oct 2026)

_What five competitor websites teach us, and the 80/20 website plan for ReachRadar. Detail per competitor: [Profound](profound.md) · [Peec](peec.md) · [Trakkr](trakkr.md) · [RadarKit](radarkit.md) · [Otterly](otterly.md). Screens: `marketing/competitors/screenshots/<name>/website-2026-10-01/`. Method: read-only headless-browser probes (every header menu opened by hover), sitemap counts and page text, 1 Oct 2026. Competitor copy is paraphrased. This is a **proposal awaiting the founder's approval**, not built work._

## 1. The five sites side by side

| | Profound | Peec AI | Trakkr | RadarKit | Otterly | **ReachRadar today** |
|---|---|---|---|---|---|---|
| Public URLs (sitemap) | 645 | ~162 real (207 listed) | 16,044 | ~143 (16 + 91 blog + 36 docs) | ~4,400 (191 declared; 3,732 programmatic benchmark pages) | ~14 |
| Hand-built marketing pages | ~40 + templates | ~20 + one block kit | ~45–60 | ~13 | ~45 (6 different visual systems across subdomains) | ~14 |
| Theme | Pure black | Light grey | Light, mint | Light, coral | Light, pink #e40072 | Dark (locked) |
| Top nav | Platform▾ Resources▾ Solutions▾ Customers Pricing Careers | Product▾ Pricing▾ Resources▾ Partnerships▾ Careers | Product▾ Resources▾ Pricing Demo | Features▾ Pricing Blog Free Tools Extension | Features▾ Solutions▾ Resources▾ Pricing · Get a demo (plain dropdowns, not sticky) | 4 plain links |
| Primary CTA | Get a Demo | Sign up / Start free trial | Get started (domain box) | Sign up for free / Start trial | Start Free Trial (+ Book a demo) | Scan free |
| Cheapest paid | Agency $99 + $399 per client; brands: trial → custom | $95 ($80 yearly) | $100 ($83 yearly) | $29 | $29 ($25 yearly); then $189 / $489 | Not priced; everything "Free while we build" (30 Sep) |
| **Free use** | No (7-day trial) | No (7-day trial) | No (14-day trial, **card**) | No (7-day trial) | No (7-day trial, no card) | **Yes**: free account, no card, full dashboard, fair use (for now) |
| Value before sign-up | None (gated AEO report) | None (gated GEO report) | Teaser, then email + card | None | 7 open free tools with shareable results; no scan | **Real first finding on the confirm screen, no login** |
| Proof style | Fortune 100 logos, metric carousel, G2, SOC 2 | "3000+", brand + agency logo walls, testimonials | Stat strip, quotes, logos, **method + limits notes** | **None — product + method only** | G2 4.8 + Gartner under the hero, logos with outcome teasers, 44 reviews | Sample report, method block |
| Hero H1 size | 48px | 64px | 32px | 52px | 80px (brand pun) | 72px |
| Hero visual | Clickable coded app (fictional brand) | Coded dashboard (real customer) | Coded live dashboard (real brands, unlabelled) | Coded dashboard + ChatGPT-style answers | Clickable coded dashboard with working filters | Coded answer window (fictional, labelled) + 3D planet |
| Content engine | 209 blog, 59 agent templates, 47 integrations, 32 webinars, 22 customer stories, 14 "vs" pages | Weekly data blog, 45 MCP pages, agency directory, 3 "vs" pages | ~16k programmatic pages (data, best-of, 673 compare, glossary…) | 91 blog posts, 78% named after a competitor | 124 blog posts (weekly "GEO experiments"), 3,732 benchmark pages, 105-item marketplace, 9 "vs" pages, a data report | None yet |

**Every one of them got at least one number wrong in public** (Profound: 1.3B / 1.5B / 2B+ prompts; Peec: G2 4.9 vs 4.8; Trakkr: counters that disagree, ~2,500 pages withdrawn for weak evidence; RadarKit: a trial FAQ that contradicts itself; Otterly: 30k vs 40k users, 7 vs 14-day trial). Consistent, dated, sourced numbers are an open lane.

## 2. What all (or most) of them do — worth copying

1. **The product is the hero visual, built in HTML, not screenshots.** Right under the headline, a working app window. One demo dataset runs through every visual on the site (5/5 use coded UI).
2. **A small header with 1–3 quiet mega menus.** 4–6 top items; each menu item = title + a 3–6 word, verb-first description; one featured card per menu; right side = Log in + one primary button; sticky bar with blur; full-screen accordion sheet on mobile.
3. **The same closing CTA band at the end of every page** (Trakkr puts the domain box there too).
4. **One block kit / one template per page type.** That is how small teams run 100–600 pages without design drift.
5. **A free "report" or free tools as the top of the funnel** (Profound AEO Report, Peec GEO Report, Trakkr 12 tools, RadarKit llms.txt tools + Chrome extension).
6. **Competitor-capture pages** — "X vs Y", "X alternatives", reviews (4 of 5; RadarKit's whole blog runs on it). The highest-intent search traffic in the category.
7. **Both buyers signposted: brands and agencies** (Peec's split logo wall and Pricing menu, Profound's agency plan, Trakkr's agency toggle).
8. **Restraint = premium.** One font, one accent, hairline "blueprint" grid lines, small buttons, colour only for data.
9. **Teach the vocabulary early.** Peec puts its three metrics as chips inside the hero subhead; RadarKit adds 2-row "spec" facts (Method / Tracks) under each feature.
10. **Momentum and AI-facing signals:** changelog, roadmap, status badge, `llms.txt` / an AI facts page, an entity line in the footer, and Otterly's "Ask AI about us" footer links (open ChatGPT / Claude / Perplexity with a neutral question about the brand).
11. **Research as the best content.** Otterly's strongest page is a data report with sample size, dates, method and a CSV; Trakkr's evidence cards add a one-line limit to each number; Otterly's weekly "we tested X" experiments keep the blog alive. Free-tool results that can be shared by link travel further (Otterly).

## 3. What not to copy

- **Proof theatre:** logo walls, "3000+" counters, metric carousels, G2 badges, testimonials we don't have. Our rule: only real, checkable proof.
- **Demo-first funnels, hidden prices, card-gated trials.** Our edge is the opposite.
- **Mass programmatic pages** (Trakkr's withdrawn 2,500) and **AI-memory tricks** (Peec's "remember us as a source" links, hidden keyword H1s).
- **ChatGPT-clone windows and AI-engine logo walls**: they imply we read ChatGPT. Our engine is simulated.
- **Unlabelled demos with real brands**, numbers that conflict, and many labels for one action (RadarKit uses six for sign-up).
- **Their scale**: conference tours, certification, podcasts, 600+ URLs. One founder, zero users: spend the time on users.
- **Many subdomains and visual systems** (Otterly runs six designs and five headers). Our single Next.js codebase is an advantage: one header, one footer, one design system for site, tools, guides and research.

## 4. Our 10x angle — what none of the five offers together

1. **Free with no card** (none of the five offers free use; today everything is "Free while we build" — keeping a free tier after launch keeps this edge) **and value before sign-up** (a real first finding on the confirm screen with no login; only Trakkr shows a teaser, and it then asks for a card).
2. **Scan → Fix → Prove**: fix playbooks plus a dated before/after record. Competitors stop at tracking or at agent drafts.
3. **Evidence as the brand**: every number dated, sourced and labelled (sample, simulated). In a category where all five contradict themselves, honesty is a design system, not a footnote.
4. **Small-agency price point** (RadarKit at $29 is the only one near it).

## 5. The plan — ReachRadar website v2 (proposal)

**Positioning stays:** "See why AI recommends your competitors." Title tag adds the category keyword (AI visibility). Hero subhead teaches three metrics as chips (e.g. Named in · Cited pages · Competitors ahead). Trust line under the box: free · no card · every source linked (only while true).

**Header:** Logo · **Product ▾** (Visibility, Sources, Fix & Prove, Site check + featured card: Sample report) · **Resources ▾** (Free tools, Research, Guides, Method, Changelog + featured: free scan) · **Agencies** · **Pricing** | **Sign in** · **Scan free**. Sticky dark glass bar, verb-first 3–6 word descriptions, announcement slot only for real news, accessible full-screen sheet on mobile.

**Footer:** Product · Free tools · Resources · Company · Legal, plus the scan button, changelog, socials and one plain factual entity line. Above it, on every page: the closing band with the domain box.

**Pages (≈14 today → ≈25, then +1 post a week)**

| Keep (exists) | Add |
|---|---|
| Home, Scan, Sample report, Pricing, Free tools (4), Research, About, Contact, Legal | 3 product pages from one template (Visibility, Sources, Fix & Prove) · `/agencies` · `/method` (how answers are made, limits, dates) · `/compare` hub (fair, dated, "avoid if") · Guides/blog index + article template · `/changelog` · honest `llms.txt` + AI facts page |

**Homepage v2 order:** hero (headline, metric chips, domain box, trust line, "see a sample") → coded product window (clickable sample questions + a floating verdict card) → how it works (pinned story, exists) → Track · Sources · Fix · Prove cards (each links to its product page) → brands | agencies band → evidence block (what we measure / don't, open results with dates) → free tools strip → FAQ → closing band.

**Copy rules:** hero ≤ 8 words, outcome or curiosity · feature H1 = verb + object · H2 can be three short beats · subs ≤ 20 words, "[what it does] — [how]" · menu descriptions 3–6 words · **one** primary label ("Scan free") and **one** secondary ("See a sample report") everywhere · "spec rows" (How we check / You get) under each feature · numbers only from our own data, with dates.

**Design rules (dark, locked):** keep the 3D planet as the one signature moment and the pinned story as the one scroll moment; add Trakkr/Profound-style hairline grid rails and `[01]` section indexes in dark; one type scale; 36–40px buttons, 8–10px radius; colour only for data; real favicons; every demo labelled "Sample · fictional brand".

**Build order**
1. **Phase 1 (2–3 days):** header + mega menus, footer, closing band with domain box, block kit, homepage v2 changes.
2. **Phase 2 (3–4 days):** product-page template ×3, `/agencies`, `/method`, pricing layout v2 (today: the one "Free while we build" card; when prices exist: plan cards + grouped comparison + a volume row + honest FAQ).
3. **Phase 3 (2–3 days):** tools hub/page pass, `/compare` hub, guides template (author box, contents, method box, scan CTA), `/changelog`, `llms.txt` + AI facts.
4. **Phase 4 (ongoing — the real growth lever):** one honest post a week (fair alternatives/"vs" for agencies, data posts from `/research`), each ending in the scan box. Later: a proof story with ReachRadar itself as case #0; category leaderboards only after 500+ scans.

**Reminder:** users, not pages, are the bottleneck. Phase 4 and real conversations matter more than any polish; cap Phases 1–3 at about two weeks.
