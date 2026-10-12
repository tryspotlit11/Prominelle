# Spotlit product context (formerly ReachRadar)

**Updated:** 3 October 2026
**Purpose:** The durable record of what ReachRadar is, how it was built, where it stands, what is and is not built, and the founder's rules and decisions. Read this before any product, build, design, engine or competitor task. It lives in git so it moves with the code to any computer. Marketing lives in [MARKETING_CONTEXT.md](MARKETING_CONTEXT.md).

## How to read and update this file

- Labels: **Founder direction** = what the founder asked for or chose. **Working decision** = an approach we agreed to try. **Built** = in the code. **Live** = deployed and checked. **Observed** = a result with evidence. **Open** = needs a decision or evidence.
- Update it at the end of every task that changes something here, without being asked (see `AGENTS.md`). Edit sections in place; add a dated line to the decision history for anything important. Never store secrets.
- A plan, research note or proposal is not a built feature. Built is not the same as live or used by customers.
- Recheck the code before relying on a "Built" line. This file preserves context; the code is the truth.

## 1. Founder and how to work with them

- **Solo founder** in Pakistan (Skardu). Building **ReachFlow**, an ecosystem of AI-marketing apps; ReachRadar is Product 1. Budget is zero for now.
- **Language:** prefers easy Roman Urdu or simple English, short answers, clear next steps. Likes tables and visuals. Wants blunt, co-founder style feedback, even when it disagrees with them.
- **80/20 always:** pick the few things that give most of the value. Big long-term (10x, 5+ year) thinking, but ship simple.
- **Simplicity first (permanent rule, 28 Sep):** every screen must feel simple, easy, friendly and premium. Very short copy, one memorable real visual, no walls of text. Trust comes from real, checkable things (the user's own data, real cited sites), never invented testimonials, logos or stats.
- **Push back rule:** if a request would break architecture or a core flow, say so clearly and propose the safe version **before** building. Example: Sign in was removed from the header on 29 Sep and had to be restored the same day.
- **Users are the real bottleneck, not features.** Keep reminding the founder of this.
- **Accounts:** skardu9988@gmail.com is the main ReachFlow owner account (Supabase, Vercel, GitHub, domains, payments should point here, with 2FA). hafizcoder.23@gmail.com is the engineering sandbox. Never write passwords anywhere.
- **Tools the founder also uses:** Codex (writes to this repo too), Claude Code, Apify. The PC runs near 95% CPU, so local timings and Lighthouse scores are noisy.

## 2. Vision and thesis

- **Thesis (July 2026):** don't build content generators (AI does that for free). Build the layer AI can't do: outcome data, i.e. "is AI saying your name, and what actually worked".
- **Ecosystem ladder:** Check (free scan) → Track (monitoring) → Fix (help to fix, later done-for-you). Same customer throughout. The long-term moat is the **data spine**: a dated record of which AI recommends which brand, and which fixes moved it.
- **Product loop (Aug 2026):** Scan → Fix → Prove (before/after) → Growth. Before/after proof per fix is our clearest edge versus enterprise-priced competitors.
- **First audience to test:** small SEO/content agencies and brand marketers who worry about AI visibility. A hypothesis, not proven demand.

## 3. Where we are now (snapshot, 29 Sep 2026)

- **Stage:** working MVP in code, pre-revenue, no payments, no confirmed real users yet. Recent work: competitor study, then the app rebuilt in their image with 80/20.
- **Top priority (founder, 28 Sep):** the **data engine** must be accurate and beat competitors. Real AI-app data comes later (budget zero), even if only from one source at first.
- **Main reference competitor (29 Sep):** **RadarKit.ai**, with Peec as secondary. Both have been analysed in depth from founder screenshots and walkthrough videos; the founder said that is enough research.
- **Current focus (founder, 1 Oct):** the **visibility / tracking** product (Overview, Prompts, Sources, Competitors, Fan-outs) and its UX, to RadarKit level or better. Agents and fixing come later. The founder gave full freedom to redesign within extreme 80/20, and wants advanced UI (animation, 3D-feel graphs).
- **Launch plan (founder, 1 Oct):** (1) connect a real AI source (ChatGPT first), (2) build payments, (3) go live on a free `*.vercel.app` URL, buy a domain later, then spend 80%+ of time on marketing. Budget ~$10.
  - **Claude's suggested changes (Open, awaiting founder):** use a real-UI ChatGPT source (Bright Data free tier or DataForSEO) instead of the OpenAI API, since API answers share only 15–32% of brands with the app (§6); buy the domain *before* launch, because sign-up emails (Supabase/Resend) need a verified sending domain; take payments through a merchant-of-record (first pick Polar, polar.sh; Starter plan 5% + 50¢, +1.5% international cards, +0.5% subscriptions, $15 per dispute; payouts via Stripe Connect Express straight to a bank, Pakistan listed; backups Paddle, Gumroad; Stripe itself does not serve Pakistan sellers) starting with a checkout link + webhook to `profiles.plan`; Vercel Hobby is non-commercial, so move to Pro ($20/mo) when the first payment arrives; cap pre-launch polish at ~2–3 weeks.
  - **Tools (founder, 8 Oct, revised the same day):** **Polar** for payments (kept). **OpenRouter dropped**, because the founder wants what a real user sees in ChatGPT, Perplexity, Gemini and Google. Nothing is set up yet: no accounts, no keys, no pricing decision.
  - **Key fact:** direct model APIs (OpenAI, Gemini, Perplexity, Claude) give the same kind of answer as OpenRouter. None of them shows what the consumer app shows (15–32% brand overlap, §6).
    - Every serious competitor collects from the real app UIs. RadarKit and Profound run their own browser fleets. Peec, Otterly and Trakkr scrape the UIs; Peec uses APIs only for its extra enterprise models.
    - The budget way to get the same data is a scraper API.
  - **Checked 8 Oct (Observed, vendor pages; recheck at sign-up):**
    - Bright Data scraper APIs: 5,000 results/month free (no card), then $1.50 per 1k.
    - DataForSEO LLM Scraper (real ChatGPT + Gemini UI): $0.0012–0.004 per answer, $50 minimum top-up that never expires, $1 free trial credit.
    - Polar pays out to Pakistan via Stripe Connect Express.
    - Competitor payments: Otterly and Trakkr use Stripe; Peec, Profound and RadarKit are not confirmed. Stripe is not an option for us (Pakistan).
  - **Revenue does not top up vendors by itself.** Polar pays out to the bank, and vendor top-ups charge a card. Keep per-plan scan caps in code and spend limits at the vendor.
  - **Engine decision (founder, 8 Oct):** use Bright Data. Phase 1 = ChatGPT only (most-used engine); Perplexity and Google AI Mode are phase 2 once the ChatGPT path is proven live. The simulated engine stays as the labelled fallback. DataForSEO is the backup when volume grows.
  - **Order (agreed direction, 8 Oct):**
    - ✅ Built 8 Oct: the Bright Data ChatGPT adapter (§6). The founder added `BRIGHTDATA_API_KEY` to `.env.local` the same day, and real calls work (§6). It is not live on the deployed site yet.
    - Next (Claude's advice, 11 Oct): commit/push → the founder runs one full scan in the app → **decide pricing first** (Polar products need a price and limits) → Polar sandbox checkout + webhook + customer portal → refund policy → domain + email → deploy + Polar live → launch. Perplexity comes after launch.
    - Then the founder: domain + email → Bright Data account (no card) → measure real cost and time per scan → one paid plan → Polar live (KYC + review, refund policy page) → deploy + end-to-end test → marketing.
    - Move to Vercel Pro when the first payment arrives.
- **Name (DECIDED 3 Oct: the product is now "Spotlit"; the ecosystem name is still open):** the sections below are the reasoning and options. Built on 3 Oct: every "ReachRadar" in `app/`, `components/` and `lib/` became "Spotlit", the mark is now `components/chrome/SpotlitMark.tsx` (replaced on 8 Oct by the shifted-halves disc; it was the fan of light + spot; the spot was blue until 8 Oct and is gold `#ecd08c` now), `Wordmark.tsx` is single-colour "Spotlit", and `app/icon.svg` is the new icon. Type check passes and the home page, /demo and the favicon were checked in dev. Not changed on purpose: the contact mailbox `11reachradar@gmail.com`, the fallback URLs `reachradar.vercel.app` and `reachradar.io` (replace by setting `NEXT_PUBLIC_SITE_URL` once `tryspotlit.com` is bought), cookie names `rr_*`, the package name, the internal `reachradar` keys in `compare-data.ts`, and "ReachFlow" mentions in the footer, About and Research pages (the ecosystem name is not chosen). Not done: social handles (@ReachRadara11), marketing text outside the code, OG images. Original note: the founder asked whether "ReachFlow" + "ReachRadar" feel premium enough next to Profound and Peec. Claude recommended renaming **before launch**, to one short invented name used for both the company and the product, with plain product words after it (Check / Track / Fix). Reasons: "Radar" clashes with RadarKit (our main competitor) and Ahrefs Brand Radar (an AI visibility tool); reachradar.com and reachflow.com were both taken when checked on 3 Oct; the X handle had to be @ReachRadara11. Renaming costs little now: no domain, no users, 88 code files. Nothing is renamed until the founder picks a name.
  - **Brand structure (3 Oct, later):** the founder asked whether the ecosystem and each product should get separate premium names instead of the "Reach-" prefix. Claude recommended a **branded house**: one broad, premium, invented master name that customers see, with products named `[Name] + plain word` (as Profound, Ahrefs, Semrush and HubSpot do). Drop the "Reach-" prefix. Separate names for each product (a house of brands, like Atlassian) would mean building trust from zero with every launch, which a solo founder with no budget cannot afford. A product gets its own name only if it serves a different customer with a different promise. "ReachFlow" can stay as a private legal or holding name if wanted. Still open.
  - **Founder direction (3 Oct, latest):** the ecosystem is an umbrella website that lists real product apps. The founder wants a separate premium name for the ecosystem and for each product. Claude accepted this and advised naming the product first; the ecosystem site can wait until a second product exists.
  - **Domain checks (3 Oct, Verisign RDAP, .com only):** almost every short, pronounceable .com is taken (more than 100 checked). Unregistered on 3 Oct: `tryspotlit.com`, `spotlitai.com`, `trynamecast.com`, `trymentiv.com`, `trymarkwell.com`. Unregistered does not mean trademark-free or buyable at $10. Product shortlist proposed: **Spotlit** (top pick), Namecast, Mentiv. No ecosystem name is locked yet.
  - **Second naming round (3 Oct):** the founder asked for names 10x more premium for both. Rejected: real premium words (Parallax, Kepler, Candor, Nomen, Lumen, Orrery), because their .com plus try/hq/labs versions were all taken; Augeo (a large marketing company, augeomarketing.com); Lumenary (several companies, including a digital agency). Final suggestion: product **Spotlit** (`tryspotlit.com`, `spotlithq.com` unregistered; the only "Spotlit" found was a Paris city-guide app). Backup **Vocare** (Latin "to call"; `tryvocare.com`, `vocarehq.com` unregistered; sounds close to Vocable.ai). Ecosystem **Fama** (Latin "fame/reputation"; `tryfama.com` unregistered; Fama Technologies does HR screening). Awaiting the founder's pick.
  - **Spotlit logo (3 Oct, proposal, not in the app):** the founder said "assume Spotlit" and asked for a much more premium logo, at the level of Profound and Peec. Claude drew 10 concepts over three rounds and checked each one at 132, 32, 24 and 16 px. Rejected because they misread at small sizes: a halo (reads as an eye), a stage (reads as a person), a beam-drop (reads as a pin or drop) and a diagonal wedge (reads as a mouse cursor). Recommended: **"Fan + spot"**, a quarter-circle fan of light from the top-left corner with the brand as a dot where the light lands (blue `#88a7fb` when proposed; gold `#ecd08c` since 8 Oct). It is two shapes in one colour and stays clear at 16 px. The wordmark is Inter 600 at -0.04em. The beam-on-a-ball drawing is kept as a brand illustration, not as the logo. Files are in `marketing/brand/spotlit/` (`spotlit-mark.svg`, `spotlit-icon.svg`, `final.html`, `concepts.html`, `spotlit-logo-preview.png`). The app still uses the ReachRadar mark; the rename and logo swap wait for the founder's approval.
  - **Third naming round (3 Oct):** the founder said the logo is "theek thak" and asked for a name that fits AI visibility exactly. Claude now recommends **Named** ("Is AI naming you?"; the app already says "named in X answers"; `trynamed.com` unregistered on 3 Oct; no software company called "Named" found). Backup **Answerable** (`tryanswerable.com`, `answerablehq.com` unregistered; a Vancouver AI-research company uses answerable.tech). **Salient** (from "brand salience") fits best in meaning, but every .com version checked was taken. Spotlit is still possible but fits less exactly. Still open.
  - **Final verdict (3 Oct):** the founder asked whether Spotlit + the "Fan + spot" logo is truly premium enough. Claude said **yes, lock it**: it is at Profound/Peec level (each of them is also one simple mark plus a clean wordmark). Claude revised the earlier "Named" pick: Named fits the meaning better, but it is too common a word to own in Google, trademarks or AI answers, while "spotlit" is rare, so it can become a distinct entity. Its known risk is that people may hear "spotlight". Two polish items for the rename step: make the mark about 15% bigger in the header, and try the wordmark's "i" dot in the accent colour (blue then; gold now). Waiting for the founder's go-ahead and the `tryspotlit.com` purchase.
- **Next steps:**
  1. Keep mapping RadarKit (and others) from founder screenshots and no-card trials the founder logs into.
  2. **Visibility UI v2** is built (1 Oct, see §5) per [Blueprint §6](../marketing/competitors/2026-09-29-reachradar-blueprint.md). It was tested on screen the same day by two personas, an agency expert and a non-technical owner ([test notes](notes/2026-10-01-two-persona-test.md)), and the findings were fixed: one brand on every page, a clean impact-ordered worklist, map and ranking bugs, plain wording, and layout.
  3. **Tracking accuracy plan (founder approved 11 Oct, in this order):** (a) cross-user prompt-set leak — fixed 11 Oct; (b) 25 questions in topics from the prompt engine — built 11 Oct; (c) Competitors → Manage — built 11 Oct (§5); (d) **next: honest numbers**: rolling rate across recent runs, completeness ("24 of 26 answered"), retry missing answers; (e) raise the daily cron capacity (`RESCAN_BATCH_SIZE`, now 5); later, edit/add/archive questions after the first scan.
  4. Then the engine phase (section 6).
  5. Run a live end-to-end sign-up + scan with a real account on the deployed site.
  - **Website v2:** built in code on 1 Oct after the founder approved it (see §5); not yet checked on the deployed site. Still open: one honest blog post a week. (`/report/[id]` decided 8 Oct: deleted and redirected into the app, see §5.)
- **Git:** everything up to 11 Oct is committed and pushed to `github.com/11reachradar-ux/ReachRadar` `main` (commit `e0e7401`, 439 files, checked for secrets and large files first). Commit and push at the end of each work session, and always before switching computers. Note: the `gh` CLI on this PC is logged into a different account (`NorthJsTech-njs`) that can't see this repo; plain `git` uses the right login. Git Credential Manager here holds 4 GitHub accounts, so the remote is pinned to the right one: `https://11reachradar-ux@github.com/11reachradar-ux/ReachRadar.git` (local repo config, set 11 Oct after an account-picker dialog broke a push).

## 4. Tech stack and architecture

- **App:** Next.js 15 (App Router), React 19, TypeScript, Tailwind v4. Hosted on Vercel. Repo: `github.com/11reachradar-ux/ReachRadar` (branch `main`).
- **Data and auth:** Supabase (Postgres + Auth), project ref `lwspyoyyholrabhvfopq` ("11reachradar-ux's Project", region ap-northeast-2). It is the only project on the connected Supabase account and matches `.env.local` (checked 11 Oct). Clients in `lib/supabase/`. Migrations `supabase/migrations/001`–`019` (note: duplicate numbers 004, 005, 006). RLS is on for all 13 tables.
  - **Supabase audit (11 Oct, via the Supabase connector, Observed):**
    - The DB's migration history doesn't list every repo file (some were run by hand), so each file's objects were checked directly. Everything was present except the `feature_interest` table (006), which is now applied. 001's legacy `models_used`/`failed_calls` columns are absent and unused.
    - **Security fix (018):** the "profiles are ownable" policy let a signed-in user set their own `plan` from the browser (self-upgrade to Pro). The trigger `protect_profile_plan` now blocks any plan change except by the service role (the billing webhook). Tested in a rolled-back transaction: user self-upgrade blocked, name edit OK, service-role write OK.
    - **Cleanup (019):** dropped 6 duplicate policies on experiments/recommendations; every owner policy now uses `(select auth.uid())`; 9 FK indexes added. Same access rules: a test user saw only their own 9 clients / 94 recommendations, and 0 of anyone else's.
    - The old public-read / anon-insert policies on `scans` from 001 are gone. Verified.
    - Open, founder action: turn on **Leaked password protection** (Supabase → Authentication → settings). It is the only remaining security advisor warning.
- **Scan engine:** every answer comes from the real ChatGPT app via Bright Data (`lib/brightdata.ts`, `lib/chatgpt-html.ts`, `lib/scan-engine.ts`). The simulated engine and Tavily were removed on 11 Oct. Gemini (`lib/gemini.ts`, `gemini-3.5-flash-lite` first) does helper jobs only: site reading, question ideas, logo guesses, fan-outs.
- **Other libs:** cheerio + robots-parser (site reading, audit), Resend (email), three.js (homepage hero only), GSAP (desktop pinned story only).
- **Cron:** `vercel.json` runs `/api/cron/rescan` daily at 06:00 UTC. It re-scans tracked brands on a 7-day interval and pauses after 30 days without sign-in.
- **Env var names** (values live in `.env.local`, never in git): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_CLAIM_SECRET`, `NEXT_PUBLIC_SITE_URL`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `GITHUB_MODELS_TOKEN`, `RESEND_API_KEY`, `CRON_SECRET`, `BRIGHTDATA_API_KEY` (required for scans), `POLAR_SERVER`, `POLAR_ACCESS_TOKEN`, `POLAR_PRO_PRODUCT_ID`, `POLAR_WEBHOOK_SECRET` (payments).
- **Commands:** `npm run dev` (turbopack). Production build next to dev: `NEXT_DIST_DIR=.next-prod npx next build`.
- **Dead code:** `lib/ai.ts` and `lib/providers.ts` (a 5-provider multi-model runner) are not imported anywhere, and `@google/generative-ai` is installed but unused.

## 5. What is built (in code)

**Marketing site** (dark theme, premium redesign, 26 Sep)
- `/` homepage: 3D radar planet hero. Headline: "See why AI recommends your competitors." The hero window (`components/home/AppDemo.tsx`, 3 Oct) is the **real app Overview**, not a mock-up. It is an iframe of `/demo`, laid out at 1440px and scaled; phones get the app's own phone layout. It loads lazily near the viewport and wakes on "Click to explore"; "Full screen" opens `/demo`. Other demo sections still use `lib/demo-data.ts` (fictional brand, labelled).
- `/demo` (3 Oct): a static, noindex page, revalidated daily. It renders AppChrome and `components/app/overview/OverviewReport.tsx`, the same component `/app` uses, from 8 weekly fixture scans of "Acme Email" (`lib/demo-report.ts`) passed through the real `buildReport`, so the sample cannot drift from the app. `DemoGuard` blocks links, forms and menu choices and shows a "sample report, scan free" toast instead. Charts, tooltips and the answer reader still work.
- `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`.
- `/research`: variance study from live data (`lib/research.ts`).
- `/docs` (built 1 Oct): the user docs, modelled on Trakkr's `/learn/docs` and Profound's docs.
  - Layout: its own sticky bar with Docs · Guides tabs and Ctrl+K search over docs and guides, a sidebar grouped like the app, "On this page" with reading progress, and a "Was this helpful?" button that emails us.
  - 16 static pages, each checked against the app code: Quick start, Core concepts, Overview, Prompts, Sources, Competitors, AI searches (fan-outs), Recommendations, Fix results, Site checks, Tracking, Brands, Account, How answers are made, Glossary, FAQ.
  - Content is plain data in `lib/docs/pages/*.ts`; the UI is in `components/docs/*`; illustrations are labelled sample fragments.
- `/blog` (built 1 Oct, replaces `/guides`, which now redirects): a competitor-style blog.
  - Index: Trakkr-style blueprint rails, "[01] Latest / Featured" with a big product-UI cover, and "[02] Archive" with topic filter chips and counts.
  - Cards: Peec-style, each with a coded product cover, category · date · read time, and the author.
  - Post: Profound-style "← Blog" + date / category, big title, author + share (copy, X, LinkedIn), wide cover, a "How we know" box, sticky contents, author note, more posts and the closing scan band.
  - Also an RSS feed at `/blog/rss.xml`.
  - Content: 3 articles in `lib/guides/*.ts` (field `cover`, `featured`); UI in `components/blog/*`.
- **Website v2 (built 1 Oct, founder-approved; from the [five-competitor website teardown](../marketing/competitors/2026-10-01-website-teardown/00-synthesis.md)):**
  - Header: Product ▾ and Resources ▾ mega menus (text-only items, Profound-style, plus one featured card each), then Agencies, Pricing, Sign in and Scan free. Phones get a full-screen sheet. Code: `components/chrome/NavbarClient.tsx`.
  - Footer: five columns, an entity line, and "Ask AI about ReachRadar" links. Every page ends with `components/site/ClosingBand.tsx` (the domain box).
  - Site kit:
    - `lib/site-data.ts` is the single source for nav, CTA labels and every public fact.
    - `components/site/*`: Section rails with `[01]` labels, SpecRows, SampleTag, InView, SiteIcon.
    - `fragments.tsx`: coded product UI that plays once on scroll (answer + verdict card, ranking, sources, fix list, before/after, trend, crawler check, search map).
    - Styles: `app/globals.css` §8.
  - Homepage v2 order: hero with metric chips → product window → pinned "how it works" → Platform (Visibility · Sources · Fix · Prove rows, 3D lean) → brands and agencies → evidence → free tools → FAQ → closing scan.
  - New pages:
    - `/product/visibility`, `/product/sources`, `/product/fix` (one template)
    - `/agencies` (white-label and team seats labelled Planned)
    - `/method`, `/compare` (dated 1 Oct; facts in `components/site/pages/trust/compare-data.ts`), `/changelog` (`lib/changelog.ts`), `/ai-facts`, `/llms.txt`
  - Existing pages moved to the kit: pricing, about, contact, tools (5), research, privacy and terms.
  - `/report/demo` was **deleted** on 1 Oct (founder): visitors see the product on the site and go straight into the app after a scan. The secondary CTA is now "See how it works" → `/#how-it-works`. The per-scan `/report/[id]` page was **deleted on 8 Oct** (founder: it still showed the old report from Scan history). `app/report/[id]/route.ts` is now only a redirect: signed in as the scan's owner it picks that brand and opens `/app`; signed out it goes to sign-in and comes back. Removed with it: `components/report/*`, the unauthenticated `/api/report/[id]` JSON endpoint, the "Share report" button, the Scan history "Open report" column. There is **no public share link now**; copy on agencies, pricing, about, contact, privacy and docs was changed to say CSV export today and "client report links" Planned. Weekly email button now says "Open your dashboard" (same URL, via the redirect).
  - `/guides` moved to `/blog` (docs/blog session).

**Free tools** (open, no login, 10 per IP per 10 min): `/tools` → AI crawler check, llms.txt generator, robots.txt check, schema generator (`lib/tools.ts`, `/api/tools`).

**Scan flow** (`/scan`, `components/scan/ScanFlow.tsx`)
- **Onboarding v3 (29 Sep).** One page per step, each with its own URL:
  - Website → Reading (~12 s)
  - **Your brand:** My brand / A client, brand name, what you sell, **Country + Language**
  - **Competitors:** logo, name, domain; up to 5. From the live ChatGPT answer first; when it is late or names too few, Google "<brand> vs / or" searches fill the list (`lib/rivals.ts`, 11 Oct). The subtitle says which source was used.
  - **Questions (11 Oct):** 25 questions grouped by buyer topic (Discovery 5 · Use case 5 · Audience 5 · Problem 4 · Comparison 3 · Alternatives 3), plus the person's own under "Your questions", plus the brand question. Edit, remove or add up to 25. Takes ~20–30 s; the line above the list says how many real searches were used. (The old "More ideas" list is gone.)
  - Account (signed out) → Scan (a few minutes, background job) → `/app`
- **Layout** (`components/scan/FlowShell.tsx`, `ScanStage.tsx`): full-width header; on the right, a full-bleed stage (halftone + 3D planet) with one scene per step, built from the user's data.
- The setup is kept in localStorage (`lib/scan-storage.ts`, key `rr-scan2:`) and shared by browser and server through `lib/scan-setup.ts`.
- **No login needed for:** reading the site, the brand/competitor/question steps, and the APIs `/api/scan/preview` (12 per IP per 10 min, includes a real first finding and guessed competitor domains for logos) and `/api/scan/prompts` (20 per IP per 10 min; the 25-question plan from `lib/prompt-engine.ts`, templates if it fails).
- **The full scan needs a free account:** `/api/scan` returns 401 signed out, and 402 for a 2nd brand on the free plan.
- **Market** (`lib/markets.ts`):
  - Guessed from the domain (.de → Germany + German); default Global + English.
  - Stored on every question in the frozen prompt set, so re-scans ask in the same market.
  - Engine: Tavily `country` boost plus answers in the chosen language. This is not a real per-country AI-app reading.
  - The dashboard doesn't show the market yet (planned in the report redesign).
- Scan steps: frozen prompt set (new brands from 11 Oct: up to 25 topic questions + 1 branded, each saved with its topic as `kind`; brands scanned before keep their frozen 7–8 questions until prompt editing exists), cold-knowledge poll, up to 5 competitors, cited sources and gaps, visibility score, repeat runs (3 free / 5 paid), delta vs last scan, recommendations.

**Auth** (`app/auth/`): sign-up (name, email, password) with OTP email verify, sign-in, Google OAuth, forgot/update password, delete account. The header shows Scan free + Sign in when signed out, and Dashboard + avatar menu when signed in.

**App** (`/app`, protected by `middleware.ts`)
- **Visibility v2** (built 1 Oct; RadarKit structure + Peec clarity; `components/app/report/*`, `lib/report-metrics.ts`, `lib/brand-report.ts`). Checked on screen in the 1 Oct two-persona test.
  - **Shared on every page:** one brand per report; filters in the URL (auto range able to show a trend); a freshness pill ("Checked 2 days ago · next check …"); a **verdict line** with a rank badge; KPI tiles with sparklines and 3D tilt; one-shot animations.
  - **Overview:** verdict → 4 KPIs, each with "#N of M brands" → visibility over time + Your next fix + **Brand ranking** card (Visibility / Share of voice / Avg rank switch, deltas, View-all modal with search and pages) → **AI Radar** (signature: brands as blips, closer to the centre = named more often, size = share of voice) + radar by question type → **Latest answers** (opens the answer modal) → where AI gets its answers. The leaderboard and visibility map moved to Competitors.
  - **Answer modal** (shared): chat layout, brand chips with logos (you vs others), Prev/Next and ← →, side panel with brands ranked, pages read (with Gap / Mentions you / Competitor / Your site tags) and the search behind it, Copy.
  - **Prompts:** Topics column (question types with prompt count and your rate) → table with the **ranking strip** (logos in answer order), latest result, visibility, avg rank, **run dots** (named per run), sources. A row opens the **prompt page** `/app/prompts/[key]` with tabs **Summary · Answers · Sources · Searches**. Old `?open=` links redirect.
  - **Sources:** what AI reads (site kinds with leader logos and how to get on each), **your citation rank**, a table with tabs **Sites · Pages · Gaps**, filters Your site / Mention you / Competitor sites / Gaps, rows that expand to pages with prompt pills, a **gap score** (0–100), export, and what moved. No row limit (no locks, founder 30 Sep).
  - **Competitors:** verdict, KPIs, **Comparison** table (you pinned first, deltas, citation share, strongest topic, prompt it wins most), share of voice, radar by question type, visibility map, prompt × brand matrix.
  - **Competitors → Manage (built 11 Oct):** a "Your competitors" card under Comparison. Each brand stores its own list in `clients.competitors` (migration 021: name, website, aliases; up to 10) and its confirmed brand in `clients.brand`. Edit list (name, website, "Also called"), remove, add, and one-click "+ Track" for brands found in answers. Saving re-labels every saved answer at once (the report reads the list on load, `buildReport(..., tracked)`); aliases count in positions ("Rothys" → Rothy's). The scan flow saves the confirmed list after a scan (aliases kept); a brand with no list gets its first real scan's rivals. **Weekly rescans now use the stored brand and list** instead of re-reading the site and taking whatever that week's answer named. API: `PUT /api/clients/competitors` (owner only; your own brand is dropped). Checked in the dev browser 11 Oct: track from "Found in answers", edit + alias, saved to Supabase, report updated.
  - **AI searches** (nav label; route `/app/fan-outs`, moved from Site audit): **predicted** fan-out searches per tracked prompt (one LLM call, `lib/fan-outs.ts`, `/api/fan-outs`), each checked against the brand's own pages ("has a page" / "no page yet"), list and tree views. Labelled "Predicted" everywhere. The prompt page's Searches tab shows them too.
  - **Start here 0/4** checklist in the sidebar (stored in the browser only): see where you stand, read an answer, see sources, pick a fix.
  - **Sidebar (1 Oct):** 3 groups: Visibility (5) · Improve (Recommendations, Fix results, Site check) · Manage pinned at the bottom. Folds to a 72px icon rail with tooltips (button or Ctrl/Cmd+B), remembered in the rr_sidebar cookie.
  - **Honest ranking:** brands the answers *ranked* in at least 2 answers are counted even if not tracked (tag "Found in answers", up to 15, near-duplicate names merged). Before this, Peec AI showed "#1 of 6" while real answers placed it #7 behind Dageno, Profound and Semrush.
  - **One brand everywhere** (`lib/focus-brand.ts`): the switcher pick, else the latest scanned brand, else the first. The switcher, Visibility, Site audit, Recommendations and Fix results all use it.
  - **Recommendations** (`lib/worklist.ts`): one brand, duplicates merged, rivals' own sites never suggested, ordered by impact (gap score, weighted by how reachable the site kind is). High/Medium/Low labels, "Not relevant", top 8 first. The Overview "next fix" uses the same order.
  - Wording: "Average position" (place in an answer's list) vs "#N of M brands" (rank). Scan history ranks the same way as Overview.
- Reports (scan history).
- Fix playbooks, Record (before/after of fixes), Schedule (rescan log).
- Clients (agency mode) + per-client record, white-label (Team-gated).
- **Site check** (`/app/site`, built 8 Oct; replaces AI crawler access + Page readiness, old routes redirect): runs on its own after every scan (`after()` in `/api/scan`) and when the page opens with nothing fresh; a result counts as fresh for 7 days (`siteCheckState`, `refreshSiteCheck` in `lib/audit`). One verdict line ("AI tools can read x.com" / "ChatGPT search can't read x.com"), what to fix (worst first, ready-to-copy fixes), pages with "AI cites this page" / "Answers an AI search" tags first, crawler details behind a toggle. A blocked AI answer crawler shows a red alert on Overview, and the robots fix is High impact in Recommendations. Cost: plain HTTP fetches only (~20 s, no AI or search credits). The weekly cron does not run it (its 300 s budget is for scans).
- **Sentiment** (`/app/sentiment`, built 11 Oct): one LLM pass per batch of 4 answers that name the brand (`lib/sentiment.ts`), stored on the answer (`QuestionData.sentiment`, jsonb, no migration): polarity, 0–100 score, up to 3 phrases each with a theme, and 0–100 scores for rivals in the same answer. Runs at scan time (never blocks a scan); older scans via the "Analyse sentiment" button (`/api/sentiment`, last 6 scans, own scans only). Page: verdict, score / positive / negative+mixed / vs best rival, trend, split bar, **themes** (phrases grouped; negatives open first with what to do), you vs rivals, prompts where AI is least kind. Also a Sentiment column in Competitors → Comparison. Checked on a real scan (Profound: 5 answers in 2 s, sensible themes); the page itself not yet checked on screen.
- **Settings** (`/app/settings`, built 11 Oct; `/app/account` redirects): left section list + one topic per page, RadarKit-style rows. **Profile** (edit name, email + sign-in method, send feedback, sign out) · **Plan & usage** (plan, usage meters, resets date, See plans) · **Brands & emails** (one switch per brand for the weekly check + email, links to Brands and check history) · **Security** (change password only for email sign-ins, Danger zone with delete account folded shut). Not shown on purpose: Team, Developer/API, referral, time zone (not built). Also in the sidebar Manage group and the account menu. Not yet checked on screen (browser pane not signed in).
- `/app/upgrade` now just redirects to `/app` (no paid plans yet).

**Plans** (`lib/plans.ts`, gates in `lib/entitlements.ts`)
- **TEST pricing + Polar sandbox (Built 11 Oct, not live; founder: "a test free + paid plan to test Polar end to end; real pricing decided later"):**
  - Plans (`lib/plans.ts`): **Free** $0 = 1 brand, 10 scans/month. **Pro** $29/month = 5 brands, 100 scans/month. They differ by limits only; every built feature is open on both. Team stays defined but is not sold. The public `/pricing` page now shows Free $0 and Pro $29 cards, read from `lib/plans.ts`. "Upgrade to Pro" goes to the checkout, or to sign-in first (checked in the browser on desktop and mobile). `FACTS` in `lib/site-data.ts` (price, fair use) and the compare / AI-facts pages follow too. FACTS also stopped claiming "we don't read ChatGPT": it now says answers come from the real ChatGPT app. **Still saying "free while we build" (hard-coded; sweep when real prices are set):** `/agencies`, `/product/visibility`, the About founder note, and docs pages account, brands, faq, glossary, quick-start, tracking.
  - `lib/billing.ts` (`@polar-sh/sdk` 1.0.2, API 2026-10). Polar customers are linked by our user id (`external_customer_id`); no new DB column.
    - `GET /api/billing/checkout` creates a Pro checkout server-side for the signed-in user.
    - `GET /api/billing/portal` opens Polar's customer portal (cancel, card, invoices).
    - `POST /api/webhooks/polar` verifies the signature (unsigned or forged → 403, tested), then re-reads the customer's current subscriptions from Polar and sets `profiles.plan`. Order-proof and idempotent. A Polar outage never downgrades anyone.
    - Returning from checkout (`/app/settings/plan?checkout=success`) syncs the plan immediately, because a localhost dev server can't receive webhooks.
  - UI: Settings → Plan & usage shows Free vs Pro cards, "Upgrade to Pro" or "Manage billing", and a "Test mode" badge in the sandbox. `/app/upgrade` now redirects there.
  - Env: `POLAR_SERVER` (sandbox default), `POLAR_ACCESS_TOKEN`, `POLAR_PRO_PRODUCT_ID`, `POLAR_WEBHOOK_SECRET`.
  - **Founder steps to test:** sandbox.polar.sh account → create product "Pro" $29/month → an access token → add the 3 values to `.env.local` → Upgrade with Polar's test card. The webhook needs a public URL (the deployed site), so set it up at deploy time.
  - **Tested end to end 13 Oct (Observed, Polar sandbox):** The founder created the sandbox org "Spotlit", product "Spotlit Pro" ($29/month) and an org token; the values are in `.env.local`. The app's own code created a checkout for the founder's account (email prefilled, $29/mo); it was paid with test card 4242 and redirected back to `/app/settings/plan?checkout=success`. `syncPlanFromPolar` then set `profiles.plan = pro` (limits 5 brands / 100 scans), and the customer portal now opens. The founder's account is on Pro (sandbox). Not tested: the webhook (needs the public URL at deploy; `POLAR_WEBHOOK_SECRET` not set yet) and the "Upgrade" click while signed in, in a browser.
  - Not yet: refund policy page (needed for Polar's live review), a real pricing decision, the public pricing page, live mode.
  - **Polar live requirements (checked 11 Oct, polar.sh docs):**
    - Sandbox needs no ID.
    - Live needs three things: (1) an account review (up to 14 days; products, integration and a live website must be ready; Polar may ask for a 100% discount code or a video of the paid flow); (2) KYC via Stripe Identity (passport, ID card or driving licence + selfie); (3) a payout account via Stripe Connect Express in Pakistan.
    - The payout bank account must be in Pakistan, in PKR, and in the owner's name. Polar says Wise / Payoneer / Revolut-type accounts usually fail Stripe's check. SadaPay/NayaPay IBANs are unverified: try one, and use a normal bank if Stripe rejects it.
    - Payouts are manual, minimum $10, with a 7-day settlement delay. Stripe fees: $2/month + 0.25% + $0.25 per payout + up to 1% FX.
    - No test purchases with real cards in production (flagged as card testing); use the sandbox or a 100% code.
    - **Ownership (13 Oct, Open):** the founder has no CNIC yet (their documents show them under 18 for ~3 more years) and planned to pass KYC with a friend's CNIC and bank. Claude advised against it: the KYC person becomes the legal owner and recipient of the money, and posing as someone else is identity fraud that gets accounts frozen with the money held. Recommended instead: a trusted adult family member (parent or older sibling) opens the live Polar account as themselves, with their own CNIC and bank account and full knowledge; the founder works as a team member. **Founder decision (13 Oct):** a trusted friend will be the live Polar owner. Claude's condition: the friend does the KYC himself (his CNIC, his selfie, his bank, with full knowledge); the founder joins as a team member. Ownership can move later via Polar support (invite the new admin → they do KYC → no pending payout → email from the current admin), so plan one move, once the founder has a CNIC, not frequent switches. Paying tools: a SadaPay virtual card (NayaPay as backup), used with the card owner's permission.
  - **Domain (13 Oct):** `tryspotlit.com` is still unregistered (Verisign RDAP 404). Recommended registrar: Cloudflare (at-cost renewals, free DNS and email forwarding) or Namecheap; not Hostinger (we don't need hosting, and renewals are higher). Steps: buy → add to Vercel → Resend domain verification → Supabase custom SMTP → set `NEXT_PUBLIC_SITE_URL`.
  - Note: the new Free limits (1 brand, 10 scans) also apply to the founder's own account until it is on Pro.
- **Superseded 11 Oct by test pricing above — No Pro, no locks (founder, 30 Sep).** Everyone gets everything that is built: full source list, all fixes, many brands, weekly tracking. The only limit is a fair-use cap of 20 scans/month (weekly re-checks count), because search credits are the one real cost. Pricing is to be integrated at the very end of the build.
- **Weekly tracking** (`lib/rescan.ts`, `lib/clients.ts`): the first brand is tracked automatically; it pauses after 30 days without sign-in (cost control, not a Pro feature).
- Removed from the UI: the Pro card and comparison table on `/pricing` (now one "Free while we build" card), the "What's coming" account-menu item, "See what Pro adds" on the scan screen, and the one-brand gate in `/api/scan`.
- Still in the code, unused: `components/app/LockedFeature.tsx`, the Pro/Team plan definitions with placeholder prices (not published), and the `/api/interest` + `feature_interest` plumbing. Sentiment, API access, white-label and priority support are not built and not offered.
- **Dashboard access fixes (30 Sep):** the dashboard filters by a remembered brand cookie (`rr_active_client`). It now switches to the brand just scanned, is cleared on sign-out, and a stale cookie (another account's, or a deleted brand) no longer empties the dashboard. In-app "Run a scan / Add a brand" buttons now go to `/scan` instead of the marketing homepage.
- **Scan engine hardening (30 Sep):** the search API sometimes returns zero results for a valid query (seen on a German discovery question), which silently scored as "not named". The engine and the preview now retry once, then drop the country bias.

## 6. The engine: current state, claim boundary, plan

- **Current (Built 11 Oct, works locally, not yet on the deployed site): ChatGPT is the only answer source.** Every scan question goes to the real ChatGPT app through the Bright Data ChatGPT Scraper API (dataset `gd_m7aof0k82r803d5bjm`, `lib/brightdata.ts`). Founder direction 11 Oct: delete the simulated engine permanently.
  - **Removed 11 Oct:** the simulated answer engine (Tavily search + Gemini writing the answer, `generateAnswer`), `lib/tavily.ts`, the per-question simulated fallback, phrasing/repeat variants and the cold-knowledge poll (no screen used it). Their types stay in `lib/variants.ts` and `lib/cold-poll.ts` because old scans carry the data. `TAVILY_API_KEY` and `SCAN_ENGINE` are gone.
  - **Gemini stays for helper jobs only:** reading a brand's site (`lib/derive.ts`; when the homepage blocks us it now works from the domain alone and the person edits the confirm screen), writing the tracked questions, cleaning rival names, logo-domain guesses and the fan-outs page. It never writes an answer a report scores.
  - **Questions = the prompt engine (Built 11 Oct, `lib/prompt-engine.ts`).** Every number is only as real as the questions, so they come from evidence, not templates:
    - the site read deeply (homepage + up to 6 pages: features, use cases, pricing, customers, integrations, comparisons; `lib/site.ts`)
    - real demand: Google search suggestions for the category, rivals and problems (`lib/demand.ts`, free, no key, ~20–60 phrases, English-style seeds)
    - the confirmed rivals
    - one model call (`gemini-3.6-flash`, Flash-Lite fallback) writes 31 candidates (one spare per topic); code then drops any that name the brand, put rivals outside Comparison/Alternatives, or near-duplicate another, keeps the quota per topic and fills gaps from templates. Time ~20–30 s.
    - Also fixed for this: `derive.ts` no longer defaults the audience to "small businesses" (that made consumer brands such as Allbirds and Roto-Rooter get B2B questions); an unusable audience is now empty.
    - Cost: a scan is now 26 Bright Data records instead of ~8–9 (free tier 5,000/month ≈ 190 brand-weeks).
    - **Tested 11 Oct (Observed):** Pipedrive, Glossier, Roto-Rooter and Allbirds gave specific, searchable questions (e.g. "Best sales CRM for real estate agents", "What should I do if my sewer line backs up into the house at night?", "Cheaper alternative to Rothy's for washable flat shoes"). Flow checked in the dev browser: 25 grouped questions, demand line, loading state, Start over. **Full scan tested live 11 Oct (Observed, Allbirds, founder account):** 26 of 26 answered; 25 in by ~3 min, saved at ~6 min (a dev-server hiccup paused polling); 19 of 26 name Allbirds; topics saved and the Topics column groups them (Discovery 100%, Comparison 0%…). Bugs found and fixed in that test are in the decision history.
  - **Flow:** one request per question, all in parallel, `web_search: true`, upper-case country. Sync `/scrape`, then snapshot polling on 202. Calls share a 240 s budget; once 80% are back the rest get 75 s more. Every request is aborted at the deadline (one hung request made 3 questions take 307 s on 11 Oct). A question with no answer is **left out of that scan**, never guessed. If none answer, nothing is saved and the person sees "ChatGPT didn't answer in time" (`EngineUnavailableError`, 503).
  - **Answer layout (11 Oct):** ChatGPT now answers with headings, product cards with a picture, "Dupple +1" source chips, tables, lists and "Peec AI website" links. The markdown loses most of this, so `lib/chatgpt-html.ts` parses Bright Data's `answer_section_html` (cheerio) into `AnswerBlock`s (`lib/answer-blocks.ts`). They are saved on each question (`blocks`, `links`; JSON, no migration) and `AnswerBody` draws them like ChatGPT. Scoring reads `blocksToText` ("N. Name — note" lines); markdown is the fallback when no HTML comes back. Pictures load from ChatGPT's image host and quietly disappear if they fail.
  - **Sources:** ChatGPT's citation list came back empty on 11 Oct, so sources fall back to the pages it searched and then to the source-chip sites (dupple.com, benchmarq.io…).
  - **Real logos:** brand logos now resolve against the answer's own links and chip sites as well as cited domains (Peec → peec.ai, Otterly → otterly.ai), not only cited pages. Letters show only when no site is known; logos are never guessed for scoring.
  - **Preview:** the scan preview's first finding is now one real ChatGPT answer (1 record, ~30–60 s, `maxDuration` 90). If it fails, the flow continues with no finding, and the competitor list comes from Google "<brand> vs" searches instead (`lib/rivals.ts`, run in parallel, ~6–11 s; a small model call only keeps real competing brands from those names and spells them; it cannot add one). Tested 11 Oct on Pipedrive, Allbirds, Glossier, Casper, Mailchimp, Roto-Rooter (e.g. Mr. Rooter, Servpro, Len The Plumber; "plumber" and "Drano" dropped) and Spotlit (Google autocorrects to "spotlight", correctly returns none).
  - **Labels:** live answers show the ChatGPT logo and "ChatGPT · real answer". Scans saved before 11 Oct are labelled "Older simulated answer" (honest; they cannot be relabelled). The report filter bar says "ChatGPT · real answers" or "Includes older simulated answers". In-app scan copy now says ChatGPT and "a few minutes" (26 questions from 11 Oct).
  - **Tested 11 Oct (Observed):** type check; parser on 4 live answers (cards, tables, chips, links all captured; e.g. HubSpot/Pipedrive/GoHighLevel/Zoho and Peec/Profound/Otterly/Scrunch/Semrush in ChatGPT's order); mocked client (hung request cut at the deadline, error records); and the real `AnswerModal` rendered with a live answer in the dev browser (layout, real logos, 5 ChatGPT pictures loaded, no sideways scroll, no console errors). **Not tested:** a full scan saved through the app by a signed-in user, real credits per scan, and marketing copy (still says "simulated"; see §9).
  - **Earlier live tests (8 Oct):**
    - Country must be upper-case ISO-2 ("US"); lower-case fails the whole request.
    - Real answers are rich markdown: tables, `1.` escapes, medal emojis, source chips ("Baarely+1"). `normalizeAnswer` rewrites them into "N. Name — note" lines, and `rankedBrands` (`lib/brands.ts`) trusts the ranked list over the loose reader. Checked: CRM (HubSpot 1, Pipedrive 2, GoHighLevel 3, Zoho 4) and AI-visibility tools (Profound 1, Peec 2, Otterly 3) came out in the right order.
    - Timing: 2 questions took 54 s. 9 questions in one batch took 206 s, because one retried question landed 2 minutes after the rest. One request per question plus a 45 s grace once 80% are back: 141 s, 8 of 9 answered, and the missing one falls back to the simulation (labelled). A full scan is about 2.5–3 min.
    - `web_search_triggered` came back false even when sources were cited, and `web_search_query` (fan-outs) came back empty in every test. Don't rely on either yet.
    - **11 Oct findings (Observed, live record + the saved Profound scan):**
      - **Sources:** Bright Data's `citations` / `search_sources` / `links_attached` came back empty, but the answer HTML holds ChatGPT's source chips and page links. The saved Profound scan (10 Oct, before the chip parser) had 0 sources on all 7 ChatGPT answers. Fixed: sources = chips (cited sites), using the linked page's real URL when the same site is linked, then the other linked pages. On the live record this gave 10 sources (asana.com/pricing, verdictlane.com, …), up from 0.
      - **Fan-outs:** logged-out ChatGPT often answers from memory without searching (`web_search_triggered: false`, no queries). There are no real fan-outs to capture then; this is not a parsing bug. The Fan-outs page still uses Gemini-suggested queries.
      - **Latency is the biggest engine risk:** single answers took 38–179 s on 10 Oct, and one took **488 s** on 11 Oct. The scan waits at most ~240 s and leaves out unanswered questions, so a slow day can produce thin scans. Proposed fix (Open): run scans as a background job (Bright Data `/trigger` + webhook to our API, answers saved as they arrive, the report fills in), which is how competitors run nightly batches.
      - **Fixed 11 Oct: scans are background jobs** (founder approved). `lib/scan-jobs.ts` + table `scan_jobs` (migration 020).
        - `POST /api/scan` reads the brand, starts one Bright Data snapshot per question (`triggerChatGPT`), and returns a job at once (maxDuration 60).
        - `GET /api/scan/status?id=` (polled every 4 s by the scan page) looks at open snapshots once (`readChatGPTSnapshot`, never waits) and saves landed answers. When all answers are in, or 80% are in plus 2 min of grace, or 12 min have passed, it scores and saves the scan through the unchanged scoring (`prepareScan` / `finishScan` in `lib/scan-engine.ts`).
        - Safety: only one request can finish a job (an atomic flip to "finishing", retaken after a 5 min lease if it died). A second start for the same brand returns the same job. One running scan per user (409 otherwise), so parallel starts can't dodge the monthly count. A missing answer is left out, never scored as "not named". Zero answers fails the job and saves nothing.
        - The scan page shows "N of M answers". The cron now (1) advances unfinished jobs (closed tabs, yesterday's rescans) and (2) starts due rescans as jobs. A rescan therefore finishes on the next daily run, and the diff email and `rescan_runs` row are written then.
        - The preview (`/api/scan/preview`) still makes one short synchronous ChatGPT call (70 s cap) for the confirm-screen headline.
        - **Tested live 11 Oct (Observed):** a real job for Profound (8 frozen questions, the founder's account). It started in 6 s; answers landed at 43–186 s; it was saved at 202 s with 8/8 answers, every answer with sources (2–11 each, 26 source sites), score 85, rank 1, competitors Peec / Otterly.AI / Ahrefs Brand Radar / Semrush. A second start returned the same job, and exactly one scan row was saved. Not tested: the scan page UI in a browser (needs the founder's sign-in) and the cron path (same functions, type-checked).
      - Comparison grids ("Feature | Asana | Monday") are no longer read as rankings (`isCriteriaHead` in `lib/answer-blocks.ts`, used by both the HTML and markdown paths).
    - Limits: comparison tables put criteria in the first column ("Ease"), and branded questions ("Is Asana worth it?") have no ranked list, so their entries are noise. Competitors come from the discovery answer and the confirmed setup, and report "discovered" brands need 2+ answers, which limits the damage. Not yet run: a full `executeScan` save (avoided writing test rows to the DB), real credit use per scan (expected ~9), and the report UI with live data.
- **Before 11 Oct:** simulated answers (Tavily search + one LLM writing the answer), with a live ChatGPT path from 8 Oct.
- **Claim boundary:**
  - Call answers simulated until real-app data is live.
  - Don't show a precise "AI rank" (rank changes almost every run).
  - Don't sell llms.txt or schema as proven levers (studies found no lift).
- **Research (28 Sep, Observed):**
  - Competitors capture real app UIs once per prompt per day.
  - API or simulated answers share only ~15–32% of brands with the real apps.
  - Cheap real-UI data exists: Bright Data (free 5,000 records/month), DataForSEO (~$1.20 per 1k).
  - Details: [Engine research](../marketing/competitors/2026-09-28-engine-research.md).
- **Proposed path (Open, not yet approved by the founder):** truth set (manual checks in the real apps) → real-UI data from one source → mention-rate statistics over repeats.

## 7. Competitor learning

- **Folders:**
  - Written analysis: `marketing/competitors/` (dated md files).
  - Raw screenshots from the founder: `Competitors/<name>/`, e.g. `Competitors/radarkit/` (23 images as of 29 Sep). Look there during any competitor task.
- **Status:**
  - Otterly, Peec and Trakkr have deep August teardowns. Don't redo them; refresh only what changed.
  - Top-5 product shape (27 Sep): [Product shape](../marketing/competitors/2026-09-27-top5-product-shape.md).
  - Onboarding flows (27 Sep): [Onboarding flows](../marketing/competitors/2026-09-27-onboarding-flows.md).
  - Engine (28 Sep): [Engine research](../marketing/competitors/2026-09-28-engine-research.md).
  - RadarKit deep dive (29 Sep), from founder screenshots and the 61-min walkthrough video: [RadarKit deep dive](../marketing/competitors/2026-09-29-radarkit-deep-dive.md).
  - Peec deep dive (29 Sep), from 13 logged-in screenshots and a review video made by RadarKit (biased): [Peec deep dive](../marketing/competitors/2026-09-29-peec-deep-dive.md).
  - **Build reference:** [ReachRadar blueprint](../marketing/competitors/2026-09-29-reachradar-blueprint.md); §6 is the visibility plan (1 Oct).
  - **Website teardown (1 Oct)**, all five marketing sites: pages, header + every mega menu, footer, homepage sections, pricing, copy formulas, design tokens. [Synthesis + website v2 plan](../marketing/competitors/2026-10-01-website-teardown/00-synthesis.md), one file per competitor next to it, and screenshots in `Competitors/<name>/website-2026-10-01/`.
- **Key lessons:**
  - All five share one shape: topics → prompts → responses; visibility, position, sentiment and share of voice; typed sources; then an action/agent layer.
  - Only Trakkr shows value before signup.
  - RadarKit pattern: Track → Analyze → Act. Every metric shows your number, your rank and the top 5, and every table leads to an action.
  - Peec's best ideas: the "Start here 0/4" onboarding checklist, a verdict headline, the chat-style answer view, Domains / URLs / Gap analysis with a gap score, and movers. Its weakness: it only suggests.
  - Crawler access / page readiness (8 Oct). Nobody treats this as a main page:
    - Otterly: a "GEO Audit" tool (crawl as ~20 named bots + a content checker with static-vs-JS, readiness and schema) plus a free Chrome extension.
    - RadarKit: only a free Chrome extension (human view vs agent view, robots/X-Robots per bot, llms.txt).
    - Peec: "Agent analytics" (robots check + Cloudflare bot visits).
    - Profound: "Agent Analytics", server logs via Cloudflare/Vercel/Akamai with bot IP verification, an enterprise upsell.
    - **Proposal (built 8 Oct as Site check, see §5):**
      - merge the two pages into one "Site check" that runs automatically with every scan (no empty state)
      - show only what blocks you
      - push failures into Recommendations and the Overview verdict
      - check readiness for the pages that matter (cited pages, fan-out matches)
      - keep the free crawler tool as a lead magnet
      - real bot-visit logs later, for agencies

    Sources: [Otterly](https://help.otterly.ai/what-does-the-geo-audit-do), [RadarKit extension](https://chromeboard.com/extension/ai-seo-extension-by-radar-omadefoihnikgnonaiofoaojohhfonii), [Profound](https://docs.tryprofound.com/agent-analytics/overview), Peec deep dive §8.
  - Websites (1 Oct):
    - All five show the product as coded HTML right under the hero.
    - All keep a small header (4–6 items, 1–3 quiet mega menus with 3–6 word descriptions).
    - All repeat one closing CTA band on every page.
    - Most build each page type from one reusable template.
    - None offers free use; all five publish conflicting numbers somewhere.
    - About 13 strong pages (RadarKit) can look world-class; scale (Trakkr's ~16,000 URLs) is not the lesson.
- **Method:** research from public pages, docs, YouTube and reviews. For no-card trials the founder signs up and logs in themselves; Claude then explores.

## 8. Design and performance rules

- Dark theme is locked. Premium, trustworthy, simple, easier than competitors. Sentence-case labels, soft rounded cards.
- **Colour system (Built in code 8 Oct, option B; the founder called it "the best approach"):** black + white, one soft-gold spark, and cold bluish-white light. `--accent` is white (emphasis, the lit state; ~570 uses re-skinned from one token block in `app/globals.css`); neutrals are true greys with no blue tint. `--spot` `#ecd08c` is the only brand colour, under ~5% of a screen: the logo's spot, "You" (your row, chip, line, radar polygon, highlighted mention), the `[01]` index numbers, source pings on the globe, the scan box focus ring, and the globe's rim: a thin gold line at the top centre that fades to cold white at the flanks, with a gold tip on each signal arc ("cold world, gold spotlight on you"). The globe's haze stays cold on purpose: a wide gold haze read brown. `--light` `#d6e3ff` (cold bluish white, added at the founder's request) is for everything that glows: hero haze, globe rim, card top-lines, radar beams, chart area fills. It is used at low alpha only, never as a fill, text or border colour, so there is still no blue accent. A warm-white light read beige/brown on black in a side-by-side test, and the gold dots pop against cold. Rules: gold is never used for status or for light; green/red only for ▲▼ changes; `--danger` red for errors, blocked and limit reached; amber warnings were removed (neutral or red instead). App charts: `components/app/report/palette.ts` SERIES = you gold, then silver, clay, steel, sage, mauve (checked on `#101010`: all >= 6:1 contrast, closest pair dE 28 normal / 15 under colour-blind simulation); "Your site" is gold in the source mix. Marketing mock-ups use the same tones as the real app. Checked 8 Oct: `tsc` clean; no blue colour literal left except Google's own button colour and the steel series colour; desktop and phone screenshots of home, /demo (the real app), pricing, product, compare, agencies, docs, a blog post, sign-in, scan, tools, about and research look consistent, and none of 12 pages scrolls sideways at 390px. Not committed or deployed. To fall back to pure black + white: set `--spot` to white and replace the few hard-coded gold literals (globe shader/canvas, some chart strokes).
- **Type scale (Built in code 8 Oct; founder: the text felt heavy and large next to Profound, Peec and Trakkr):** measured at 1440px on 8 Oct. Profound: title 48px / weight 500, body median 14px, weights 400-500 only. Peec: title 64px / 400, section 39px / 500, body 14px. Trakkr: title 32px / 600, section 26-28px / 600, body 12.5px. Spotlit before: home title 72px / 590, section title 48px / 590, body 15-17px, weights 450-650 everywhere. After: home title 48px / 500, page title 44px, section title 34px, sub-title 24px, card title 20px or 17px, lead 16px, body 14px, labels 13px, with only the weights 400, 500, 550 and 600 and a more open line-height (1.08-1.14 on titles). The home page now measures body median 14px with 76% of text at 400 and 21% at 500 (Profound: 83% / 17%). The step names in `app/globals.css` (`text-display-72` is now 48px, and so on) were kept so ~700 call sites did not need renaming; the comment above the tokens maps names to pixels. In the app: page title 24px, KPI numbers 28px, card titles 14px / 550. Rule for new UI: use the tokens, and no weight outside 400/500/550/600 (no `font-[590]`, `[620]` or `[650]`).
- **Scan field (Built in code 8 Oct; founder: the hero domain input felt heavy next to competitors):** one slim field, no card around it: 480px wide at most, 48px tall (Trakkr's is 46px with 14px text and a 13px / 500 button), 14px text on desktop and 16px on phones (16px stops iOS from zooming on focus), button 13px / 500, trust line 12px, a hairline ring on a barely-lit fill, and the gold ring when you type. The same `.scan-field` styles serve the home hero, the closing bands, the free-tool pages and the docs search. Buttons everywhere use weight 500, and the auth and scan forms use 44px buttons.
- Marketing pages must stay static (no cookies in shared chrome; signed-in state comes from `/api/me` on the client).
- **Header sign-in state without a flash (fixed 8 Oct):** static pages used to show "Sign in / Scan free" for ~1s after a refresh before /api/me switched to the avatar + Dashboard. Now `lib/viewer-hint.ts` keeps a UI-only hint (name/email, never a credential) in localStorage, a tiny script in `<head>` marks `<html data-auth="in">` before paint, and CSS shows the right header slot; /api/me still decides and rewrites or clears the hint, and both sign-out menus clear it. The app shell saves it on load. Checked with a slowed-down reload in a headless browser.
- No Lenis or global GSAP. three.js only in the homepage hero on desktop after idle. CSS reveal animations.
- Inside the app: **one-shot report animations only** (cards rise, lines draw, bars grow, radar sweep, 3D tilt on KPI cards). The founder asked for these on 28 Sep and 1 Oct; they are honoured by `prefers-reduced-motion`. No looping motion.
- **Always a real graph (founder, 11 Oct):** trend cards and KPI sparklines show a line graph from the very first scan (one scan = a flat line with the point at the end). Never progress bars or "trend appears later" text. Built in `TrendChart.tsx` and `Kpi.tsx`; the old single-scan bar view was removed. Trend graphs added the same day: Sources "Most-read sites over time" (share of citations per site), Prompts "Visibility over time" (follows the topic picked), Competitors "Share of voice over time".
- Check real speed with PageSpeed Insights on the deployed URL; local Lighthouse is noisy.

## 9. Not built / known gaps

- **Payments/checkout:** Polar sandbox integration built 11 Oct (test pricing, see §5 Plans). Not live: needs the founder's Polar sandbox values, then a production account (KYC + review + refund policy page) and the webhook URL on the deployed site. Users still can't change their own plan (018); only the service role/webhook can.
- **Real AI-app data:** ChatGPT is the only engine and works locally with real calls (11 Oct), but is not on the deployed site.
- **Marketing copy is now wrong:** /about, /contact, /method, /docs, the compare pages, MethodCard and Pillars still say answers are simulated and that we don't read ChatGPT. Rewrite before launch, once the deployed site runs on Bright Data. Perplexity, Google AI Mode and Gemini are not built; Bright Data has scrapers for them (§6).
- **Promised but missing:**
  - Sentiment and "API access" are listed in plan features but have no clear implementation.
  - The report source table says "full source list · coming soon".
- **Not built:** Google/magic-link save screen in the scan flow; daily free tracking; RadarKit-style agents/content actions; GA4 analytics; multi-country tracking.
- **Visibility gaps after v2 (1 Oct):** topics are fixed buyer topics (no user topics, and questions can't be added or archived after the first scan, so brands scanned before 11 Oct stay on their old 7–8 questions); fan-outs are predicted, not captured; "Links to competitors" (outbound links on cited pages) not built.
- **Tech debt:**
  - The rate limiter is in-memory only (`lib/rate-limit.ts`), so it resets per server instance.
  - Duplicate migration numbers (004, 005, 006).
  - Dead code (`lib/ai.ts`, `lib/providers.ts`).
  - Stale comment in `lib/rescan.ts` (says tracking is Pro).
- **Found while writing the docs (1 Oct; Open, not fixed):**
  - **Fix results "After" side:** it is the newest scan at the moment you press Mark done (`app/api/recommendations/route.ts`). Marking done straight away compares a scan with itself.
  - **Tracking schedule:** the page says "Every Monday", but the cron runs daily and re-scans about 7 days after the last scan, at most 5 per run.
  - **Stale "Pro/Team" text** about tracking remains in the Tracking page and `/api/clients`.
  - **Label mismatches:** "Results", "Go to Fixes" and "Go to AI access" don't match the nav labels Fix results, Recommendations and AI crawler access.
- **Unknown:** conversion, retention, real users, and whether the deployed site matches the local code.

## 10. Moving to another computer

1. On this computer: commit and push everything (`git add -A`, `git commit`, `git push`).
2. On the new computer: `git clone https://github.com/11reachradar-ux/ReachRadar.git` (or `git pull`), then `npm install`.
3. Copy `.env.local` by hand through a safe route (password manager). It is not in git, on purpose.
4. The first message in a new session: "Read AGENTS.md and docs/PRODUCT_CONTEXT.md first."
5. Local assistant memory and chat history stay on the old computer. This file and `MARKETING_CONTEXT.md` carry the context.

## Decision history

- **11 Oct (live 26-question test + Competitors → Manage, Built):** The founder said yes to the next step and to a real test ("jitne bhi bugs mile, fix karo"). Built Competitors → Manage (§5) with migration 021 applied on Supabase (no backfill: old pre-ChatGPT scans carry junk rivals like "GPT", "LLMs", "Engine Optimization"). The live Allbirds scan found these bugs, all fixed:
  - **Topics were never saved:** the scan flow dropped each question's topic when starting a scan (`ScanFlow.tsx` sent only text + slot). The test job was patched in the database before it finished.
  - **Curly apostrophes:** "Rothy’s" became "Rothy s" (`clean()`), and "Rothy's" never matched ChatGPT's "Rothy’s". Both now match (`scoring.ts`, `verdict.ts`).
  - **Junk "brands found in answers":** a material table ("1. Hemp — plant fiber", "5. Cork") ranked Hemp and Cork as brands ("7 questions go to others, mostly Hemp"). A one-word name the same answer also writes in lower case is now a thing, not a company. Products collapse to their maker using the answer's own links ("Cariuma OCA Low" → Cariuma, "Thousand Fell Court" → Thousand Fell).
  - **False "ChatGPT search can't read your site":** our site check got HTTP 429 (rate limit) from Allbirds and called it a critical block. A 429 now waits and retries once; still 429 = unconfirmed, never "blocked". Only web pages are scored (Shopify's `/agents.md` was scored as a page).
  - **Scan "lost":** one failed read of the job showed "This scan was lost" while the job was fine. A failed read now throws (the page retries), and the page only gives up after 3 missing checks in a row.
  - **Progress steps lied:** every step showed done while 5 of 26 answers were in. "Asking AI" now stays active until 80% of answers are in.
  - **Short names:** "On" (any name or alias of 3 letters or fewer) matched every "on". They now match case-sensitively.
  - Note for the founder: Allbirds is now a tracked brand in the founder's account (weekly, 26 records a week). Turn tracking off in Brands if it was only a test.

  Source: chat, 11 Oct; `supabase/migrations/021_client_competitors.sql`, `lib/clients.ts`, `components/app/report/ManageCompetitors.tsx`, `app/api/clients/competitors/route.ts`.
- **11 Oct (questions + data-leak fix, Built):** The founder asked to act on the 80/20 tracking plan, with the most weight on reading the site well and questions people really ask ("90–95% chance", never generic). Built in order:
  - **Leak fixed:** `getPromptSetForDomain(domain, ownerId)` and `getPreviousScan(domain, ownerId)` in `lib/store.ts` now only return the same user's data (they matched by domain across all users, so one account could inherit another's locked questions and previous scan). Callers updated: scan engine, scan jobs, preview, recommendations.
  - **25 questions in 6 topics** from the prompt engine (site + Google demand + rivals, one model call, code checks; §6). Topics are saved per question as `kind`, and the report's Topics column uses them.
  - **Competitors never empty:** Google "<brand> vs" rivals fill the list when the live answer is late (§6, Preview). It is real search demand, so the 8 Oct rule "no rivals from a model's memory" still holds.
  - **Audience:** no more "small businesses" default; consumer brands now get consumer questions.
  - **Flow fixes:** an aborted question request no longer ends the loading state of the request that replaced it (in dev it showed the old templates for 30 s); honest timing copy ("Up to a minute", "about 30 seconds", "a few minutes").
  - Cost: 26 Bright Data records per scan. Source: chat, 11 Oct; `lib/prompt-engine.ts`, `lib/demand.ts`, `lib/rivals.ts`, `components/scan/ScanFlow.tsx`.
- **11 Oct (helper AI for launch, Claude recommendation, Open):**
  - keep Gemini Flash-Lite (`lib/gemini.ts`) for site reading, prompt ideas and basic article drafts
  - free tier while building; at launch, turn on Google billing on the same key with a small budget cap. The paid tier means customer data is not used to train Google models, gives higher limits, and is required for EEA/UK/Swiss users. Estimated ~$0.02 per new scan
  - no other free models (Groq/GitHub entries are already dead)
  - OpenRouter only when agents or a stronger writer are needed: it is one more OpenAI-compatible entry in `PROVIDERS`
  
  Source: chat, 11 Oct; [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing).
- **11 Oct (AI API split):** The founder asked whether competitors use AI APIs beyond answer capture. Answer: yes, two layers. Tracked answers come from real-UI scraping (their own scrapers; ours is Bright Data), never an API. Everything else uses LLM APIs: prompt suggestions, reading answers (brands, sentiment, themes), recommendations, content writing and agents. The founder wants OpenRouter for that helper/agent layer (Open, not built; Gemini Flash-Lite does the helper jobs today). Note: plan limits stay in our app (`lib/entitlements.ts`); OpenRouter only caps spend per key.
- **11 Oct (tracking research):** The founder asked how tracking works and how competitors make their engines accurate. Findings:
  - their accuracy comes from volume: one answer per prompt per engine per day over 25–100+ prompts in topics, real UI capture, domain-keyed competitors and aliases, failed runs not counted
  - we ask ~8 prompts once a week, so one answer moves visibility ~12 points
  - entry tiers: RadarKit 9 (15 prompts, 72 h) / 9 (50, daily); Profound 9 (50, ChatGPT, daily); Peec ~€89 (25–50, daily)
  - Bright Data makes 25 prompts weekly free for ~45 brands
  
  Proposal (Open): 25 prompts in topics, editable; competitor list + aliases; rolling rate with noise and completeness; fix the cross-user prompt-set leak; start every due rescan. Note: [tracking engine research](../marketing/competitors/2026-10-11-tracking-engine-research.md).
- **11 Oct (sentiment):** The founder asked whether RadarKit's Sentiment and Comparison exist in Visibility. Comparison already did (Competitors page); Sentiment did not. Built Sentiment as above, with themes grouping (RadarKit lists near-duplicate phrases separately) and negative themes turned into actions. Visibility is now feature-complete for launch; next is feedback-driven polish, then Fixing, then agents after launch (founder). Source: chat, 11 Oct.

- **11 Oct (settings):** The founder sent RadarKit's Settings screenshot (Profile, Brands, Upgrade, Team, Security, Developer; weekly report toggle, feedback, danger zone, sign out) plus our old Account page, and asked for a complete, friendly Settings by 80/20. Built the four sections above; skipped what Spotlit doesn't have yet rather than show "coming soon". Weekly email = the per-brand weekly check (same `/api/clients` PATCH as Tracking), so no new DB column. Source: chat, 11 Oct.

- **8 Oct (new logo live):** The founder said the fan + spot logo did not look as clean or premium as Profound and Peec. Claude measured both competitors (mark about 1.0 to 1.15 times cap height, one colour, one solid object, small corner radius), compared about 45 marks, and the founder chose the **shifted-halves disc**: a disc cut in two with the halves shifted, plus the wordmark "Spotlit" (Inter Display 500, outlined, with a gold "i" dot). Built: `components/chrome/Wordmark.tsx` (full logo as outlines), `SpotlitMark.tsx`, `app/icon.svg` and `marketing/brand/spotlit/spotlit-mark.svg` and `spotlit-icon.svg`. Everything on the site and in the app renders through those two components. Known: Claude advised the S-tile instead because the shifted halves do not read as an S; the founder chose this one. Not done: OG images, social avatars, a trademark search. Source: chat, 8 Oct.
- **8 Oct:** The founder asked how rivals handle crawler access and page readiness. Research showed nobody makes it a main page (Otterly GEO audit tool, RadarKit free extension, Peec/Profound bot logs). Built **Site check**: the two pages are merged, it runs on its own, it is silent when fine and alarms when an AI tool is blocked. The founder confirmed cost is not a worry: HTTP only, weekly. Also fixed the Overview trend chart staying 640px wide on phones (`useWidth` now uses a callback ref). Source: chat, 8 Oct.
- **8 Oct (accent colour):** The founder said the blue accent on the dark theme is the biggest limit on a premium, trustworthy look and liked Profound's black + white. Claude proposed A (pure black + white) or B (plus one soft-gold spotlight, recommended). The founder chose B ("very clean, simple, trustworthy and premium") and Claude built it across the site and the web app (§8). Asked whether it is at Profound's level, Claude said: same clean base, one step ahead on identity, the globe haze reads slightly brown. The founder confirmed B ("the best approach") and asked for a cold bluish white for the light, which replaced the warm white and the gold haze (`--light`). Source: chat plus screenshots of Spotlit, Profound, Peec and Trakkr, 8 Oct; code in `app/globals.css`, `components/app/report/palette.ts`.
- **8 Oct (type size):** The founder said Spotlit's text looks too big and heavy, and that Profound, Peec and Trakkr use small, premium sizes, and asked for the whole site and app to be re-sized the same way. Claude measured the three live sites (computed styles at 1440px), set the scale in §8 (home title 72px to 48px, section titles 48px to 34px, weights 590/620/650 to 500/550/600) and re-checked the screenshots at desktop and phone width. Source: chat, 8 Oct; `app/globals.css` (type tokens), measured with a headless-browser type census.
- **8 Oct (gold as the spotlight):** After the cold light the founder said the site no longer felt gold-integrated (the old globe was gold, now only the logo dot was) and asked either to remove gold or to use it properly as Spotlit's light; he also said the hero domain input felt heavy. Claude kept gold and gave it one job: the globe's thin gold rim line and arc tips on a cold world, the gold focus ring on the input, plus the existing logo, "You" and index touches. The hero field was slimmed to Trakkr's proportions (see the scan field rule in §8). Source: chat plus two hero screenshots, 8 Oct; `components/home/GlobeGL.tsx`, `components/home/RadarGlobe.tsx`, `components/sections/ScanForm.tsx`, `app/globals.css`.
- **8 Oct (header flash):** The founder reported that a signed-in refresh briefly shows the signed-out header. Cause: static marketing HTML plus a late /api/me. Fixed with a pre-paint localStorage hint (see §8). Source: chat + screenshot, 8 Oct.
- **8 Oct (hero demo frame):** The founder asked to drop the fake browser bar above the homepage app demo (dots, breadcrumb, Live sample, Full screen) and frame it like Profound/Peec. Now it is just the app in a thin 14px-radius frame (`components/home/AppDemo.tsx`). The "N" he saw on the sample account avatar was the Next.js dev badge (dev server only); it is now hidden inside the embedded demo (`app/demo/page.tsx`). Source: chat + screenshots, 8 Oct.
- **8 Oct (report page deleted):** The founder found Scan history opening the old standalone report and asked to delete it permanently. Claude flagged that it also served Share report, the clients list and weekly emails; the founder chose "delete + redirect to app" (no public share for now). Built as above (§5); privacy policy statement updated to match (reports only inside the dashboard). Source: chat, 8 Oct.
- **3 Oct (rename built):** On the founder's go-ahead, ReachRadar became **Spotlit** in the code, with the new fan-and-spot logo (see §3 "Name"). Source: chat, 3 Oct.

- **3 Oct (name question):** The founder asked whether to keep ReachFlow / ReachRadar or choose a more premium name before launch. Claude recommended one new invented name for both before buying the domain (see §3, "Name"). The decision is still open. Source: chat, 3 Oct; domain checks on 3 Oct.
- **3 Oct (homepage demo = real app):** The founder said the homepage demo did not match the real dashboard and asked for it to be 100% the same. The Overview body was extracted into a shared `OverviewReport`, served at `/demo` with fixture scans, and embedded in the hero in place of `ProductShowcase` (deleted). Checked in dev at 1440px and 375px; the production build passes. Source: chat plus screenshots, 3 Oct.
- **3 Oct (payments setup):** The founder is ready to build real AI + payments and asked which Pakistan-friendly tool to sign up for. Claude recommended Polar (merchant of record) on the main skardu9988 account; OpenRouter later for paid AI credits with auto-recharge and a spend limit. Checked Polar docs on 3 Oct: Pakistan is a payout country (via Stripe Connect Express to a bank, so Payoneer is not needed for Polar); fees as in §3; Polar bans selling marketing services/lead generation, so ReachRadar must be described as SaaS analytics software. The founder started Polar onboarding (step 2, business details). Sources: polar.sh/docs/merchant-of-record/supported-countries, /fees, /acceptable-use.
- **1 Oct (docs + guides):** The founder asked for docs and blog pages after studying Profound's and Trakkr's. Built: `/docs` with 16 pages and its own docs chrome, `/guides` index with 3 articles. Writing the docs surfaced six app bugs and mismatches, listed in §9. Effect on users is unknown.

- **Jul 2026:** ReachFlow ecosystem thesis locked. ReachRadar = Product 1, a free AI visibility check. Ladder Check → Track → Fix.
- **19 Aug:** Product loop Scan → Fix → Prove → Growth. Deep teardowns of Otterly, Peec, Trakkr and others in `marketing/competitors/`.
- **26 Sep:** Dark premium redesign of site, report, auth and app. Copy made honest (simulated engine, no unsourced stats). Performance rules set. The founder asked to study five competitors, RadarKit first, before more building.
- **27 Sep:** Top-5 product-shape and onboarding research done.
- **28 Sep:**
  - Scan flow rebuilt: read site → confirm → scan.
  - A free account became required for the scan (preview stays open).
  - Brand report rebuilt Otterly-style.
  - Engine named top priority; engine research done.
  - Simplicity-first rule made permanent.
- **1 Oct:** The founder set the visibility / tracking UX as the focus (agents later), with full freedom to redesign and advanced UI allowed. Claude wrote the plan in Blueprint §6:
  - one question per page
  - an AI Radar visual
  - metric+rank cards
  - a prompt page + answer modal
  - Sources Domains / Pages / Gaps
  - Competitors Comparison / Manage
  - a new Fan-outs page with "Your page?" coverage
  It also flagged that RadarKit-level value needs real multi-engine data (Bright Data free tier is the cheapest unlock).
- **1 Oct (test):** The founder asked for a whole-app test by two mindsets (agency expert, non-technical owner) and fixes. The main findings:
  - each page showed a different brand
  - Recommendations told the brand to get listed on rivals' own sites, repeated items and led with schema
  - the visibility map axis ran to 150%
  - duplicate brands
  - conflicting ranks (#1 of 6 vs #1 of 21)
  - the scan flow suggested products as competitors
  - jargon and layout overlaps
  All were fixed the same day. Open: competitor management, real engines, sentiment. Source: chat, 1 Oct; [test notes](notes/2026-10-01-two-persona-test.md).
- **1 Oct (build):** The founder approved the plan ("RadarKit structure + Peec clarity", keep the Overview visuals they like, full freedom within 80/20). Claude built Visibility v2: verdict lines, ranks on KPIs, Brand ranking card + View-all modal, AI Radar, answer modal, Latest answers, prompt page with 4 tabs, Topics column, Sources tabs with gap score and citation rank, Competitors comparison, per-prompt Fan-outs (moved from Site audit), Start here checklist. Found and fixed a ranking honesty bug: only 5 tracked rivals were counted, so the leaderboard hid brands that real answers ranked higher; now ranked list entries seen in ≥2 answers count too. Checked on screen in the 1 Oct test (above). Source: chat, 1 Oct; code in `components/app/report/`, `lib/report-metrics.ts`, `lib/fan-outs.ts`.
- **1 Oct (sidebar):** The founder asked for an open/close sidebar and a better shape, after looking at Profound and Otterly. Built: collapsible icon rail, Site audit merged into Improve (3 groups instead of 4), Manage pinned to the bottom. Not yet checked on screen (browser pane not signed in).
- **1 Oct (later):** The founder set the launch order: real AI source → payments → live on vercel.app → 80% marketing, domain later. Claude agreed with the order and proposed four changes (real-UI source over the API, domain before launch, merchant-of-record payments, polish cap); see §3. Source: chat, 1 Oct.
- **11 Oct:** The founder asked to delete the Tavily + Gemini simulated engine permanently (ChatGPT only), to show answers exactly like ChatGPT (pictures, links, layout), to use real logos instead of letters, and to make scrollbars thin everywhere. Claude did all four. Gemini was kept for helper jobs because site reading and question ideas depend on it. Old simulated scans stay labelled as such, and deleting them is the founder's call. Global thin scrollbars live in `app/globals.css`, and the modal body never scrolls sideways. Source: chat + screenshots, 11 Oct.
- **11 Oct (Supabase + engine audit):** The founder connected the Supabase connector and asked Claude to finish the remaining work. Claude confirmed the connected project is ours. It applied the missing `feature_interest` table, a guard so users can't make themselves Pro (018, needed before payments), and a policy/index cleanup (019), all tested. It also fixed empty ChatGPT sources (read from the answer HTML chips and links) and comparison tables being read as rankings. It found slow Bright Data answers (up to 488 s) to be the main engine risk. Source: chat + Supabase connector, 11 Oct.
- **11 Oct (background scans + test pricing):** The founder approved background scans (built, tested live 8/8). They then asked for a quick test pricing (one free, one paid) to test Polar end to end, with real pricing decided later. Built Free/Pro test limits and the Polar sandbox checkout, portal and webhook (§5). Source: chat, 11 Oct.
- **8 Oct:** The founder chose Polar (payments) and OpenRouter (AI API), then dropped OpenRouter the same day in favour of real-app answers, and then chose Bright Data. Claude built the ChatGPT adapter the same day; the founder added the key, and Claude tested it live and fixed country codes, markdown/table reading and slow-question handling (§6). Claude explained that direct model APIs are not the real apps either and that competitors scrape the real UIs. It proposed Bright Data (5,000 free/month) as the engine source (§3, Open). Source: chat, 8 Oct.
- **29 Sep (later):** Onboarding v3, built at the founder's request because v2 was "below competitor level".
  - Separate pages for brand (with country + language), competitors (logos + domains) and questions (switchable, AI ideas, own questions).
  - Full-width header and a full-bleed right stage.
  - The market is stored per question.
  - Not yet run end-to-end with a real account. Source: chat; `components/scan/*`, `lib/markets.ts`, `app/api/scan/prompts/route.ts`.
- **1 Oct (website teardown):** All five competitor websites were broken down page by page, with each mega menu opened. A website v2 plan was written: header with two mega menus, a closing scan band, about 11 new template pages, and a weekly honest post. Nothing is built until the founder approves. Source: [Website synthesis](../marketing/competitors/2026-10-01-website-teardown/00-synthesis.md).
- **29 Sep:**
  - Free plan + onboarding v2 (domain → confirm → account → scan → dashboard), Pro "coming soon" with "Notify me".
  - Sign in removed from the header then restored the same day.
  - RadarKit made the main reference (screenshots + walkthrough analysed).
  - This product context file was created so context survives a switch to another computer.
