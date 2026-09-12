# The Learning Matrix — What to Take From Whom

_Written 2026-08-19. Answers one question: which competitors do we model ReachRadar on, and what exactly do we take from each?_

Follows: `reachradar-direction.md` · `who-wins-and-why.md`

---

## 0. The verdict

The proposed learning set — **Profound, Peec, Otterly, Trakkr** — is broadly right. Two corrections make it correct.

1. **Profound is not a product model. It is a content model.** They won on $155M of purchased data. Copying their product means copying a moat we cannot buy.
2. **Two players are missing that fit our actual situation better than Profound does** — LLMrefs (one founder, 10,000 users, 15 months) and AthenaHQ (6 people, modelled what Profound bought).

**Biggest ≠ most learnable.** Our constraint is not "how do we look like a $1B company." It is "what can a small bootstrapped team execute that wins."

---

## 1. The trap this document exists to prevent

> "Our app should be like the winners."

In a market with **100+ platforms built in 18 months, already consolidating**, this is the most reliable way to lose. Four winners' features stacked into one app produces a worse version of all four — with no audience to sell it to.

The research already settled why: measurement is commodity, the middle is collapsing, and **distribution decides the winner, not features**.

**The correct formula:**

> **90% familiar shape + 10% claim nobody else can make.**

The 90% is why a marketer can use it without training — and *training/skill gaps are 26% of churn in this category*, the single largest cause. Familiarity is a feature.

The 10% is the only reason they choose us over the other hundred.

**Take the 90% from all four. Take the 10% from nobody.**

---

## 2. Each teaches one thing — do not blend them

| Competitor | Teaches | Do NOT take |
|---|---|---|
| **Otterly** | **PRODUCT** — the shape | Their positioning, their hard paywall, their $29 ceiling |
| **Peec** | **CHANNEL** — how to sell | **Their product** — weakest fix layer in the market |
| **Trakkr** | **IDEAS** — UX and monetisation mechanics | Their proof standard — example data killed their credibility |
| **Profound** | **CONTENT** — category creation | Their product and data strategy — unbuyable |
| **LLMrefs** ⭐ | **EFFICIENCY** — one founder, 10k users | Their stopping point (measure only) |
| **AthenaHQ** ⭐ | **AMBITION AT SMALL SCALE** — model what others buy | Their $270 price with a 6-person support load |

---

## 3. Otterly — the PRODUCT model

The right one to copy the shape from: same retrieval layer, same price band, same team scale, and the category's highest satisfaction score (G2 ~4.9).

**Take:**
- Nav shape — Overview · Prompts · Citations · Recommendations · Audit
- Metric vocabulary — `brandCoverage`, `shareOfVoice`, `citationShare`, `averageRank`, sentiment/NSS
- Recommendation lifecycle — `suggested → todo → archived`, `notStarted → inProgress → complete`
- Citation delta tabs — New / Increased / Stable / Decreased / **Lost**
- Crawlability check run **as each named bot** + static-vs-JS diff
- Five free tools as funnel
- Storing the raw AI answer text **and the engine's own web-search queries**

**Reject:**
- Their positioning ("objectivity") — they own it, and it is provably theirs
- **Hard paywall** — trial ends, whole app locks, habit dies
- One run per prompt per day — this is precisely the gap we attack
- Treating $29 as a ceiling rather than an entry point

---

## 4. Peec — the CHANNEL model

**Take:**
- **Agency channel** — a public partner directory; 1 agency = 20 clients
- **Direct human support** per customer (their Slack access is a real differentiator)
- **One sentence a marketer understands instantly** — *"Your SEO is great and AI still ignores you"*
- A UI usable with zero training

**Reject — emphatically:**
- **Their product.** Reviews state it plainly: *"primarily a monitoring tool, providing rich data but offering minimal guidance on how to improve."*

> Peec has the weakest fix layer and the most revenue. **Copying their product means copying the part that is not why they won.**

---

## 5. Trakkr — the IDEAS model

The best product thinking in the category, undermined by its own evidence standard.

**Take:**
- **Soft paywall** — stay logged in, tiles show `--` + inline Upgrade, `?feature=` in the URL *(already built in `lib/plans.ts`)*
- **Benefit-phrased nav** — *"Is AI telling the truth about you?"* *(already built in `AppChrome.tsx`)*
- **Category leaderboard** — "You: #28 of 504" with Compare-vs on every row
- Actions ranked by **impact × effort**
- Hallucination/accuracy as a separate module

**Reject:**
- **Their proof standard.** Example data on the homepage, an uncorroborated logo wall. Buyer guides now name absent methodology as the **#1 red flag**.
- Auto-applying fixes to live sites — liability, and they own it
- Paid ads as primary channel — rented, stops when payment stops

> **Trakkr is the cautionary tale: the best product in the category is stalling because it cannot prove anything.** Everything in our proof loop exists because of what happened to them.

---

## 6. Profound — the CONTENT model only

**Take exactly one thing:** their content engine. They publish teardown reviews of every rival and taught the market the category's vocabulary. **They own both the data and the definitions.** Otterly runs the smaller version ("GEO Experiments" original research).

**Reject everything else.** Their moat is 1.5B purchased conversations, CDN server-log integrations, and enterprise sales. Not buyable, not copyable, not relevant.

> **Profound is a library, not a blueprint.** Read their blog weekly; do not model the product.

---

## 7. LLMrefs ⭐ — the EFFICIENCY model *(missing from the original four)*

**One founder. May 2025. 10,000+ marketers in ~15 months.**

Closer to our actual situation than any of the big four, and the most capital-efficient result in the market.

**Take:**
- **Delete the hardest step.** They removed prompt authoring entirely — type a keyword, they generate the fan-out. *(We already have this via site-based generation — protect it.)*
- **Free tier = one real unit**, not a demo. One real keyword, free forever.
- Three free utility tools as top-of-funnel
- Make the dashboard look like something users already know (a rank tracker) — zero learning curve

**Reject:** stopping at measurement.

---

## 8. AthenaHQ ⭐ — the AMBITION model *(missing from the original four)*

**6 people. YC. $2.7M. Ex-Google Search and DeepMind founders.**

Profound solved the "which prompts matter?" problem by *buying* 1.5B conversations. **Athena solved it by modelling it — with six people.**

**Take:**
- **Model what bigger players buy.** This is the template for our outcome ledger: Profound bought proprietary data; ours is generated by customers using the product.
- Proof that a very small team ships a complete product against $155M rivals

**Reject:** $270 pricing with a 6-person support burden; agent output that drifts into generic AI-speak.

---

## 9. Re-ranked learning set

| Rank | Competitor | Learn | Weight |
|---|---|---|---|
| 1 | **Otterly** | Product shape | 🔴 Highest — study weekly |
| 2 | **LLMrefs** | Efficiency, free tier | 🔴 Highest — closest to our situation |
| 3 | **Trakkr** | UX + monetisation ideas, and the proof warning | 🟠 High |
| 4 | **Peec** | Channel only | 🟠 High |
| 5 | **AthenaHQ** | Small-team ambition | 🟡 Medium |
| 6 | **Profound** | Content strategy only | 🟡 Medium — read, don't model |

---

## 10. What this produces

| Layer | Source | % |
|---|---|---|
| Product shape, metrics, nav | Otterly | ~50% |
| Onboarding, free tier | LLMrefs | ~15% |
| Paywall, leaderboard, UX | Trakkr | ~15% |
| Channel, support, positioning voice | Peec | ~10% |
| Content engine | Profound + Otterly | — |
| **Scan → Fix → PROVE loop** | **Nobody** | **~10%** |

**90% familiar. 10% unrepeatable.**

That 10% is the outcome ledger. It is the only part no competitor can copy — not because it is technically hard, but because it **accumulates**. Features get cloned in weeks; a year of recorded before/after outcomes cannot be.

---

## 11. The one sentence to check every decision against

> **"Are we copying the part that made them win, or the part that happened to be there?"**

- Peec's features: there. Peec's agency channel: why they won.
- Profound's product: there. Profound's content engine: why they won.
- Trakkr's automation: there. Trakkr's soft paywall: why users stay.
- Otterly's price: there. Otterly's transparency: why they're the most trusted.
