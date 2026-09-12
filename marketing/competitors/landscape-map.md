# AI Visibility Market — Full Landscape Map

_Researched 2026-08-19. Companion to `otterly-vs-trakkr-teardown.md` (the deep dive on our two direct competitors)._

---

## 0. The map in one screen

The market has split into **four tiers that barely compete with each other**. Knowing which tier you are in matters more than any feature list.

| Tier | Who | Price | What they actually sell |
|---|---|---|---|
| **1. Enterprise / funded** | Profound, Bluefish, Brandlight, Evertune, Adobe, Conductor | $2k–$25k/mo | Data moats + boardroom reporting |
| **2. Mid-market PLG** | Peec, Semrush, Ahrefs, Writesonic, Scrunch | $99–$500/mo | Speed, simplicity, existing audience |
| **3. Direct competitors** | **Otterly, Trakkr, AthenaHQ** | $29–$295/mo | Full checker→track→fix loop for SMB |
| **4. Price floor / indie** | Rankscale, Waikay, LLMrefs, Knowatoa | Free–$60/mo | Cheap measurement, no fix layer |

**ReachRadar sits in Tier 3, and is being squeezed from Tier 4 below.**

---

## Tier 1 — Enterprise (different game, but read them)

### 1. Profound — the category king
- **Money:** $155M total, $1B valuation (Feb 2026, Lightspeed; Sequoia, Kleiner Perkins)
- **Thesis:** be the Salesforce of the next marketing era
- **Moat = three data layers nobody else has:**
  1. Live AI results across 10+ engines
  2. **Conversation Explorer** — 1.5B real user conversations from GDPR double-opt-in panels, with age/income/gender breakdowns
  3. **Agent Analytics** — pulls your server logs via Cloudflare/Vercel/Fastly/Akamai to show how AI crawlers behave
- **Pain solved:** "I have no idea what people actually ASK AI in my category." Everyone else guesses prompts; Profound knows.
- **Price:** $99 (ChatGPT only) / $399 (3 engines) / enterprise $2k–5k+
- **Learn:** their blog. They publish teardowns of every rival — that IS their content moat.

### 2. Bluefish AI — the agentic bet
- **Money:** $68M total ($43M Series B, Apr 2026, Threshold + NEA)
- **Customers:** Adidas, American Express, Ulta Beauty
- **Thesis:** agentic marketing for the Fortune 500 — not just tracking, but acting inside AI surfaces
- **Pain solved:** "AI agents will soon buy on behalf of consumers, and my brand has no presence in that layer"

### 3. Brandlight — the shopping-surface bet
- **Money:** ~$35.75M ($30M Series A, Feb 2026, Pelion). Founded Oct 2024.
- **Thesis:** optimise for **AI shopping** surfaces specifically
- **Signal:** Bluefish and Brandlight independently converged on the same thesis. Two funded companies betting on AI commerce is a real directional signal.

### 4. Evertune — the statistical-rigor bet (READ THIS ONE CAREFULLY)
- **Money:** $20M ($15M Series A, Felicis). Founded 2024 NYC by **early Trade Desk team members**
- **Thesis:** every other tool runs a prompt once and reports noise. Evertune runs **each prompt up to 100× per model** and analyses **~1 million AI responses per brand per month** to produce statistically significant results
- **They separate two things nobody else does:** the model's *foundational knowledge* (what the model inherently believes) vs *live app responses* (what web search returns today)
- **Products:** AI Brand Index, Shopping Intelligence, and **AI Retargeting** via Index Exchange + The Trade Desk — adtech DNA showing
- **Direct impact on ReachRadar:** our recorded open wedge #1 was "nondeterminism honesty — nobody runs it 5× and shows a range." **Evertune does exactly this, at 100×, and it is their headline positioning.** See §4.

### 5. Adobe LLM Optimizer & Conductor — the incumbents
- Adobe: GA since Oct 2025, opaque enterprise quotes, no self-serve
- Conductor: $150M raised (2021), bolted AEO onto legacy SEO
- **Learn:** nothing product-wise. They prove the category is real enough for Adobe to ship.

---

## Tier 2 — Mid-market PLG

### 6. Peec AI — the revenue rocket
- **Money:** ~$29M raised, raising at $200M valuation. **$10M ARR in 16 months** ($0→$5M in 11, →$10M in 5). 2,500 customers. 25→70 staff. Berlin→NY.
- **Thesis:** "Your SEO is great and AI still ignores you"
- **Fix system: the weakest of any serious player.** Reviews call it "primarily a monitoring tool, minimal guidance on how to improve"
- **So why does it win?** Agency channel (1 agency = 20 clients), direct Slack support per customer, middle pricing (€90–499), and a UI a marketer uses without training
- **Learn:** this is the single most important lesson in the whole market. See §4.

### 7. Semrush AI Visibility Toolkit / Ahrefs Brand Radar — the audience plays
- Semrush: $99/mo per domain **on top of** a $139–499/mo plan. 25 prompts base.
- Ahrefs: $199/mo per engine or $699 bundled, plus $129+ base. All-in $828–1,148/mo.
- **Moat is the existing user list, not the product.** Both are widely reviewed as thin.
- **Threat to us:** distribution, not features.

### 8. Writesonic GEO — the content bundle
- GEO features only from **$249/mo** Professional; cheaper tiers are pure writing tools
- **Thesis:** track the gap, then immediately generate the content to fill it
- **Learn:** bundling measurement with generation raises the price ceiling — but it is the "AI content tool" trap already rejected in `[[reachflow-reachradar-strategy]]`

### 9. Scrunch AI — the exit
- $19M raised, **acquired by Sitecore May 2026** — the category's first exit
- **Thesis:** "rebuild the internet for AI consumption" — attacked the fix side, not the measure side
- **Learn:** the acquirer bought the *fix* thesis. That is where strategic value sat.

---

## Tier 3 — Our direct competitors

_Full teardown in `otterly-vs-trakkr-teardown.md`. Summary only here._

### 10. Otterly.AI — sells ACCURACY
- $29/mo floor. 30–40k marketing pros. Gartner Cool Vendor 2025. G2 4.8.
- **Thesis:** "LLM Monitoring ≠ AI Search Monitoring" — monitor the *retrieval* layer, query clean and unpersonalised. They sell objectivity.
- **Fix system:** most structured in the market — 18 recommendation types (`general|off_page|on_page`), lifecycle `suggested→todo→archived`, `notStarted→inProgress→complete`, LLM-written reasoning per item. **9 of 18 are off-page.**
- **Weakness:** hard paywall kills the habit. No `runCount`/variance in the data model — one run per prompt per engine per day.

### 11. Trakkr.ai — sells AUTOMATION
- $100/mo floor. 8 models. Weaker social proof (homepage numbers labelled example data).
- **Thesis:** "Don't just track your AI visibility — change it." Positioned *against* the measurement category.
- **Fix system:** most aggressive — Automations apply fixes to live sites with audit + rollback; `/ai-pages` serves crawler-specific variants; `/accuracy` detects hallucinations about you; `/reddit` module.
- **Best ideas to steal:** soft paywall (`?feature=perception` on upgrade URLs) and the category-wide leaderboard ("You: #28 of 504").

### 12. AthenaHQ — sells FOCUS
- YC W25, $2.7M seed, **6 people**. Free tier ($25 credit) → $295/mo.
- **Thesis:** AEO with content agents + brand-integrity (hallucination) detection
- **Learn:** proof that 6 people can ship a complete product in this category.

---

## Tier 4 — The price floor (squeezing us from below)

### 13. Rankscale — ~$20/mo, credit-based, 17+ engines, AI Readiness Score, 30-day trial
### 14. Waikay ("What AI Knows About You") — $24.95→$444, API from $69.95. The only credible entry below Otterly.
### 15. LLMrefs — **has a free tier**, 10,000+ marketers, 10 engines, geo-targeting in 20+ countries
- **Contrarian method worth noting:** it does NOT ask users to write prompts. It auto-generates prompt fan-outs from SEO keywords and shows a keyword-style dashboard. Removes the hardest onboarding step in the whole category.
### 16. Knowatoa — free tier → $59 → $199

**Implication:** cheap measurement is a solved, free, commodity problem. There is no business below $29 that is not already served.

---

## §4 — What this changes for ReachRadar

### Correction to the recorded strategy

`[[reachradar-competitive-wedge]]` lists **"nondeterminism honesty"** as open wedge #1 — "nobody sells 'we ran it 5× and here's the range.'"

**That is no longer accurate.** Evertune runs each prompt **up to 100× per model**, analyses ~1M responses per brand per month, and "statistically significant" is their literal headline. They raised $15M on it.

**But the wedge moved rather than died:**
- Evertune is enterprise/adtech, priced for brands already running Trade Desk retargeting. No self-serve, no SMB tier.
- Otterly, Trakkr, Peec, Rankscale, Waikay, LLMrefs — **none** of them have a `runCount` or variance field.
- So the honest claim is no longer *"nobody does this."* It is **"nobody under $500/mo does this."**
- Bonus: Evertune's existence is *proof the method matters*, and we can cite them: "Enterprise tools run prompts 100×. The $29 tools run them once. We are the first to bring statistical honesty to SMB pricing."

### The single biggest lesson in this map

Rank the players by fix-system quality and by revenue, and the lists are **inverted**:

| | Best fix system | Most revenue |
|---|---|---|
| 1 | Trakkr (auto-apply, rollback) | **Peec** ($10M ARR) |
| 2 | Otterly (18 types, lifecycle) | Otterly (30–40k users) |
| 3 | Peec (basic suggestions) | Trakkr (weak proof) |

**Peec has the weakest fix layer and the most money.** They win on one clear sentence, an agency channel, and per-customer Slack.

> Product quality is not what is winning this market right now. **Clarity + channel + habit** is.

### Where the real air is

1. **Statistical honesty at SMB price** — repositioned, still defensible (see above)
2. **Geography** — every player above is built for US/EU. PK/MENA/SEA is unserved. Otterly's own report filtered to Pakistan returned thin data.
3. **Recorded before/after outcome ledger** — Trakkr's proof is example data; Otterly has 4 case studies; Peec has none published. Nobody ships a per-customer outcome history. This is the "Adversarial Outcome" data spine from `[[reachflow-reachradar-strategy]]`.
4. **Onboarding friction** — LLMrefs proved you can skip prompt-authoring entirely by fanning out from keywords. Everyone else makes the user do the hardest work first.

### Do not compete on
- Engine count (Rankscale does 17+ at $20)
- Cheap measurement (LLMrefs and Knowatoa are free)
- Auto-applying fixes to live sites (liability, and Trakkr is already there)
- Enterprise data panels (Profound spent $155M)
