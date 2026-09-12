# All Four Tiers — Master Deep Dive

_Researched 2026-08-19. Every competitor across all four tiers, analysed on the same six axes: ecosystem, system, base approach, key features, mission, and the pain point that makes them scale._

Companions: `landscape-map.md` (the map), `tier4-deep-dive.md` (price floor detail), `otterly-vs-trakkr-teardown.md` (logged-in teardown of our two direct rivals).

---

## 0. The one-page answer

Every company here measures AI visibility. **None of them won on measurement.** Each won by picking one pain and building an ecosystem around it.

| Tier | Company | Sells | Pain in one sentence | Why it scales |
|---|---|---|---|---|
| 1 | **Profound** | Proprietary demand data | "I don't know what people ASK AI" | Owns data nobody can rebuild |
| 1 | **Bluefish** | Control, not observation | "I can see but can't influence" | Fortune 500 budgets |
| 1 | **Evertune** | Statistical certainty | "These numbers are noise" | Adtech distribution built in |
| 2 | **Peec AI** | Speed + human support | "SEO is fine, AI ignores me" | Agency channel |
| 2 | **Semrush** | Zero setup | "I don't want a new tool" | 126M prompt index + existing users |
| 2 | **Ahrefs** | Citation-source depth | "Where did the mention come from?" | Existing users |
| 2 | **Writesonic** | Measure → write in one place | "I found the gap, now what?" | Existing writing audience |
| 3 | **Otterly** | Accuracy / objectivity | "How do I even improve this?" | Cheapest complete product |
| 3 | **Trakkr** | Automation | "I can see, and I'm drowning" | Habit-forming paywall |
| 3 | **AthenaHQ** | Prompt demand + agents | "AI queries have no search volume" | Google/DeepMind founders |
| 4 | **Rankscale** | Breadth at low price | "Can't afford to see everything" | Bootstrapped, cheap, fast shipping |
| 4 | **Waikay** | Truth | "AI is LYING about me" | Fear sells harder than hope |
| 4 | **LLMrefs** | Simplicity | "I don't know what to track" | Deleted the hardest onboarding step |

---

# TIER 1 — Enterprise ($2k–$25k/mo)

> **Beginner note:** "Enterprise" means selling to huge companies (Adidas, Bosch, Amex). One deal is worth $50k–300k/year, but takes 6–12 months, needs a sales team, legal review, and security audits. **This is not our game and should not be.** We read them only to learn where the market is heading, because enterprise buys 12–18 months before SMB does.

## 1. Profound — sells PROPRIETARY DEMAND DATA

**Ecosystem:** $155M raised, $1B valuation (Feb 2026, Lightspeed; earlier Sequoia, Kleiner Perkins). Redpoint AI64 list. Publishes teardown reviews of every rival — that content operation IS their distribution.

**Mission:** be the system of record for the AI-search era — "the Salesforce of marketing's next era."

**System — three data layers stacked:**
1. **Answer Engine Insights** — live results across 10+ engines
2. **Conversation Explorer** — 1.5B real user conversations bought from GDPR double-opt-in panels, refreshed weekly, sliced by age / income / gender
3. **Agent Analytics** — connects to Cloudflare, Vercel, Fastly, Netlify, CloudFront, Akamai and reads your **server logs** to show how AI crawlers actually behave on your site

**Base approach:** don't guess what to measure — *buy the demand data* so you know. Everyone else asks the customer to invent prompts. Profound already knows the real ones.

**Pain solved:** *"I have no idea what people actually ask AI in my category."*

**Why it scales:** the data layers are not reproducible by a competitor without similar capital. That is a real moat, not a feature.

**Pricing:** $99 (ChatGPT only) → $399 (3 engines) → $2,000–5,000+ enterprise.

**Lesson for us:** they turned measurement into a *data business*. We can't buy panels — but every scan we run **is** data collection. Our version of this is the outcome ledger.

---

## 2. Bluefish AI — sells CONTROL, NOT OBSERVATION

**Ecosystem:** $68M total ($43M Series B, Apr 2026, co-led Threshold Ventures + NEA). Customers: Adidas, American Express, Ulta Beauty.

**Mission:** "the AI marketing platform of choice for the Fortune 500" — visibility, **influence, and control** over the brand inside what they call the *generative internet*.

**System — four modules:**
- **AI Monitoring** — real-time brand reputation across AI-native surfaces
- **GEO** — optimization across AI channels
- **GEO Measurement** — analytics frameworks
- **Agentic Commerce** — presence inside AI-driven buying flows

Sold to four distinct internal teams: search, content, brand, and PR.

**Base approach:** explicitly rejects "passive observation." They sell *custom audiences, tailored prompts, deep expertise*, plus automated optimization workflows — understanding "how AI thinks," not just what it said. Their stated position: **generic datasets aren't enough.**

**Pain solved:** *"I can see what AI says, but I can't do anything about it."*

**Why it scales:** Fortune 500 brand teams have budget and fear. Agentic commerce is a real coming shift and they are early.

**Lesson for us:** "monitoring is not enough, control is the product" is the same instinct as Trakkr — at 100× the price. **Two independent price tiers converging on the same conclusion is a strong signal that the fix layer is where value sits.**

---

## 3. Evertune — sells STATISTICAL CERTAINTY

**Ecosystem:** $20M raised ($15M Series A led by Felicis). Founded 2024 NYC by **early team members of The Trade Desk** (a major adtech company). Angels from OpenAI, Meta, Uber. Partnerships with **Index Exchange and The Trade Desk** for AI Retargeting.

**Mission:** bring adtech-grade measurement rigor to AI visibility.

**System:**
- Samples **each prompt up to 100× per model**
- Analyses **~1 million AI responses per brand per month**
- Separates two things nobody else separates: the model's **foundational knowledge** (what it inherently believes about you, baked into weights) vs **live app responses** (what web search returns today)
- Products: AI Brand Index, Shopping Intelligence, AI Retargeting

**Base approach:** every other tool runs a prompt once and reports noise as if it were signal. Evertune runs it 100 times and reports a distribution. *"Statistically significant"* is their literal headline.

**Pain solved:** *"These tools give me different answers every time — I can't take this to my CMO."*

**Why it scales:** adtech DNA means they can bolt AI visibility onto existing programmatic ad budgets, which are enormous and already flowing.

**⚠️ Direct relevance to ReachRadar:** this is the closest anyone comes to our "run it 5× and show the range" wedge. See §Conclusion — the wedge narrowed but did not close.

---

# TIER 2 — Mid-market ($99–$500/mo)

> **Beginner note:** "Mid-market" is where real self-serve revenue lives. Customers pay by card, decide in days not months, and there's no sales team needed. **Agency** customers matter disproportionately here: one agency using your tool for 20 clients is 20 subscriptions from one sale. This is the tier ReachRadar should aim to *grow into*.

## 4. Peec AI — sells SPEED + HUMAN SUPPORT

**Ecosystem:** ~$29M raised, raising at $200M valuation. **$10M ARR in 16 months** ($0→$5M in 11 months, →$10M in the next 5). 2,500 customers including Squarespace, TUI, Hugo Boss, Attio. Grew 25→70 staff. Berlin, opened New York. Even bought **billboards in Berlin placed in front of other tech companies** — recruiting engineers and selling to prospects with the same spend.

**Mission:** be the AI search analytics layer for marketing teams and agencies.

**System:** Brand Visibility Dashboard, Competitive Benchmarking with regional breakdown, Prompt-Level Insights, Real-Time Mentions Feed distinguishing mentions from citations, tags, AI-suggested prompts, source identification, CSV/Looker/API export. 6 engines.

**Base approach:** be the simplest serious tool a marketing team can use without training, and put a human in Slack next to every customer.

**Pain solved:** *"My traditional SEO is excellent and AI still doesn't mention me."* It scares SEO people in their own language.

**⚠️ Their fix system is the WEAKEST of any serious player.** Reviews state plainly: *"primarily a monitoring tool, providing rich data but offering minimal guidance on how to improve."* It has basic strategy recommendations — get G2 reviews, join LinkedIn conversations, post in subreddits, do digital PR — and that's it.

**Why it scales anyway:** agency channel (Omniscient Digital and others in a public partner directory), direct Slack access per customer, mid pricing (€90–499), and a UI that needs no onboarding.

**Lesson for us — the single most important in this entire document.** See §Conclusion.

---

## 5. Semrush AI Visibility Toolkit — sells ZERO SETUP

**Ecosystem:** millions of existing SEO users. The add-on requires an active Semrush plan ($139–499/mo) plus **$99/mo per domain**.

**Mission:** keep existing SEO customers from leaving for a dedicated AI tool.

**System:** AI Visibility Score, prompt research with volume and intent, competitor gaps, sentiment, daily tracking. Reports: Visibility Overview, Brand Performance, AI Audience Insights.

**Base approach — the underrated part:** it **automatically discovers thousands of industry-relevant prompts** and benchmarks you against industry averages. **No manual setup.** This is powered by one of the largest prompt datasets in the category — **126M prompts in the 2026 index.**

**Pain solved:** *"I don't want to learn and pay for another tool."*

**Limitations:** base tier tracks only 25 prompts; per-domain and per-seat pricing stacks fast for agencies; Claude, Copilot and DeepSeek are locked behind a separate Enterprise product; reviewers flag methodology opacity.

**Lesson for us:** their 126M prompt index does the same job LLMrefs' keyword fan-out does — **remove prompt authoring from onboarding.** Two very different companies solved the same friction. That confirms it is the real friction.

---

## 6. Ahrefs Brand Radar — sells CITATION-SOURCE DEPTH

**Ecosystem:** large existing SEO audience. $199/mo per AI index or **$699/mo** for the 6-platform bundle, on top of a $129+ Ahrefs base. All-in $828–1,148/mo.

**System:** you supply the prompts; Brand Radar re-runs them for week-over-week movement. **Citation view shows which URL the model pulled from** — your own site, a Reddit thread, a review roundup, or a competitor's blog. As of Jan 2026 it also tracks **YouTube, TikTok, and Reddit**.

**Pain solved:** *"Where exactly did that mention come from?"*

**Limitations (documented):** cannot prove how many real users saw an answer, whether a mention caused traffic or revenue, or whether one optimization produced the change. Accuracy issues documented in its AI modules. Prohibitive cost for most SMBs and agencies.

**Lesson for us:** Ahrefs adding YouTube/TikTok/Reddit confirms the third-party-source thesis is now industry consensus, not an edge. **And their documented weakness — "cannot prove the change came from your action" — is precisely the outcome-ledger gap.**

---

## 7. Writesonic GEO — sells MEASURE → WRITE IN ONE PLACE

**Ecosystem:** started as an AI writing tool, pivoted into GEO when users asked. Existing writing audience is the distribution.

**System:** AI Article Writer + Chatsonic + SEO Checker + GEO module. Tracks ChatGPT, Perplexity, Gemini, AI Overviews. **Action Center**: paste content, name the target query, and it analyses against "AI citation patterns" and suggests structural edits. **Missing Prompts** surfaces queries where competitors appear and you don't.

**Base approach:** most GEO platforms tell you *where* you appear. Writesonic tells you *why* — then writes the fix in the same tab.

**Pricing:** GEO features only from **$249/mo** Professional (10+ platforms, 300 daily queries). Lite $49 and Standard $99 are writing-only.

**Honest assessment from reviews:** does two things reasonably well rather than one thing exceptionally; output needs 30–40% editing.

**Pain solved:** *"I found the gap. Now I have to go to a different tool to fix it."*

**Lesson for us:** closing the loop inside one product raises the price ceiling from $29 to $249. But note `[[reachflow-reachradar-strategy]]` — becoming an AI content generator is the trap we already rejected. **Generate the fix artefact, don't become a writing tool.**

---

# TIER 3 — Our direct competitors ($29–$295/mo)

> Full logged-in teardown lives in `otterly-vs-trakkr-teardown.md`. Condensed here with AthenaHQ added.

## 8. Otterly.AI — sells ACCURACY / OBJECTIVITY

**Ecosystem:** 30,000–40,000 marketing pros. Gartner Cool Vendor for AI in Marketing 2025. G2 High Performer, 4.8/5. Named case studies (Bacula: ChatGPT demos 1%→10%; Instant Commerce: 2× visibility and traffic). Marketing site is **Webflow**; app is Next.js + Clerk + PostHog.

**Mission:** be the objective, unpersonalised measurement standard.

**System — the sharpest single idea in the category:**
> **"LLM Monitoring ≠ AI Search Monitoring."** ChatGPT and AI Overviews run a *web search* underneath. Citations come from that retrieval layer. Pure LLM monitors literally cannot see citations.

So they monitor the **retrieval layer**, and deliberately query **clean and unpersonalised** — no memory, no history, no location. They sell objectivity as the product.

**Metric vocabulary (their real IP):** `brandCoverage`, `shareOfVoice`, `averageRank`, `domainCoverage`, `citationShare`, `visibilityScore`, `likelihoodToBuy`, `sentiment{positive,neutral,negative,nss}`, `intentVolume`.

**Fix system — the most structured in the market:** 18 recommendation types in three groups (`general | off_page | on_page`), each with lifecycle `suggested→todo→archived→removed` and status `notStarted→inProgress→complete`, each carrying LLM-written `{title, headline, reasoning, suggestions[]}`. **9 of the 18 are off-page.**

**GEO Audit Tools:** crawlability check run **as each named bot** (`ChatGPT-User`, `OAI-SearchBot`, `PerplexityCrawler`, `GoogleBot`); content-structure rubric; **dynamic content check** that diffs static vs JS-rendered HTML to catch "your React app is invisible to crawlers"; Query Fan-Out.

**Distribution:** 5 free GEO tools; a public **"GEO Experiments"** blog running original research ("Markdown vs HTML: which do AI crawlers prefer?"); 101+ workflow marketplace; Claude Skill; public API; MCP server.

**Pain solved:** *"We have no idea how to improve our visibility on ChatGPT — let alone how to even optimize it."*

**Weaknesses:** **hard paywall** — trial ends and the whole app locks, killing the habit. No `runCount` or variance field; one run per prompt per engine per day. Claude/Gemini/AI Mode are paid add-ons.

---

## 9. Trakkr.ai — sells AUTOMATION

**Ecosystem:** newer, thinner proof. Homepage metrics are labelled example data; the logo wall (Nike, Spotify, Walmart) is not backed by named case studies. Vite/React SPA + Supabase + PostHog + Intercom.

**Mission:** *"Don't just track your AI visibility — change it."* Explicitly positioned **against** the measurement category.

**System:** `/dashboard`, `/actions`, `/agent` (Ask is the FIRST nav item), Prompts → research/diagnose, Visibility → citations/competitors/perception/**accuracy**, Traffic → analytics/crawler, Growth → create/optimize/**ai-pages**/**reddit**/workflows, plus `/agency` and `/integrate`.

**Nav labels are written as questions**, not nouns: `/accuracy` → *"Is AI telling the truth about you?"*

**Features nobody else has:** hallucination detection; crawler-specific page variants (`/ai-pages`); a whole Reddit module; **Automations** with 60+ triggers that draft content, apply fixes to live sites, and support audit + rollback; an Agent that investigates before answering and cites every claim.

**Their best single idea — the Rankings panel:** a category-wide leaderboard of **504 brands** with weekly deltas and *"You: #28 of 504,"* every row offering one-click "Compare vs X." Otterly shows you vs 5 chosen competitors; Trakkr shows you vs the entire auto-discovered category. **A competitive itch on every login.**

**Their best monetisation idea — the soft paywall:** after trial you stay logged in. Individual tiles render `--` with an inline "Upgrade" link, and the URL carries the reason: `/upgrade?feature=optimize`. Otterly locks you out entirely. **Trakkr keeps the habit and puts the paywall at the moment of desire.**

**Pain solved:** *"I can see everything, and now I'm drowning."* Their pitch is prioritisation — actions ranked by **impact and effort**.

**Pricing:** £79/$100 Growth → £395 Scale → £790+ Enterprise. White-label +$49/brand/mo.

---

## 10. AthenaHQ — sells PROMPT DEMAND + AGENTS

**Ecosystem:** Y Combinator W25, $2.7M seed, **6 people**. Founded by **former Google Search and DeepMind leaders** — that pedigree is the credibility asset.

**System:** GEO Score, prompt analytics, competitor benchmarking, sentiment, 8+ engines. **Content Agents** that autonomously produce AI-optimised content. **Brand Integrity** — detect and prevent hallucinations about your brand. Citation-to-**Shopify revenue** attribution.

**Base approach — their sharpest idea, "Prompt Volume":** traditional SEO has keyword search volume. AI prompts have **none** — this is the "zero-search-volume problem." Athena built a proprietary model to **estimate and track real demand for AI prompts.** That is the same problem Profound solved by *buying* 1.5B conversations; Athena solved it by *modelling* with 6 people.

**Pain solved:** *"I have no idea which AI prompts are actually worth chasing."*

**Pricing:** free tier ($25 credit) → Lite $270/mo (annual) → Growth $545 → Enterprise $2,000+.

**Honest caveat from reviews:** agent output drifts into generic AI-speak without careful configuration — "a force multiplier, not a replacement for an editor." A Feb 2026 Reddit test of several GEO tools concluded: *"Most tools measure mentions, not accuracy. API results don't always match real ChatGPT interface outputs"* — useful for directional insight, not absolute truth.

**Lesson for us:** 6 people shipped a complete product against $155M-funded rivals **by modelling the data instead of buying it.** That is the achievable path.

---

# TIER 4 — Price floor (Free–$79/mo)

> Full detail in `tier4-deep-dive.md`. Summary of the mechanism only.

| | **Rankscale** | **Waikay** | **LLMrefs** | **Knowatoa** |
|---|---|---|---|---|
| Sells | Breadth | Truth | Simplicity | Output |
| Entry | **$20** | $24.95 | **Free (1 keyword)** | $59 |
| Engines | 17+ | 4 | 9 | 7 |
| Who | Vienna, **bootstrapped**, 2 founders | Inlinks Optimization LTD | **James Berry, solo, May 2025** | — |
| Traction | 2,000+ users; Bosch, UBS, Cartier, Dentsu, Publicis | 40+ countries, 13 langs | **10,000+ marketers in ~15 months** | SMB / SaaS / agencies |
| The one idea | **Credits priced per engine** — Claude 2, DeepSeek 1, ChatGPT 0.25 | **Meters "Action Plans"** — 30/90/220 per tier | **Keyword-first — user never writes a prompt** | **Named agents: "Sam researches, Connie writes"** |
| Pain | "Can't afford to see everything" | "AI is LYING about me" | "I don't know what to track" | "My traffic died" |

**Three mechanisms worth more than their price tags:**

1. **Rankscale's credit model.** Bootstrapped means the API bill is real money, so they pass engine cost through transparently. The customer decides whether Claude is worth 8× a ChatGPT query. This directly solves the quota economics in `[[reachradar-api-stack]]`.
2. **Waikay meters the FIX.** Everyone else meters prompts (the measuring). Waikay sells *30 / 90 / 220 Action Plans per month*. They productised fixing into a countable, sellable unit. **This is the market's clearest proof that customers pay for fixes, not measurements.**
3. **LLMrefs deleted prompt authoring.** You type a keyword; it generates the prompt fan-out, runs it, and shows a familiar SEO-style ranking. Zero learning curve. 10,000+ marketers in 15 months, free tier = 1 real keyword.

---

# CONCLUSION — the 80/20

## Finding 1: the inverted list

Rank every player by fix-system quality, then by revenue. **The lists are inverted.**

| | Best fix system | Most revenue |
|---|---|---|
| 1 | Trakkr (auto-apply + rollback) | **Peec ($10M ARR)** |
| 2 | Otterly (18 types, lifecycle) | Otterly (30–40k users) |
| 3 | Peec (basic suggestions) | Trakkr (weak proof) |

**Peec has the weakest fix layer and the most money.** They win on one clear sentence, an agency channel, and per-customer Slack.

> **Product quality is not what is winning this market. Clarity + Channel + Habit is.**

## Finding 2: three companies independently deleted prompt authoring

- **Semrush** — auto-discovers prompts from a 126M-prompt index
- **LLMrefs** — generates a fan-out from one keyword
- **AthenaHQ** — models "Prompt Volume" to tell you which prompts matter

Three companies at three completely different price points solved the same friction. **Asking a new user to author prompts is the category's biggest onboarding wound.** ReachRadar should never ask for prompts.

## Finding 3: the fix layer is where value is priced

- Waikay meters Action Plans ($69.95 = 30/mo)
- Writesonic charges $249 for measure-plus-write in one place
- Bluefish raised $43M on "control, not observation"
- Scrunch was **acquired by Sitecore** on the fix thesis
- Trakkr built the whole company against the measurement category

Five independent data points at five price levels. **The fix is the product; measurement is the receipt.**

## Finding 4: what is still genuinely unclaimed

1. **Same-prompt variance.** Evertune does 100× sampling — but it's enterprise adtech with no self-serve tier. LLMrefs aggregates across *different* prompts, which is not the same thing. **Nobody under $500/mo runs the SAME prompt N times and shows the spread.** Precise claim: *"We don't average different questions together. We ask the SAME question five times and show how much the answer moves."*
2. **Recorded before/after outcome ledger.** Ahrefs' documented limitation is that it *"cannot prove whether one optimization directly produced the change."* Trakkr's proof is example data. Otterly has 4 case studies. Peec publishes none. Waikay sells action plans without proving they worked. **Nobody ships per-customer outcome history.** This is `[[reachflow-reachradar-strategy]]`'s Adversarial Outcome data spine, still unbuilt by anyone.
3. **Geography.** Rankscale claims 240+ regions, Waikay 40+ countries, LLMrefs 50+ — but none is *built for* PK/MENA/SEA. No local sources, no local prompt patterns, no local pricing.

## What to steal, ranked by value-per-effort

| Rank | Steal | From | Effort |
|---|---|---|---|
| 1 | **Never ask users to write prompts** — generate from a keyword or the site itself | LLMrefs / Semrush / Athena | Medium |
| 2 | **Soft paywall** — stay logged in, tiles say Upgrade, `?feature=` in URL | Trakkr | Low |
| 3 | **Meter the fix as a countable unit** | Waikay | Low |
| 4 | **Credit model priced per engine** | Rankscale | Low |
| 5 | **Citation delta tabs** New/Increased/Stable/Decreased/**Lost** | Otterly | Low |
| 6 | **Category leaderboard** "#28 of 504" + Compare-vs on every row | Trakkr | Medium |
| 7 | **Personify the fix layer** ("Sam researches, Connie writes") | Knowatoa | Free |
| 8 | **Loss framing** in the headline, not aspiration framing | Knowatoa | Free |
| 9 | **Benefit-phrased nav** ("Is AI telling the truth about you?") | Trakkr | Free |
| 10 | **Recommendation lifecycle** `suggested→todo→done` | Otterly | Low |
| 11 | **Crawlability check as each named bot** + static-vs-JS diff | Otterly | Low |
| 12 | **Original experiments as content** ("Markdown vs HTML for AI crawlers") | Otterly | Medium |
| 13 | **Store raw AI answer text + the engine's web-search queries** | Otterly | Low |

## What NOT to do

- **Engine count** — Rankscale does 17+ at $20
- **Generic free scan** — LLMrefs' free tier is better and has 10,000 users
- **Auto-apply fixes to live sites** — liability, and Trakkr is already there
- **Enterprise data panels** — Profound spent $155M
- **Become a writing tool** — Writesonic's own reviews say it does two things adequately instead of one thing well; and `[[reachflow-reachradar-strategy]]` already rejected AI content generation
