# Tier 4 Deep Dive — The Price Floor

_Researched 2026-08-19. These four are the closest competitors to ReachRadar by price and by size of team. Companion to `landscape-map.md` and `otterly-vs-trakkr-teardown.md`._

---

## 0. Why this tier matters most

Tier 1 (Profound, Bluefish) and Tier 2 (Peec, Semrush) are not who we lose deals to. **These four are.** They are the same size, the same price, and they are already solving the problem a beginner-budget customer has.

The critical finding: **all four measure AI visibility, but each one sells a completely different pain.** None of them won on "we measure better." Every one of them won by naming ONE specific pain in the headline.

| | **Rankscale** | **Waikay** | **LLMrefs** | **Knowatoa** |
|---|---|---|---|---|
| Sells | **Breadth** | **Truth** | **Simplicity** | **Output** |
| Headline | "Own Your AI Presence" | "What AI knows about you" | "Grow your brand's visibility in AI search" | "AI has cannibalized your search traffic" |
| Entry price | **$20** | $24.95 (early adopter) | **Free (1 keyword)** | $59 |
| Engines | **17+** | 4 (fewest) | 9 | 7 |
| Geo | 240+ regions | 40+ countries, 13 langs | 50+ countries, 20+ langs | — |
| Killer idea | Credit model priced per engine | Metered **action plans** | **Keyword-first, no prompts** | **Named AI agents** |
| Who's behind it | Vienna, bootstrapped, 2 founders | Inlinks Optimization LTD | James Berry, solo, May 2025 | — |
| Traction | 2,000+ users; Bosch, UBS, Cartier, Dentsu, Publicis | 40+ countries | **10,000+ marketers** | SMB/SaaS/agencies |

---

## 1. Rankscale — sells BREADTH

**Who:** Vienna. Bootstrapped, no institutional funding. Founders Mathias Ptacek (CEO) and Patrick Schmid (CMO). Public changelog shows near-weekly releases through 2026.

**Mission:** be the widest coverage at the lowest entry price.

**System:**
- 17+ engines: ChatGPT, Perplexity, Claude, Gemini, AI Overviews, AI Mode, DeepSeek, Grok, Copilot, Mistral
- 240+ regions and languages
- AI Rank Tracker, Citation Analysis, Sentiment by topic and model, Prompt Research with volume estimates
- **Page Audits scoring 200+ factors** for "AI readiness"

**The pricing idea worth stealing — credit model priced per engine:**

| Plan | Price | Credits |
|---|---|---|
| Essentials | **$20** | — |
| Pro | $99 | 1,200/mo |
| Growth | $385 | — |
| Enterprise | $780 | — |

Each query costs **0.25 credits per engine per prompt** — but not all engines cost the same: ChatGPT / Gemini / Perplexity / AI Mode = 0.25, DeepSeek = 1, **Claude = 2**. Unused credits roll over up to a cap. 15% off annual.

> **Why this is smart:** they are bootstrapped, so their API bill is real money. Instead of eating the cost of expensive engines, they pass it through transparently. The customer decides whether Claude is worth 8× a ChatGPT query. **This directly solves the quota problem in `[[reachradar-api-stack]]`.**

**Pain solved:** *"I want to see every engine but I can't pay $200/mo."*

**Their weakness:** breadth without depth. The recommendation layer is thin — "actionable recommendations" via readiness scoring, nothing like Otterly's 18-type taxonomy.

---

## 2. Waikay — sells TRUTH

**Who:** operated by **Inlinks Optimization LTD** — an established entity/semantic-SEO company. That heritage shows in the product.

**Name:** **W**hat **AI** **K**nows **A**bout **Y**ou.

**Mission:** protect the brand from what AI says about it — reputation risk, not just absence.

**System:**
- Only **4 engines** (ChatGPT, Google, Claude, Sonar) — the fewest of anyone. Deliberate: depth over breadth.
- Projects → competitors → tracked prompts/topics
- **Entity mapping** (Inlinks DNA), **topic and fact-checking reports**, **hallucination detection**
- Source tracking, competitor benchmarking
- 40+ countries, 13 languages

**The pricing idea worth stealing — meter the FIX, not just the measurement:**

| Plan | Price | Prompts | **Action plans** |
|---|---|---|---|
| Early Adopter | **$24.95** | — | — |
| Small Teams | $69.95 | 120 | **30** |
| Large Teams | $199.95 | 360 | **90** |
| Bigger Projects | $449.95 | 880 | **220** |

> **Why this matters enormously for us:** every other tool meters *prompts* — the measuring. Waikay meters **"AIO Action Plans"** — the fixing. That means they have productised the fix layer into a countable, sellable unit. This is the clearest proof in the whole market that **customers will pay per fix, not just per measurement.**

**Pain solved:** *"AI is saying something FALSE about my brand."* This is a different, sharper, more urgent pain than "I'm not visible." Fear beats aspiration.

---

## 3. LLMrefs — sells SIMPLICITY ⭐ most important one for us

**Who:** founded **May 2025 by James Berry**. Essentially a solo/small operation. **10,000+ marketers** in ~15 months.

**Mission:** make AI visibility feel like keyword research, because that is what SEO people already know how to do.

**The contrarian system — keyword-first, not prompt-first:**

Every other tool in this market says: *"write the prompts you want to track."* That is the hardest and most confusing step in the entire category, and it is the very first thing they ask a new user to do.

LLMrefs deletes it. You type a **keyword**. The platform:
1. Expands it into a generated **prompt fan-out** based on real conversations
2. Runs that whole set across engines
3. **Aggregates across the variations** and reports it as one keyword-style ranking

The dashboard looks like a classic SEO rank tracker — a thing every marketer already understands. Zero learning curve.

**Pricing:**
- **Free plan — 1 keyword.** A real product, not a fake lead magnet.
- **$79/mo Pro** — 50 keywords, daily updates, team seats, CSV export

**Features:** rankings, Share of Voice, position, citation source identification and filtering, weekly automated reports, search volume estimates, geo across 50+ countries / 20+ languages, CSV + API. 9 engines.

**Free top-of-funnel tools:** AI crawlability checker, **Reddit thread finder**, llms.txt generator.

**Pain solved:** *"I don't even know which prompts I'm supposed to track."*

> ### ⚠️ Precision note on our wedge
> LLMrefs says it aggregates across prompt variations "to ensure statistical significance." **This is NOT the same thing as our wedge.** They average across *different* prompts. Nobody — at this price tier — runs the *same* prompt repeatedly and reports its variance. Our claim survives, but it must be stated precisely:
>
> *"We don't average different questions together. We ask the SAME question five times and show you how much the answer moves."*

---

## 4. Knowatoa — sells OUTPUT

**Headline:** *"AI has cannibalized your website search traffic. Let's win back your most valuable visitors."*

Note the framing: **loss**, not opportunity. They don't sell visibility — they sell traffic recovery. That is a P&L conversation, not a marketing-metrics one.

**System:**
- 7 engines: ChatGPT, Claude, Perplexity, AI Overviews, AI Mode, Gemini, Meta AI
- **Visibility** → which URLs AI cites
- **Gap Analysis** → where competitors dominate, what to write
- **AI Agents with human names** — *"Sam researches, Connie writes"*
- Weekly tracking, citations, sentiment, growth over time

**Pricing:** $59 Starter / $199 Growth (all engines, API, dedicated support). Free trial, no credit card.

> **The idea worth stealing — personify the fix layer.** "Sam researches, Connie writes" is enormously more comprehensible to a non-technical buyer than "automated content brief generation pipeline." Same feature, one-tenth the explanation cost. This is a *marketing* innovation, not a technical one, and it is free to copy.

**Pain solved:** *"My traffic died and I need content that wins it back."*

---

## 5. The 80/20 conclusion

### The one pattern across all four

None of them beat anyone on measurement quality. Each picked **one pain** and put it in the headline:

- Rankscale → *"too expensive to see everything"*
- Waikay → *"AI is lying about me"*
- LLMrefs → *"I don't know what to track"*
- Knowatoa → *"my traffic died"*

> **At the $20–$79 price point, measurement is table stakes. The headline is the product.**

ReachRadar's current front door is a generic score. That is Tier-4 table stakes with no named pain attached to it.

### What to take from each

| Take | From | Why |
|---|---|---|
| **Credit model priced per engine** (Claude 2, ChatGPT 0.25) | Rankscale | Solves our API quota economics honestly |
| **Meter the fix as a countable unit** ("30 action plans/mo") | Waikay | Proof customers pay per fix, not per measurement |
| **Keyword-first onboarding** — never ask users to write prompts | LLMrefs | Deletes the hardest step in the category |
| **Free tier = 1 real unit**, not a fake demo | LLMrefs | 10,000 users in 15 months |
| **Personify the fix layer** ("Sam researches, Connie writes") | Knowatoa | Free comprehension for non-technical buyers |
| **Loss framing** in the headline, not aspiration framing | Knowatoa | P&L conversation beats metrics conversation |
| **Hallucination / fact-check** as a separate product | Waikay | Fear is a stronger buying trigger than ambition |

### What is still genuinely unclaimed

1. **Same-prompt variance.** LLMrefs averages *different* prompts. Nobody at any price under $500/mo runs the *same* prompt N times and shows the spread.
2. **Recorded before/after outcome ledger.** Waikay sells action plans but does not prove they worked. Nobody ships per-customer outcome history.
3. **Geography.** Rankscale claims 240+ regions and Waikay 40+ countries, but neither is *built for* PK/MENA/SEA — no local sources, no local prompt patterns, no local pricing.

### What NOT to do

- Do not compete on engine count. Rankscale does 17+ at $20.
- Do not build a generic free scan. LLMrefs' free tier is better and already has 10,000 users.
- Do not price per prompt only. Waikay proved the fix is the sellable unit.
