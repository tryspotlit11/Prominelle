# Simple product shape + the citation game (23 Dec 2026)

**Status:** Claude proposal, Open (founder decides). Nothing here is built.
**Founder direction (23 Dec):** Track and Improve must be very easy to set up, use and understand, and look premium and transparent. Keep only features with the biggest effect on being named in AI answers. Win the citation game (founder's belief: LinkedIn, Reddit, X).
**Evidence:** our own database (604 real answers), our app opened on localhost:3011, live demos of Knownwise and Monroya, 3 research agents (reviews, setup flows, citations). YouTube showed a CAPTCHA, so no new video frames were viewed; transcripts were used.
**Builds on:** [18 Dec shape](2026-12-18-improve-product-shape.md), [17 Dec what works](2026-12-17-what-works-research.md).

## 1. Where AI really gets its answers

**Our own scans (Observed).** Share of answers with at least one source of that kind. SaaS/app brands and our own category, branded questions left out where labelled.

| Source | ChatGPT (507 answers, 14 brands, Oct–Dec) | Google AI Mode (47, only our category, 21–22 Dec) | Gemini (50, same) |
|---|---|---|---|
| "Best X" / compare pages | 53% | 77% | 76% |
| Reddit | about 2%, nearly all links to Reddit as a product, not a thread | 38% | 28% |
| LinkedIn | about 6%, all LinkedIn's own product pages; **0 user articles or posts** | 6% (3 answers) | 0% |
| X | 2 answers in 507 | 0 | 0 |

Limits: page types were sorted by a simple title/URL rule. The Google and Gemini sample is one category over two days. Brands' own homepages are the biggest ChatGPT group (38–45% of citations).

**Outside data (Dec 2026, vendor sources):**
- [Cited.io, B2B software, 19 Nov](https://cited.io/who-ai-cites/b2b-software): third-party lists 57% / 63% / 68% of cited pages (ChatGPT / AI Mode / Gemini).
- [LLM Pulse, all topics, 15–21 Dec](https://llmpulse.ai/data-studies/top-social-sources/chatgpt): LinkedIn 7.4% / 1.0% / 0.01% of answers; Reddit 2.5% / 4.9% / 4.9%; X 0.02% / 0.08% / 0%.
- Conflict: [Discovered Labs](https://discoveredlabs.com/blog/chatgpt-stopped-citing-listicles) saw lists fall to 1% of ChatGPT citations in one SaaS set. Our data does not show that.

**Cited is not named.**
- Best evidence: rank #1 on a list AI often reads goes with +16.5 points mention chance ([Peec](https://docs.peec.ai/research/listicle-rank-effect-on-visibility.md); observational).
- LinkedIn: the one small test (HubSpot) stayed flat on ChatGPT. Unproven.
- Own "we are the best" lists do not work for new brands ([Ahrefs](https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/): ChatGPT never named it).
- List outreach gets about 8.4% human replies ([Mention Agent](https://mentionagent.ai/blog/listicle-outreach/)), so 10 emails means about 1 reply.

**Corrections to the 18 Dec note:** LinkedIn as a top source for AI Mode is not supported by December data. "Top lists show a lift within days" has no before/after proof. The 68.9% vs 2.1% figure is one ChatGPT account.

## 2. What happy customers praise

Strongest public evidence: Visby (AppSumo 4.9/254, Trustpilot 4.8/69; lifetime buyers, so retention is unknown), Otterly (OMR 4.8, partly incentivised). Praise repeats: setup in minutes, a short task list instead of metrics, an automatic check that the fix went live, seeing the source pages. Complaints repeat: price jumps and credits, too much data, wrong questions, generic AI writing, numbers without a method. **No tool has solid customer proof of a measured result. That gap is open.**

| Copy | From |
|---|---|
| One website field, everything else prefilled | Rank Prompt, Knownwise |
| One next-step card, two more behind it | Rank Prompt, Peec (two actions on Overview) |
| Plain verdict: "AI names you in 10 of 12 questions. Samsung in 5." | Monroya (seen in its demo) |
| Numbered fixes on the line graph | Knownwise (seen in its demo) |
| Before/after win card that must hold on repeat checks | Monroya, Rank Prompt |

Avoid: Knownwise's 23 open items (alt text, two H1s), Visby's six scores, Promptwatch's 11-item menu, credits.

## 3. What is wrong in our app today (seen 23 Dec, localhost:3011)

1. **17 menu pages** (Track 6, Improve 7, Manage 4). Overview: 8 sections, 3.3 screens, about 860 words, 64 clickable things. Four cards all say "0".
2. **The same job in many places:** one list pitch shows on Overview, This week, Get listed and Ask AI; This week also has 3 moves + 5 to-dos + 4 goal cards + 2 proof cards.
3. **Numbers disagree:** Prompts says 0 of 27 and 0 of 26 on one screen; a move says the page was cited 11 times, its email says 7.
4. **The draft offers the $19 founding price**, which was removed on 23 Dec.
5. **"Draft ready" with no address:** the page says no email was found (it sits on the owner's contact page).
6. **Facts shows 4 "Fix it" rows for one cause** (usespotlit.ai).
7. **Improve works from ChatGPT only.** Google AI Mode and Gemini citations are collected but do not create fixes.
8. **Google AI Mode sources are saved as the site root** (`reddit.com/`), so the thread is lost. The title is kept and could be used to find it. Same in both branches.
9. **Setup is long:** website, reading (about 80 s plus 47 s measured by another session), brand, competitors, questions, account, then a scan of about 8 minutes.
10. **Two builds of "3 AIs + countries"** exist: `fix/honest-receipts` (column `scans.views`) and `feat/ai-engines-countries` (column `scans.variants`). Both columns are in the live database, and both branches hold 50+ uncommitted files.

## 4a. Revised plan after founder feedback (23 Dec, replaces 4 and the order in 5)

**Founder decision:** keep the current design, the Track / Improve split and all their pages. No full redesign. Small changes only. Put the effort into features that bring results, including an approach for Reddit and LinkedIn, copied from products that already work.

**Not built. Proposed additions inside existing pages:**

1. **Get listed: "Threads" next to "Lists".** Copied from [Rank Prompt Community](https://help.rankprompt.com/en/articles/115-community-answer-the-threads-ai-cites): Reddit, forum and LinkedIn threads that AI already cites and that do not name you; status Open / Drafted / Replied / Ignored; a reply that answers first, names the brand only if it fits, and discloses "I work at..."; a rules-risk label; the user posts it and pastes the link; the row shows if AI still cites the thread. Never auto-post. Today `lib/moves/rules.ts` (NEVER) blocks Reddit on purpose (12 Dec rule); this would change that rule to "disclosed reply in an already cited thread only".
2. **Sources:** show Reddit posts and LinkedIn posts as their own type, with the exact thread, as [Promptwatch](https://promptwatch.com/docs/academy/source-types-reddit) does. Needs the Google AI Mode root-URL problem solved first.
3. **Content: LinkedIn article** already exists; start it from a lost question in This week, and check later if AI cites it. A test: 0 user articles in our 507 ChatGPT answers.
4. **Lists:** two follow-up drafts and a "you're listed" check, as in [Rank Prompt outreach](https://help.rankprompt.com/en/articles/44-backlink-outreach-overview).
5. **All 3 AIs feed Improve**, not ChatGPT only.
6. **Results / Visibility graph:** numbered markers for finished fixes, as in [Peec](https://peec.ai/blog/turn-opportunities-into-impact-with-peec-agent-and-actions), with no claim that the fix caused the change.

None of these products publishes a before/after result from Reddit or LinkedIn work.

**Order:** (1) join the two builds and fix the errors in section 3; (2) all 3 AIs into Improve + list follow-ups; (3) Threads; (4) LinkedIn from a lost question; (5) markers on the graph; then test on Spotlit.

## 4. Proposed shape (first draft, NOT chosen by the founder)

**One line:** *See where AI names your rival, do one fix, see proof.*

**5 pages instead of 17:** Home · Questions · Citations · Fixes · Results. "Ask AI" is a button on every page. Settings holds brands, tracking, connections, plan.

- **Home:** one verdict sentence, one next fix (two behind it), one line graph with numbered fixes, top 3 rivals. Remove the four KPI cards, AI Radar and the question-type radar.
- **Questions:** each row = question, which of the 3 AIs name you, who wins. Click = the real answer, its sources and AI searches. Sentiment moves inside.
- **Citations (the heart):** the exact pages the 3 AIs read for your questions, strongest first. Tabs: Lists · Reddit · LinkedIn · Your pages. Each row says how many answers used it, who it names, and one button: Get listed / Write a reply / Write an article / Improve page. Rival-owned pages are marked "skip".
- **Fixes:** at most 3 open. One screen per fix: why (one number), the finished draft, one main button. Evidence is folded.
- **Results:** before/after cards. A win must hold in 2 checks. We never claim we caused it.

**Setup in 3 steps:** website → one page with everything prefilled (name, 3 rivals, questions) → email. Answers appear one by one while the scan runs, and setup ends on the first fix. Target (not measured): first real answer within 3 minutes.

**What Improve keeps, by likely effect:**

| Rank | Fix | Works for | State |
|---|---|---|---|
| 1 | Get on lists AI already reads | all 3 | built for ChatGPT; extend to 3 AIs, better contacts, follow-up, "you're listed" check |
| 2 | Improve or write your answer page (use case, pricing, vs) | all 3 | built; publishing stays as it is |
| 3 | Fix wrong facts / mistaken identity | all 3 | built; group by cause |
| 4 | Reddit: honest, disclosed reply in a thread AI already reads | Google AI Mode, Gemini | new; never auto-post |
| 5 | LinkedIn founder article on a lost question | ChatGPT | draft exists in Content; treat as a test |

**Not now:** X, YouTube, more CMS integrations, auto-publish, mass articles, sentiment page, credits.

## 5. Build order

1. **Join the two builds** into one branch, commit it, fix items 3–6 and 8.
2. **Citations page**, and fixes from all 3 AIs.
3. **New Home, 5-page menu, one-fix screen.**
4. **3-step setup.**
5. **Results with numbered fixes**, then use it on Spotlit: at least 20–30 list pitches, because about 1 in 12 replies.

**Success checks:** a new user reaches a real answer in 3 minutes and finishes a first fix in 15; every number matches on every page; Spotlit goes from 0% to named in at least one buyer question in 2 scans.
