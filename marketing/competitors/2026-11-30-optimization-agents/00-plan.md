# Spotlit optimization system + agent: plan (proposal, 30 Nov 2026)

**Status:** Built 30 Nov 2026 (Phase 0–4 in one go, founder direction), not deployed. What was built and tested: PRODUCT_CONTEXT §5 "This week". Left out on purpose: extra runs per move, GitHub PR / CMS publishing (see §7).
**Source:** founder request in chat, 30 Nov 2026: research how competitors built the "improve AI visibility" layer and agents, then design Spotlit's version with extreme 80/20 and a different angle.
**Evidence (dated notes in this folder):**
[01 Profound](01-profound.md) · [02 RadarKit + Trakkr](02-radarkit-trakkr.md) · [03 Peec, AthenaHQ, Scrunch, Writesonic, Otterly and others](03-mid-market-action-layers.md) · [04 Execution-first tools (Outrank, OTTO, AirOps, Ahrefs Agent A, Theo…)](04-execution-tools.md) · [05 What actually moves AI visibility](05-what-moves-ai-visibility.md)

## 1. What the market built (short)

Every tool runs the same loop: **spot a gap → sort it (technical / own pages / other sites / accuracy) → score it (formula never published) → attach evidence → hand off (brief, draft, CMS push, email) → mark it on the chart.**

| Who | What their "improve" layer is (Nov 2026) | Price for it | Weak spot |
|---|---|---|---|
| Profound | Weekly "Suggestions" → Projects → agents with triggers (schedule, metric drop, web monitor), Allow/Ask/Block approvals, CMS publish | Enterprise only; Starter/Growth retired Sep, trial gone Nov (Reported) | No self-serve, no published proof method, "too broad" suggestions |
| Trakkr | Ideas → 3 picks each Monday → Actions (Ready / In progress / Measuring) → apply via CMS or GitHub PR, draft, or **work order for Claude/Cursor/ChatGPT** → **frozen measurement plan + verdicts** | $100 / $500; Managed $2,500/mo | Complex, constant renames, metrics often need GSC or logs |
| RadarKit | Plan agent → strategy sheet → Content / Outreach (sends from Gmail) / Reddit agents, Brand Kit | $29 / $79 / $139 | No measurement loop at all |
| Peec | Actions on every plan, general agent (21 Oct), Routines (25 Nov) | $95+ | Its own docs say Impact "doesn't establish" cause |
| AthenaHQ | Approve edit → CMS push → re-checks the live page ~24 h later | $295+; bought by Bloomreach 16 Nov | Generic advice, credits |
| Scrunch | AI-bot-only pages at the CDN edge | Enterprise; bought by Sitecore (Jun, ~$225M reported) | Near cloaking, unchecked results |
| Writesonic | Articles + CMS push + Outreach Agent | Action Center from $499, full on Enterprise | Everything marked high impact |
| Outrank | Daily articles, auto-publish, link exchange, now sells "get recommended by ChatGPT" | $99 | Google link-spam risk, proves Google volume, not ChatGPT |

**Market moves that matter:** the big players are going up-market or being bought (Profound enterprise-only; Scrunch → Sitecore, AthenaHQ → Bloomreach, Semrush → Adobe on 28 Apr, XFunnel → HubSpot, whose AEO tool is $50/mo standalone since 14 Apr). Agents are now cheap and common (RadarKit $29, Ahrefs Letaido $99, Peec). **"We have an agent" is no longer a difference.**

## 2. What actually moves ChatGPT (evidence, mostly vendor studies, correlation not cause)

Push (best evidence × lowest effort for a small company):
1. **Crawler access**: a gate, not growth (OpenAI docs). Strong.
2. **Get named on third-party pages ChatGPT already cites for your questions.** In one Ahrefs test, 94% of an established brand's new mentions came from other sites' pages; r = 0.64 in a 95-brand study. Medium.
3. **Own "official facts" pages** (pricing, features, who it's for, honest X vs Y). ChatGPT took 57% of its citations from vendors' own sites in one Oct 2026 test; its searches add "official", "price", "2026". Medium.
4. **One question per page; the title and first paragraph match the question.** The only page feature that held up within a site (+14–15%). Medium.
5. **Review profiles exist** (Trustpilot / G2 / Capterra). No profile ≈ 1% citation rate; 1–13 reviews ≈ 53.5%. Stars don't matter. Medium.

Don't push: llms.txt (97% never read), schema "for AI" (no lift), page speed, Princeton-style rewrites, self-ranking listicles (risky), mass AI pages (Google spam policy now covers AI Overviews), Reddit seeding (Reddit closed public API 31 Oct and RSS 13 Nov), backlink exchanges.

**Speed and noise:** only ~14–35% of ChatGPT answers search the web; ~46% of unprompted mentions come from model memory, which changes only with a new model. New pages: ~10% cited on day 1, ~42% by day 30, more than half never. Answers are unstable (same brand list in <1% of runs). **So proof needs several runs, a 3–6 week window, and a label: did ChatGPT search or answer from memory?**

**Found in our own engine:** `lib/brightdata.ts:260` sends `web_search: true` on every question. Graphite (Aug 2026) found forced search shifts visibility ~20 points on prompts that don't search on their own (noise is 3–4). Our numbers may differ from what real users see. Test this first (§6, Phase 0).

## 3. The different angle

Competitors solve **"do more GEO work"** (more articles, more outreach, more agents).
Spotlit solves **"which work actually works, for a founder with 2 hours a week."**

> **Others give you an agent that writes more. Spotlit gives you 3 moves a week, drafted and ready, and a receipt for each one: did ChatGPT start naming you or not, measured on real ChatGPT answers.**

What makes it hard to copy:
1. **Receipts on real ChatGPT app answers**, not API answers, GSC clicks or bot fetches (Trakkr's metrics). Our metric is the one the customer cares about: "named in X of N answers".
2. **"Can this question move soon?" label per question** (searched vs memory). We tell founders honestly where effort pays in weeks and where it doesn't. Nobody does this in the UI.
3. **Open scoring.** We publish how moves are ranked. Every competitor hides it.
4. **Fix Library = the data spine.** Every move's verdict is stored. Over time Spotlit knows "getting onto a cited listicle worked for 7 of 12 brands, median 23 days". That ranks future moves, and we publish it monthly as original data (Profound-style studies, but about outcomes). It is the July 2026 thesis, "what actually worked", finally built.
5. **Done-with-you, not autopilot.** The founder ships every move: no auto-publish, no auto-send, no bots. Safer, cheaper, and what buyers say they trust.
6. **Under $29, no credits.** Proof and moves at a price no proof-first tool offers (Trakkr $100+, AthenaHQ $295+, Profound enterprise).

## 4. The system (structure)

```
TRACK (built)            BRAIN (new)             HANDS (new)                 PROOF (extend Results)       LEARN (new)
real ChatGPT answers --> signals -> moves -->   ready drafts, founder  -->  frozen bet -> verify step -> Fix Library
sources, gaps, rivals    rules + open score     ships them (copy, email,    -> ChatGPT re-check ->        earned rate per
site check, sentiment    3 picks every Monday   work order, Content)        verdict + chart marker        move type, feeds score
searched/memory label                                                                                     + monthly public report
```

### 4.1 Brain: signals → moves (rules first, the model only writes drafts)

Five move types in v1. Each has a plain trigger on data we already collect, an evidence block, a draft, a verify check and a window.

| Move | Trigger (rule) | Draft the agent writes | Founder does | Verify (automatic) | Window |
|---|---|---|---|---|---|
| **Unblock** | Site check: AI search bot blocked, or key text only in JavaScript | robots.txt fix, or a work order | paste / deploy | re-run Site check | 14 days |
| **Get on a cited page** | A third-party page cited 2+ times for questions you lose; names rivals, not you (Sources gap score) | short pitch to the author/editor, from brand facts | sends it from their own mail (mailto / Gmail compose link) | weekly fetch of that page: does it name you now? | 42 days |
| **Answer page** | A lost question where ChatGPT searches, and your site has no page for it ("no page yet" in AI searches) | facts page / honest "X vs Y" / alternatives / "best X for Y" (no self-ranking #1), via the existing Content writer; title + first paragraph = the question | publishes (copy HTML, or work order for Claude/Cursor/Lovable/v0) | URL live and readable by the AI crawler | 28–42 days |
| **Fix what AI gets wrong** | The same wrong fact or negative phrase in 2+ answers (Sentiment data) with its source page | correction for your own page, or a correction request to the source | edits / sends | re-fetch the page | 42 days |
| **Reviews & profiles** | No profile on the review sites ChatGPT cites in your category, or ChatGPT Business Hub not claimed | profile text from brand facts + a review request to real customers (never fake) + Business Hub steps | creates profile, sends request | profile URL live | 42 days |

**Open score (shown as "Why this move"):**
`score = questions at stake × can-move (searched 1.0, memory 0.3) × lever weight (evidence from §2) × reach (how often that page or site kind is cited) ÷ effort (minutes)`.
Later, the lever weight is replaced by the Fix Library's real earned rate.

**Queue hygiene (Trakkr + AthenaHQ):** 3 picks every Monday, max 10 in the queue, duplicates merged, a move retires itself when its trigger is no longer true, open moves expire after 21 days, dismiss asks for a reason (one tap).

**Brand facts (one card):** what you do, who it's for, price, 3 differentiators, proof facts. Pre-filled from the site read (`lib/derive.ts`), the founder confirms once. Every draft uses it.

### 4.2 Hands: how a move gets done

v1 channels only (no integrations to build or maintain):
- **Copy** (text, HTML, Markdown).
- **Open email** (mailto / Gmail compose link). We never send from our servers, so there is no spam or deliverability risk.
- **Work order**: one copy-ready prompt for Claude, ChatGPT, Cursor, Lovable or v0 that makes the change. Many small founders build their sites with these tools.
- **Content writer** (built) for pages.

Later, only on user signals: GitHub pull request (Next.js/Vercel founders), WordPress/Webflow draft, a Business Hub weekly logger.

### 4.3 Proof: the receipt

When the founder presses **Start**, the bet is frozen:
- the target questions (1–3), the baseline ("named in X of N answers over the last 3 scans"), the window, and the bar (adapted from Trakkr: a fixed minimum rise above baseline; exact numbers set at build time).
- Target questions get extra runs during the window (e.g. 3 per week; ~27 extra records per brand per week for 3 moves), so the verdict isn't one noisy answer.

Two checks:
1. **Did the step happen?** (page live, cited page now names you, bot can read it). Automatic, by fetching the page.
2. **Did ChatGPT change?** (named in more answers for those questions).

Verdicts: **Worked · Not yet · Coincided with a drop · Couldn't measure.** We write "coincided with", never "caused". Each move is a marker on the Overview chart. A receipt can be shared with the existing share link.

### 4.4 Learn: Fix Library

Every verdict is stored by move type, category and question type. Inside the app it re-ranks moves; outside it becomes a monthly, dated, public post ("What got brands named by ChatGPT in November"). That post is also our own GEO content.

## 5. Design (screens, simple)

- **Sidebar, Improve:** **This week** (new, first) · Content · Results · Site check.
- **This week:** one verdict line ("You lose 7 questions. These 3 moves target 5 of them."), then 3 move cards: a title with the number, a type tag (Your site / Other sites / Reviews / Fix), rival logos and the cited page's logo, "~15 min", **Start**. Below: Measuring (with the next check date) and Done.
- **A move opens full screen** (like the Content focus mode): **Why** (evidence: the answers, the page, the rivals) → **Do it** (the ready draft with Copy / Open email / Copy work order / Open in Content) → **Done** ("I did it" + URL) → Measuring.
- **Results:** receipts with verdicts; filters Worked / Measuring / Not yet.
- **Overview:** the "Your next fix" card becomes "This week: 3 moves"; move markers on the visibility chart.
- **Monday email:** 3 new moves + last week's receipts. This is the retention loop.
- **Free scan:** shows the #1 move with its evidence (value before sign-up); Pro unlocks the weekly 3 + receipts.

## 6. Build order (80/20; product stays 20–30% of the founder's time)

| Phase | What | Size | Why now |
|---|---|---|---|
| **0** | Tracking truth test: natural vs forced search (3 brands × 26 questions both ways), add the searched/memory label. Run Spotlit's own baseline scan (GEO mission). | 1–2 days | Receipts are worthless if the numbers are off |
| **1** | **This week** page + 3 move types (Get on a cited page, Answer page, Unblock) + brand facts + drafts + Start/frozen bet. **First customer: Spotlit itself.** | ~1 week | Feeds the GEO mission and public "Week N" proof posts (build rule 3) |
| **2** | Receipts: verify checks, extra runs, verdicts, chart markers, Monday email; move types 4–5 | ~1 week | After Phase 1 runs on Spotlit, or a first real user |
| **3** | Fix Library + monthly public "what worked" post | ongoing | Once there are ~10 verdicts |
| **4** | GitHub PR / WordPress drafts, Business Hub logger, agency mode (cross-client queue by move type, Pitches via share link, white label), more engines | — | Only on user signals (2+ users or 1 paying) |

## 7. Not building (and why)

**Not now (add later only on user signals):**
- **Chat agent:** every competitor has one (Peec, Profound, RadarKit), so it is no difference; it costs a model call per message; a founder without an SEO team doesn't know what to ask, they want "tell me what to do" (the moves page answers that without a question); buyers call agent answers generic. Cheap to add later on top of the same data.
- **Workflow builder:** for agency and enterprise power users, not our customer; large to build and maintain; Profound dropped its node builder for conversational agents after ~10 months.
- **Auto-publish / CMS connectors:** buyers fear AI slop and broken sites; AirOps and Profound's docs keep a human review step; each CMS (WordPress, Webflow, Shopify, Framer…) is its own integration to maintain; Google's spam policy now covers AI Overviews. The work order and Copy cover v1; GitHub PR / WordPress draft come later.

**Never:**
- **Auto-sending outreach email from us:** spam and deliverability risk for our domain and the customer's, Gmail sending needs Google app verification, and RadarKit's agent even negotiates paid backlinks (a link-scheme risk). A mailto / Gmail compose link from the founder's own inbox costs nothing and reads as a real person.
- **Reddit bot:** Reddit closed its public API (31 Oct) and RSS (13 Nov 2026), removes ~25k spam items a day, and ChatGPT's Reddit citations fell ~88% (Mar–Sep 2026). Astroturfing can get the brand banned.
- **Link exchange:** Google names excessive link exchanges as link spam; Outrank's terms put the penalty risk on the customer; no evidence it moves ChatGPT.
- **Credits:** buyers complain about unpredictable credits (AthenaHQ, AirOps, Profound). Limit by moves per week instead.
- Also: mass AI pages; AI-bot-only pages (close to cloaking); llms.txt or schema sold as moves (no lift; the free tools stay as lead magnets only); fake reviews (illegal under the FTC rule).

## 8. Open decisions for the founder

1. Approve the angle ("3 moves a week + a receipt for each").
2. Approve Phase 0 (it may change how our numbers are collected; old scans would be marked on the timeline).
3. Free vs Pro split: #1 move free, the weekly 3 + receipts on Pro?
4. Names: "This week", "Moves", "Receipts" are working names.

## 9. What we copy, from whom (build checklist)

| From | What we take | Where it goes |
|---|---|---|
| Trakkr | 3 picks every Monday; "work order for Claude/Cursor/ChatGPT"; frozen measurement plan per task; verdicts incl. "Coincided with a drop" and "Couldn't measure" (not counted as a loss); "too early" under 14 days | Brain, Hands, Proof |
| Profound | Suggestion card (number in the title, channel tag, evidence, plan, Start/Archive); weekly diff job; route the fix by who owns the source (own page → refresh, rival page → counter page, third-party page → pitch the author); citation decay → refresh move (later); metric-drop trigger (later) | Brain, Design |
| RadarKit | Brand Kit used by every draft; plan split by channel; default page format = the format the cited pages use most | Brand facts, Content |
| Peec | One impact scale for every move type; standard evidence block; statuses New / Planned / In progress / Done / Declined / Expired; chart markers (start, done); two accuracy fixes (correct own content vs request source correction) | Brain, Proof, move 4 |
| AthenaHQ | Re-check the live page after ~24 h ("live content differs"); queue cap; expire after 21 days; dismiss needs a reason; 8-second undo | Proof, queue |
| Otterly | Rule-based triggers that appear only after enough data (prompts, rivals, days) | Brain |
| Outrank | "AI-cited lists" finder (the listicles ChatGPT cites in your category); placement re-checks over 30 days | Move 2, verify |
| Ahrefs | "Cited but not recommended" check; re-crawl after a fix | Proof |
| Scrunch / Peec | Pages with AI-bot visits but few citations first (needs logs; later, agencies) | Later |

Their results claims are mostly their own case studies (e.g. Scrunch's Akamai +364% is unchecked; Trakkr's case-study customer got a service credit; Peec's and AthenaHQ's docs say they can't prove cause). So we copy their mechanics, not their claims, and add the one thing none of them prove: a receipt on real ChatGPT answers.
