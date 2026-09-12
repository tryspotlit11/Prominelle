# Same Pain, Different Approaches — Who Is Winning and Why

_Researched 2026-08-19. The question this document answers: every player solves the same pain ("does AI mention my brand?"). So why are some scaling and others stalling?_

Companions: `all-tiers-deep-dive.md` (who they are), `landscape-map.md` (the map), `steal-13-build-plan.md` (what we do about it).

---

## 0. The market context that reframes everything

Three facts change how every player below should be read:

1. **The category went from zero to 100+ competing platforms in 18 months**, absorbing $200M+ in venture funding.
2. **It is already in the consolidation phase** — faster than most categories. Ignite Visibility acquired AI Hack (2025); Sitecore acquired Scrunch (May 2026); analysts expect HubSpot / Salesforce / Marketo to buy GEO tools and bundle them.
3. **The middle ground is collapsing.** Profound retreated to custom-only enterprise pricing while self-serve tools start under $30. *"There's almost no middle ground left."*

> **Implication:** with 100+ tools, being "a good AI visibility tracker" is not a position. Every survivor below survives on something that is **not** measurement quality.

---

## 1. The five axes on which they actually differ

They all answer "does AI mention me?" The differences are structural, not cosmetic. Every player makes a distinct choice on each of these five axes.

### Axis A — Which layer do they observe?

| Layer | Who | What it buys them |
|---|---|---|
| **Model weights** (what the model inherently believes) | Evertune | Stable, slow-moving truth; immune to daily search noise |
| **Retrieval layer** (the web search running underneath) | **Otterly**, most others | Citations. Otterly's thesis: pure LLM monitors *literally cannot see citations* |
| **Both, separated** | Evertune | The only one that reports them as two different numbers |
| **Server logs / crawler behaviour** | Profound (Agent Analytics), Trakkr (`/traffic/crawler`) | What bots actually did on your site, not what the answer said |
| **Commerce surfaces** | Bluefish, Brandlight, Goodie | Where money changes hands |

**This is the deepest technical split in the market** and almost no buyer understands it. Otterly built their entire marketing on explaining it.

### Axis B — Where does the question set come from?

This is the axis that most predicts adoption speed.

| Approach | Who | Cost to the user |
|---|---|---|
| **Buy real conversation data** | Profound (1.5B conversations, GDPR panels) | Zero — but costs Profound $155M |
| **Model the demand** | AthenaHQ ("Prompt Volume"), Semrush (126M index) | Zero |
| **Generate from a keyword** | LLMrefs | Almost zero — type one keyword |
| **Generate from the site** | ReachRadar | Zero |
| **Ask the user to write prompts** | Otterly, Trakkr, Peec, Ahrefs, Rankscale, Waikay | **High — this is the category's biggest onboarding wound** |

> Four companies at four price points independently deleted prompt authoring. That convergence is the strongest signal in the entire research.

### Axis C — Where do they stop?

The market segments into four vendor categories by **how far down the chain they go** — and this, not price, is the real segmentation:

```
MEASURE ──→ EXPLAIN ──→ RECOMMEND ──→ EXECUTE ──→ AUTOMATE
   │            │            │            │           │
Rankscale    Ahrefs       Otterly     Writesonic   Trakkr
LLMrefs      Semrush      Waikay      Knowatoa     Bluefish
Peec ────────────────────┘            AthenaHQ     (Scrunch→exit)
```

Named categories in circulation: **enterprise intelligence** (Profound, BrightEdge) · **hybrid SEO/GEO suites** (Semrush, Ahrefs, $129–140) · **pure-play monitoring** (Otterly, Peec, AthenaHQ, $29–489) · **content execution** (Shadow, Frase, from $15).

**And the verdict is in:** *"Most teams over-buy monitoring and under-buy execution."* Analysts are explicit that the 2026 differentiator is whether a tool helps you **act**.

### Axis D — How do they get customers?

| Channel | Who | Efficiency |
|---|---|---|
| **Existing audience** | Semrush (~18% market share by revenue), Ahrefs, Writesonic | Highest — zero acquisition cost |
| **Agencies** | **Peec** (partner directory), Trakkr (`/agency`, white-label) | Very high — 1 agency = 20 clients |
| **Category-creation content** | **Profound** (teardowns of every rival), Otterly ("GEO Experiments") | High, compounding, slow |
| **Free tools as funnel** | Otterly (5 tools), LLMrefs (free tier + 3 tools), Trakkr, HubSpot | High |
| **Enterprise sales** | Bluefish, Brandlight, Adobe, Conductor | Low efficiency, high contract value |
| **Paid ads** | Trakkr (Google, Meta, LinkedIn) | Lowest — rented, stops when you stop |

### Axis E — What do they meter?

| Unit | Who | What it signals |
|---|---|---|
| Prompts | Otterly, Semrush, Trakkr, Peec | "Measurement is the product" |
| Engines / indexes | Ahrefs ($199 each), Otterly (add-ons) | "Coverage is the product" |
| Credits, priced per engine | **Rankscale** (Claude 2, ChatGPT 0.25) | Honest cost pass-through; bootstrapped discipline |
| **Action Plans** | **Waikay** (30 / 90 / 220 per tier) | **"The fix is the product"** |
| Articles | Writesonic, Trakkr | "Output is the product" |

---

## 2. Who is winning — with evidence

### Clear winners

**Profound** — $1B valuation, named "definitive AEO leader" in G2's Winter 2026 report.
*Why:* bought data no competitor can reproduce, then spent the content budget teaching the market the category's vocabulary. **They own both the data and the definitions.**

**Peec AI** — $10M ARR in 16 months, 2,500 customers, 25→70 staff.
*Why:* the agency channel, direct Slack per customer, one sentence a marketer understands instantly. **Their fix layer is the weakest of any serious player and it did not matter.**

**Otterly** — highest customer satisfaction in the category (G2 ~4.9/5 across ~37–54 reviews), Gartner Cool Vendor 2025, 30–40k users.
*Why:* cheapest complete product, a genuinely differentiated technical thesis they can explain in one line, and five free tools feeding the funnel. **Winning on satisfaction; capped by the $29 ceiling they set themselves.**

**Semrush** — ~18% of category revenue.
*Why:* pure distribution. Reviewers call the product thin and flag methodology opacity. **It does not matter — they already own the customer.**

**LLMrefs** — 10,000+ marketers in ~15 months, founded by one person in May 2025.
*Why:* deleted the hardest onboarding step and gave away one real keyword free. **The most capital-efficient result in the entire market.**

**Scrunch** — acquired by Sitecore, May 2026. The category's first exit, on the *fix* thesis, not the measure thesis.

### Stalling or at risk

**Trakkr** — the best product story in the category and the weakest evidence. Homepage metrics are labelled example data; the logo wall (Nike, Spotify, Walmart) has no named case studies behind it.
*Why it matters:* buyer guides now name **"vague or absent methodology documentation"** as the top red flag — *"if vendors can't explain how they capture AI responses or validate citation accuracy, the data is not trustworthy."* Trakkr built the most advanced execution layer and undermined it with unverifiable proof.

**Writesonic** — reviews conclude it "does two things reasonably well instead of one thing exceptionally"; output needs 30–40% editing.

**Rankscale, Waikay, Knowatoa** — sustainable, sharply run, but capped. Breadth (Rankscale's 17+ engines at $20) is exactly what commoditises fastest.

**Pure-play monitors as a class** — squeezed from both directions as the middle collapses.

### The counter-intuitive G2 finding

> *"The three tools with real enterprise review volume all rate lower overall than the tools with almost none."*

Enterprise customers are the **least** satisfied. Peec has one enterprise reviewer out of eighteen and rates well. **Serving enterprise buys revenue and costs satisfaction** — a direct argument against chasing enterprise early.

---

## 3. Why they win — five laws

### Law 1 · Distribution beats product
Peec has the weakest fix layer and the most revenue. Semrush's product is called thin and holds 18% of category revenue. Meanwhile Trakkr has the most advanced product and the thinnest proof.
> **Nobody in this market has won on product quality alone. Nobody.**

### Law 2 · Delete the hardest step, win the funnel
Profound (buy the data), Semrush (126M index), AthenaHQ (model it), LLMrefs (one keyword) — four companies, four price points, one problem deleted. LLMrefs got 10,000 users out of it with one founder.
> **Onboarding friction is the category's biggest hidden cost.**

### Law 3 · Own data that cannot be copied
Profound's 1.5B conversations are the only true moat in the market. AthenaHQ proved the cheap version works: **6 people modelled the demand instead of buying it.**
> Features get copied in weeks. Accumulated data does not.

### Law 4 · Execution is where the market is moving
Scrunch was acquired on the fix thesis. Bluefish raised $43M on "control, not observation." Waikay meters Action Plans. Analysts: *"Most teams over-buy monitoring and under-buy execution."*
> **Measurement is the receipt. The fix is the product.**

### Law 5 · Show your methodology or lose trust
The top buyer red flag is now absent methodology documentation. Otterly's FAQ openly explains *why* their results differ from a manual ChatGPT search — and they hold the highest satisfaction score in the category. Trakkr publishes example data as if it were real — and has the weakest proof.
> **In a market where every tool produces a different number for the same question, transparency IS the product.**

### The uncomfortable sixth observation

> *"Buyers often want something they can expense quickly, mention in status meetings, and make them look productive within days of use — which explains adoption even when tools fall short on accuracy."*

Cited buyer barriers: training/skill gaps **26%**, tool fragmentation **20%**, budget **19%**, unclear ROI **12%**.

**Note what is missing from that list: accuracy.** Buyers are not churning over wrong numbers — they churn over complexity, fragmentation, and having nothing to show. Which means:

- Accuracy alone will not win customers.
- But it is the only thing that lets a customer *prove* the tool worked — and "unclear ROI" is 12% of churn.
- **Accuracy is a retention weapon, not an acquisition weapon.** Sell speed-to-something-showable; keep them with proof.

---

## 4. Summary table — approach vs outcome

| Player | Layer observed | Question source | Stops at | Channel | Meters | Outcome |
|---|---|---|---|---|---|---|
| **Profound** | retrieval + logs + panels | bought | recommend | content moat | prompts | 🟢 $1B |
| **Peec** | retrieval | user writes | recommend (weak) | **agencies** | prompts | 🟢 $10M ARR |
| **Otterly** | **retrieval (explicit)** | user writes | recommend (18 types) | free tools + research blog | prompts | 🟢 best satisfaction |
| **Semrush** | retrieval | **126M index** | explain | **owned audience** | prompts/domain | 🟢 18% revenue |
| **LLMrefs** | retrieval | **1 keyword** | measure | free tier | keywords | 🟢 10k users, solo |
| **Scrunch** | site/infra | — | execute | enterprise | — | 🟢 acquired |
| **Bluefish** | commerce | custom | automate | enterprise sales | custom | 🟡 early, funded |
| **Evertune** | **weights + live, split** | modelled | measure (100×) | adtech partners | responses | 🟡 early, funded |
| **AthenaHQ** | retrieval | **modelled** | execute (agents) | YC network | credits | 🟡 small, smart |
| **Trakkr** | retrieval + traffic | user writes | **automate** | paid ads | prompts/articles | 🔴 weak proof |
| **Ahrefs** | retrieval | user writes | explain | owned audience | engines | 🟡 capped by price |
| **Writesonic** | retrieval | user writes | execute | owned audience | articles | 🟡 split identity |
| **Rankscale** | retrieval | user writes | measure | bootstrapped | **credits/engine** | 🟡 capped |
| **Waikay** | retrieval | user writes | recommend | — | **action plans** | 🟡 capped |
| **Knowatoa** | retrieval | user writes | execute (agents) | — | — | 🟡 small |

---

## 5. What this means, stated plainly

**The pain is identical. The approach is what separates them. And the evidence says approach beats product every time.**

Six things this market has now proven:

1. **Measurement is commoditised.** 100+ tools, free tiers, $20 entry points. It is table stakes, not a position.
2. **The middle is collapsing.** Enterprise went custom-only; self-serve went under $30. A player must pick an end.
3. **Execution is where value is moving** — the acquisition, the funding, and the analyst consensus all point one way.
4. **Distribution decides the winner**, not features. Every single winner above won on channel.
5. **Transparency is a differentiator** in a market where every tool returns a different number.
6. **Enterprise customers are the least satisfied customers.** Revenue there costs satisfaction.

And one gap nobody has closed: **nobody proves their fix worked.** Ahrefs' own documentation concedes Brand Radar *"cannot prove whether one optimization directly produced the change."* Trakkr's proof is example data. Otterly has four case studies. Peec publishes none. Waikay sells Action Plans without evidence they work.

In a market where "unclear ROI" is 12% of churn and buyers must justify spend in status meetings, **the tool that can prove the fix worked has something none of the other hundred can say.**
