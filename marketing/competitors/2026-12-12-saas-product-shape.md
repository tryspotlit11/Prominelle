# Spotlit product shape for B2B SaaS: competitor teardown and 80/20 plan (12 Dec 2026)

**Status:** Claude proposal, Open. Nothing here is built.

**Source:** founder request in chat, 12 Dec 2026. The founder asked for deep research on competitors' products and agents built for brands and SaaS (not agencies), down to the smallest details, and then a product shape for Spotlit.

**Method:** 4 research agents, about 250 searches and page fetches. They read docs, changelogs, pricing pages and reviews. They also viewed screenshots from Peec's docs and changelog and from Knownwise's and Monroya's sites.

**Builds on:** [30 Nov improve plan](2026-11-30-optimization-agents/00-plan.md). Moves and receipts are built but not deployed. This note does not redo that work.

**Labels:** SR = the company says it · IND = independent source · Obs = seen on 12 Dec.

## 1. Who built what (short)

| Tool | Improve / agent layer | Proof | SaaS-specific | Price |
|---|---|---|---|---|
| **Peec** ($20M ARR, SR) | Actions in 4 goal groups ("Fix how AI reads your site", "Improve your own pages", "Get mentioned elsewhere", "Fix wrong claims"), 5-level impact bars, "Copy as prompt". Chat agent with 30 skills, 25+ connectors, Approve step. Routines = scheduled agent runs (5 Nov). Content optimizer (blue = ready / orange = needs your fact) | Impact = markers on a chart; its own docs say it "does not attribute changes to individual actions". Demos show 197–306 open actions | None as a product; doc examples are SaaS. Has fact-checking (Supported / Contradicted against your Facts) | $95 / $245 / $495 + credits |
| **AthenaHQ** (Bloomreach, 16 Nov) | Site Health → "Fix with Athena" → approve → CMS push → live check about 24 h later ("Confirmed live") → 30 days before/after citations per fix. Outreach board with "Find author". Oracle = wrong-fact checks | Best per-fix proof among the big tools, but citation-based | "Win the AI SaaS Evaluation": feature and pricing accuracy, demo attribution, dev-tool docs | $295+; ACE and Oracle Enterprise only; credits |
| **Profound** | Aim → Projects → agents built from plain language; triggers on schedule, Slack, GitHub, web monitor, "visibility drops 10%"; Allow / Ask / Block per tool | No per-task results | GitHub triggers, G2/Gong tools | Enterprise only |
| **Gauge** | Action Center (triage → board → done), content as a GitHub PR, 14-day evaluation with the line "a change after your work does not prove your work caused it" | Honest | Which tools coding agents (Claude Code, Codex, Cursor) pick for developer-tool companies; Agent Traffic from Vercel/Cloudflare logs; free AX Check score | $499–599 |
| **Relixir / Rex** | "Autonomous GEO employee": weekly topics, about 20 blogs a week, Deploy button or auto-approve | Mention rate + impressions; 0 G2 reviews | Competitor-goal agents | Demo only |
| **Searchable / Promptwatch** | Agent with confirm-before-write; "copy fix prompt for Cursor / Claude Code"; crawler logs | Re-audit / logs | Cursor prompts | $95–999 |
| **Knownwise** (closest pitch) | Opportunities list, "Copy AI prompt" for ChatGPT / Codex / Claude Code / Cursor / Windsurf, GitHub PR fixer bot (5/month on Pro), brand chat agent, MCP, 6 engines, "Cited, not named", 15 public /ai-recommends pages | Re-checks only the site and bot visits; **does not re-measure AI answers per fix** | SaaS-only wording | $0 / $49 / $149 / $499; about 42 visits a month (EST) |
| **Monroya** (closest loop) | "This week's 3 jobs", "About 30 minutes", "Counts once it passes the live check"; stage ladder Missing → Considered → Named → Recommended → Cited; Brand facts; WordPress drafts | Wins must hold across repeated checks; control groups | Split between local, B2B and agencies | $0 / $79 / $199 / $299 |

**Market lessons**
- **"We have an agent" is no longer a difference.** Everyone has one.
- **The 3-jobs-a-week idea is no longer unique.** Monroya ships almost the same loop.
- **What is still rare:**
  1. Proof per move measured on real ChatGPT-app answers.
  2. A short list instead of hundreds of actions.
  3. SaaS-only checks: pricing truth, alternatives and vs pages.
  4. Fixes that fit how SaaS sites are built (in code, with Cursor and Claude Code).
- **4 of 6 SaaS-only indie tools are dead, broken or paused:** GenRankEngine, Mentioned, SeeMySaas, Bersyn.
- **What buyers trust:**
  - evidence on every action;
  - suggest-only by default;
  - drafts or pull requests, not autopublish;
  - an honest "timing, not proof of cause" line.
- **What buyers complain about:**
  - credits;
  - generic "write more content" advice;
  - data overload;
  - numbers that don't match what they see in their own ChatGPT.

## 2. What actually moves AI answers for SaaS (ranked, evidence × effort)

1. **Official facts pages:** pricing as an HTML table with a date, plans, integrations, security/SOC2, "who it's for", and public docs. Docs went from 36.9% to 55.1% of ChatGPT citations in one study (Discovered Labs, Oct 2026, SR/IND). 57% of B2B SaaS companies hide pricing. Low effort; days to 3 weeks.
2. **Honest "X vs Y" and "[rival] alternatives" pages** for the rivals ChatGPT actually names. Never self-ranked "best X" lists. Low–medium effort; 2–8 weeks.
3. **Get on third-party pages that AI cites.** Strong for Google AI and Claude. Weakening for ChatGPT: listicle citations fell from 6% to 1% by Aug 2026 (SR/IND).
4. **G2/Capterra.** Review count matters (r = 0.39); star rating does not.
5. **Answer-first rewrites:** question-style headers and a summary at the top. Webflow test: +58% AI visits against control pages (IND, with controls).
6. **Wrong facts.** After a fix, ChatGPT search answers update in a median of 7 days (range 3–19); pricing in a median of 6 days. Memory-only answers barely move: 14 of 18 were still wrong at day 90 (MaxAEO, SR, n = 18).
7. **Skip:** llms.txt as a visibility tactic, mass AI pages, Reddit seeding.

## 3. Product shape (Claude proposal, extreme 80/20)

**One line:** *Spotlit is the weekly AI-visibility coach for SaaS teams. Every week it gives 3 moves, ready to ship in Cursor, Claude Code or email, and a receipt measured on real ChatGPT answers.*

**The agent:** the agent does all the work up to the last click (finds, ranks, drafts, writes the fix prompt, checks, measures). The human makes the last click (merge, send, publish). For now, no chat agent, no credits, no autopublish.

### Navigation (minimal change)

- **Visibility:** Overview, Prompts, Sources, Competitors, AI searches. Already built.
- **Improve:** **This week** (built 30 Nov, not deployed) · **Facts** (new; grows from the Brand facts form) · Content · Results · Site check.

### Build order

**P0. Ship what is already built.**
- Deploy This week (moves + receipts) after one real test on a SaaS brand.
- Nothing else matters until founders can use it.

**P1. SaaS Facts check ("Is ChatGPT right about you?").** This is the founder's "brand facts" idea as a feature.
- Pre-fill the facts from the pricing page and homepage: plans, prices, free plan or trial, integrations, SOC2, who it's for. The founder confirms once.
- Every weekly scan already reads the answers. Pull out each claim, compare it to the facts, and trace each wrong claim to its cited URL.
- A wrong claim becomes a "Fix wrong facts" move with 3 parts: the fix for your own page, a correction request to the source page, and a note to update G2.
- The logic exists in `scripts/fact-check-test.mjs`. Our pilot found a real pricing error (EventKoi).
- The pricing page must be readable without JavaScript (the BigMailer lesson).

**P2. "Copy fix for…" on every move and every Site check issue.**
- One button with variants for Cursor, Claude Code, Codex, Lovable and v0.
- The prompt carries the evidence, the exact change and the acceptance check.
- Low cost, because work orders already exist in `drafts.ts`.
- Later, only if users ask: a GitHub pull-request fixer (Knownwise does this).

**P3. SaaS move types inside the existing engine.**

| Move | Trigger | Draft |
|---|---|---|
| **Official facts page** | Pricing, integrations or security page missing, needs JavaScript, has no date, or sits behind a login | Page outline plus a Cursor prompt |
| **Honest vs / alternatives page** | A rival is named in 2+ answers you lose, and you have no /vs or /alternatives page for it | Through Content (new article types with "where they win" sections and current prices) |
| **Cited, not named** | ChatGPT cites your own page but names a rival | Rewrite the quoted sentence so it carries your product name |
| **G2/Capterra profile** | Extends the existing Review move: SaaS review sites first | Profile text plus a review request |

Lower the weight of "Get on a cited listicle" for ChatGPT-only prompts, because the evidence is weakening.

**P4. Receipts people trust.**
- Show the time and the pass rule on each move: "About 20 min · counts when the live check passes".
- Confirm the change is live before the clock starts.
- Add a stage ladder per question: Missing → Named → Recommended → Cited, with "1 step from named".
- Keep the honest line: "Coincided with, not caused by".

**P5. Monday email plus a drop alert:** "You fell from 6/10 to 3/10 on 'best X for Y'. Here is the move." This is the useful part of Profound's triggers and Peec's Routines, without a chat agent.

**Onboarding (SaaS):**
- Steps: website → category → rivals taken from the first answers → 10–15 non-branded questions across buyer stages ("best X for Y", "[rival] alternatives", "X vs Y", "X pricing").
- Default to non-branded questions, as Peec now does.
- Show a maximum of 15 suggestions (Peec's suggestions are "often way off").

**Later, only on signal:**
- More engines (Claude, Gemini, AI Overviews). Knownwise and Monroya cover 6; we cover 1. This is the biggest gap, but it costs money.
- GitHub PR fixer, MCP server, chat agent.
- "Which tool does Claude Code / Cursor pick?" check for developer-tool companies (Gauge charges $499).
- A "Which AI brought you here?" sign-up field for customers.
- A Stripe link from AI-referred sign-ups to MRR.

**Do not build:** a credits system, autopublish, auto-send, hundreds of actions, or a workflow builder.

## 4. Where Spotlit stands after this plan

**Ahead:**
- Receipts on real ChatGPT-app answers. Knownwise does not do this; Peec admits it cannot.
- 3 moves, not 300.
- A drafted pitch for cited pages.
- A Business Hub move.
- SaaS-only focus. Monroya is split across segments.

**Even:** a weekly-jobs format like Monroya's. Copy prompts and a facts check, once built.

**Behind:**
- 1 engine against 6.
- No GitHub PR fixer, no MCP.
- No bot-visit tracking or Search Console data.
- No public /ai-recommends pages.

## Sources (read 12 Dec 2026 unless dated)

- **Peec:** docs.peec.ai (/actions, /agent, /sidebar-navigation, /content-optimization, /brand-perception-fact-checking, /agent-readiness), peec.ai/changelog (13 Oct, 5 Nov, 11 Dec), peec.ai/pricing, writesonic.com/blog/peec-vs-writesonic-actions (22 Feb 2026).
- **AthenaHQ:** docs.athenahq.ai (guides/site-health, outreach, content, insights), athenahq.ai/industry/software/saas, athenahq.ai/pricing, Bloomreach press release (16 Nov 2026).
- **Profound:** tryprofound.com/changelog (2 Oct to 4 Dec), docs.tryprofound.com/agents/tools-in-agents.
- **Gauge:** docs.withgauge.com (action-center, agent-preference), posthog.com/blog/aeo-advice (8 May 2026).
- **Relixir:** docs.relixir.ai/usage-guide.
- **Searchable and Promptwatch:** docs.searchable.com, promptwatch.com/changelog.
- **Knownwise:** knownwise.com (/check, /audit, /pricing, docs/views/opportunities, connections/github, /ai-recommends/postman-alternatives); images hero.jpg, monitoring.jpg, opportunities.jpg, fixer-review.
- **Monroya:** monroya.ai (/features, /how-it-works, /pricing), demo-jobs image.
- **Evidence for what moves AI answers:** discoveredlabs.com (vendor-site-rule; chatgpt-stopped-citing-listicles, Oct 2026), omnius.so (Nov 2026), foundationinc.co B2B Citation Index (Oct 2026), graphite.io Webflow case study (Jan 2026), maxaeo.ai/blog/update-business-info-chatgpt, position.digital (Aug 2026), pinggy.io coding-agents study (Sep 2026), developers.openai.com/api/docs/bots.

## 5. Round 2, same day: Outrank, RadarKit and Trakkr visual teardowns

**What we looked at.** The founder asked for a deeper look at these three, including their dashboard images. Research agents viewed about 70 images in total, and I viewed the founder's RadarKit screenshots.

**Where the images are.** Scratchpad only, not kept:
- `outrank-img/`
- `radarkit-img/`
- `trakkr-img/`

### What each one is

**Outrank: an automation machine for Google.**
- **How it works, step by step:**
  1. You enter your site.
  2. It fills a 30-day plan, one keyword card per day.
  3. Between 7 and 9 AM UTC each day, it writes the article, adds images and links, and auto-publishes to your CMS. Auto-publish is on by default.
  4. A backlink exchange places your links inside other members' posts with no approval per link. It earns credits by DR, and its terms say "you accept that risk".
  5. A paid marketplace sells links that carry no sponsored label.
  6. "Improvements" rewrites up to 2 pages a week from Search Console data. About 14 days later it marks a "win" based on clicks.
- **Numbers:** $300K+ MRR (Apr 2026, SR). Trustpilot 4.0.
- **Its own study:** SaaS/tech was the weakest niche (SR).
- **ChatGPT check:** only on plans from $199, 3 times a week, and it only checks whether your site is cited.

**RadarKit: Dashboard | Agent toggle.**
- The sidebar toggle at the top splits the product into two modes, Dashboard and Agent.
- In Agent mode:
  - one chat with an agent picker;
  - a Plan agent that builds a spreadsheet plan;
  - Content, Outreach and Reddit agents that run per row.
- Outreach **sends from your Gmail automatically, sends follow-ups, and haggles prices for paid links**.
- Reddit is draft-and-copy only.
- Proof is weak. "Page Radar" (new in Oct) shows whether a page gets cited, but it is not linked to the task that made the page.
- Traction is thin: YouTube videos get 17–90 views; 3 G2 reviews.

**Trakkr: the strongest proof system.**
- **"Actions v4", 1 Dec 2026:**
  - It now measures the share of answers that name you, on the action's prompts, for 14 days (fixes) or 28 days (everything else) after "Mark live".
  - **"Earned"** needs +25% **and** a minimum gain (+5 points or +3 citations).
  - It runs a live check first: Verified live / Live / Not live yet.
  - A "Check before shipping" ticklist must be completed before shipping when the action involves prices or facts.
  - Buttons are worded for each action, e.g. "Copy email & mark sent".
- **It quietly dropped its "3 picks every Monday" and auto-publish.**
- **Agent:**
  - a Morning check brief;
  - a permission ladder: Tell → Suggest → Prepare → Ask first → Handle it. "Handle it" is earned after 10 clean checks.
- **Weaknesses:** 7 kinds of work, many tabs, frequent renames. API answers, not app answers.

### Verdict: are we on the right track?

**Yes. The loop is right, and it is the same loop the best tools converged on.**
- The loop: find the gap → a ready draft → a human ships it → a live check → a measured verdict.
- Trakkr just rebuilt into this exact shape.

**What is still ours:**
1. Real ChatGPT-app answers, with the answer as the receipt.
2. A short list.
3. SaaS-only.
4. Price.

**What is no longer ours alone:**
- "measures naming" (Trakkr does it now);
- "3 jobs a week" (Monroya).

**The biggest problem is not the design. "This week" is built but has not been deployed since 30 Nov.**

### Founder's "10–20 boosts a week" idea (resolved)

Keep the 3 big moves, but let the automation do the 10–20 small jobs a week on its own. Only safe work, never sending or publishing.

| Every week, automatically (the "autopilot") | The founder sees |
|---|---|
| Re-run the tracked questions; Facts check; Site check; find new cited pages and their contact emails; write the pitch, page and fix drafts; write the Cursor / Claude Code fix prompts; live-check shipped moves; measure receipts; drop alert | **Monday plan:** 3 big moves (one click each) + "Quick wins ready" (up to about 10 small drafted fixes, ~2–5 min each) + "Measuring" + "Earned" |

**Autopilot ladder** (copied from Trakkr, simplified):
- **v1 = Prepare.** Everything is drafted; the human ships.
- **Later = Ask first.** A GitHub pull request or CMS draft, after an approval tap.
- **Never:**
  - auto-send email;
  - auto-publish;
  - link exchanges or paid links;
  - auto-negotiation.

### UI decisions to copy

- **Sidebar toggle "Track | Improve"**, from RadarKit's Dashboard | Agent.
- **A Monday plan card** in the shape of RadarKit's "Desky queue": Drafts 1 · Outreach 4 · re-check next week.
- **Move cards in Outrank's card grammar:**
  - type tag + "Reason:" line + time + one button worded for the action ("Copy email & mark sent", "Copy fix for Cursor & mark live");
  - the agent's visible reasoning ("4 skipped because…").
- **Trakkr receipt rules:**
  - freeze the measurement at "Mark live";
  - "Earned" = +25% **and** +2 more answers named out of N real runs;
  - verdicts Earned / No change / Dropped / Couldn't measure;
  - a "How we measure" line on every move;
  - "Check before shipping" when a draft states a price or a fact.
- **A Monday email as the "morning check"**, in place of a chat agent.

**Do not copy:**
- spreadsheet-as-interface;
- 7 kinds of work and 6 status pills;
- opaque credits;
- fake media mock-ups;
- a trial that needs a card.

### Sources (seen 12 Dec 2026)

**Outrank** (backlink-exchange-safety, terms-of-use and docs/improvements were all updated 23 Nov 2026):
- outrank.so home, /pricing, /faq, /ai-visibility, /listicles, /mcp
- /backlink-exchange-safety, /terms-of-use, /docs/improvements, /dr-challenge
- trustpilot.com/review/outrank.so
- entreresource.com/outrank-so-review (22 Feb 2026)
- ryandoser.com/outrank-review (30 Sep 2026)
- arr.club (28 Apr 2026)

**RadarKit:**
- radarkit.ai/features/agents, /pricing, /docs/changelog.md
- YouTube @radarkit tutorials (13 Jul 2026) and demo JRzyRGdB1pQ (11 Oct 2026)
- the founder's screenshots in `screenshots/radarkit/`

**Trakkr:**
- trakkr.ai, /features/fixes, /features/agent, /changelog (17 Nov – 10 Dec 2026)
- trakkr.ai/learn/docs/features/ (actions, results, agent, automations)
