# Stress Test — Is Scan → Fix → Prove → Growth the Right Architecture?

_Written 2026-08-19. A deliberate attempt to break our own plan before building on it._

Tests: `reachradar-direction.md` · against `who-wins-and-why.md` and `learning-matrix.md`

---

## Verdict up front

**The architecture is correct. The sequencing is not.**

The four loops survive every test. But three flaws in *ordering* would have hurt badly if we had built it as written. All three are fixable without changing the strategy.

---

## Test 1 · Does it concentrate on the three winning factors?

`who-wins-and-why.md` established three factors that explain every winner and every stalled player.

| Factor | Covered? | By what |
|---|---|---|
| **1. Channel beats product** | ⚠️ **Yes, but sequenced last** | Loop 4 — listed as feature #8 of 10 |
| **2. Delete the hardest step** | ✅ Already done | Site-generated prompts, day one |
| **3. Own data nobody can copy** | ✅ Yes | Loop 3, the outcome ledger |

**Finding: factor #1 is the single strongest predictor of winning in this market, and our plan schedules it eighth.** That is an 80/20 violation hiding inside a correct strategy.

Peec won on channel with the weakest product. Semrush holds 18% of revenue with a product reviewers call thin. Trakkr built the best product and stalled. **Channel is not a phase — it runs from day one.**

---

## Test 2 · Does it match Otterly's proven shape?

Otterly's app surface: **Overview · Prompts · Citations · Recommendations · Agent analytics**, plus GEO Audit Tools.

| Our loop | Otterly's equivalent |
|---|---|
| Scan | Overview + Prompts + Citations + Audit Tools |
| Fix | Recommendations |
| **Prove** | **— nothing** |
| Growth | Free tools + GEO Experiments blog (outside the app) |

✅ **Confirmed.** Our architecture is Otterly's proven shape plus exactly one new surface. That is precisely the "90% familiar + 10% unrepeatable" formula from `learning-matrix.md` — and the 90% is what keeps us clear of the category's largest churn cause (training/skill gaps, 26%).

---

## Test 3 · The cold-start problem ⚠️ *the serious one*

Trace what a new user actually experiences:

```
Day 1   scan → score + fix           (competitors give this too)
Day 2   user must DO the fix         ← we don't control this
Day 3-14 wait                        ← nothing happens
Day 15  re-scan → before/after       ← the moat finally appears
```

**Our entire differentiator lives two weeks in, behind an action we cannot control.**

Meanwhile the research says buyers want *"something they can expense quickly, mention in a status meeting, and look productive with within days."* And churn is driven by complexity (26%), fragmentation (20%), budget (19%) — **all of which bite in week one, before our moat exists.**

On day 1 we are indistinguishable from a free tool. That is where users decide.

### Additional dependency risks in the same chain

- **The user may never do the fix.** Off-page fixes (a Reddit post, a listicle submission, a Wikipedia edit) take days or weeks. No fix → no ledger → no moat. Our core asset depends on user behaviour we don't control.
- **Volume.** "We ran 500 fixes" needs hundreds of users completing fixes first. Loop 4's best content is gated behind Loop 3 reaching scale.

### The correction — split Prove into two halves

"Proof" is not one thing. It is two, and they have completely different timescales:

| | **Proof of Measurement** | **Proof of Outcome** |
|---|---|---|
| Answers | *"How sure are you?"* | *"Did it work?"* |
| Available | **Minute 1** | Week 2+ |
| Needs from user | **Nothing** | They must do the fix |
| Built by | Feature #2 (5× variance) + #3 (per-bot crawl, static/JS diff) | Feature #6 (outcome ledger) |
| Job | **Acquisition** | **Retention + moat** |

Both are honestly "proof" — the brand stays coherent. But the first arrives instantly, requires nothing from the user, and **no competitor under $500/mo offers it either.**

**Revised architecture:**

```
SCAN ──→ PROVE-NOW ──→ FIX ──→ PROVE-LATER ──→ GROWTH
         (minute 1)            (week 2+)          │
              │                     │             │
              └─────────────────────┴─────────────┘
                    both feed the content engine
```

This closes the cold-start gap without changing a single strategic decision.

---

## Test 4 · Can we actually deliver "proof"? ⚠️ *the trap*

If the score rises after a fix, **was it the fix?** Or a model update, a competitor's page dropping, or ordinary drift?

Ahrefs' documentation concedes Brand Radar *"cannot prove whether one optimization directly produced the change."* It is worth considering that they wrote this because **it is genuinely not provable**, not because they were lazy.

> **If we promise causal proof and cannot deliver it, we become Trakkr** — claims without methodology, which the 2026 buyer guides now name as the #1 red flag. That is the exact failure we built this architecture to avoid.

### The correction — record, never claim causation

Do not say *"this fix caused +14 points."*

Say: **here is the complete record.**

> **Fix:** Listed on `bestaeotools.com/top-10`
> **Before** (Aug 3): 34 · 3 of 5 runs · #4–10
> **After** (Aug 10): 48 · 4 of 5 runs · Top 3
> **Also changed that week:** 2 new competitors entered, 1 source lost
> *We record what changed. We don't claim what caused it.*

This is **stronger**, not weaker:
- It is honest, and honesty is what put Otterly at G2 4.9 — their FAQ openly explains why their numbers differ from a manual ChatGPT search
- It matches the transparency positioning instead of contradicting it
- It is still something **nobody else records at all**
- Across hundreds of records, patterns emerge that *are* statistically defensible — and that becomes Loop 4's content

**Revised claim wording:** ~~"We prove the fix worked"~~ → **"We're the only tool that records what happened after you acted."**

---

## Test 5 · Does it avoid the known failure modes?

| Failure mode | Who it killed | Are we exposed? |
|---|---|---|
| Measurement-only → churn | Peec's weak fix layer; generic free tools | ❌ No — Fix loop |
| Claims without methodology | **Trakkr** | ⚠️ **Yes** — fixed by Test 4 |
| Hard paywall kills habit | Otterly | ❌ No — soft paywall already built |
| Prompt-authoring friction | Otterly, Trakkr, Peec, Rankscale, Waikay | ❌ No — site-generated |
| Enterprise satisfaction trap | The three tools with enterprise reviews rate lowest | ❌ No — SMB only |
| Rented distribution | Trakkr's paid ads | ❌ No — owned content |
| Commodity breadth | Rankscale (17+ engines at $20) | ❌ No — depth over breadth |

Six of seven avoided by design. The seventh is now closed.

---

## Test 6 · Is there a better architecture we're missing?

Three alternatives, honestly considered:

**A · Pure execution (Trakkr / Scrunch model)** — skip proof, auto-apply fixes.
Rejected: liability, Trakkr owns it, and Scrunch needed enterprise scale to exit on it.

**B · Pure distribution (Peec model)** — thin product, all channel.
Rejected: it works, but it needs a sales team and agency relationships we don't have yet. **We can adopt this channel later; we cannot start here.**

**C · Vertical niche** — one industry only, own it completely.
**Genuinely strong, and complementary rather than competing.** Nobody serves PK/MENA/SEA; every player is built for US/EU. This is not an alternative architecture — it is a *targeting* decision that sits on top of the same four loops. Worth revisiting once Loop 1 is stable.

**No alternative beats the four loops.** Option C should be kept live as a targeting question.

---

## The three corrections

| # | Problem | Correction |
|---|---|---|
| **1** | Channel is factor #1 but scheduled 8th | **Loop 4 runs in parallel from week one.** The first article needs only feature #2's variance data, not 500 fixes. |
| **2** | The moat appears two weeks in; day 1 is generic | **Split Prove.** Proof-of-Measurement (instant, features #2+#3) does acquisition. Proof-of-Outcome (features #5+#6) does retention. |
| **3** | Promising causal proof we can't deliver | **Record, don't claim.** "We record what happened after you acted" — not "we prove the fix worked." |

### Revised feature order

| # | Feature | Loop | Change |
|---|---|---|---|
| 1 | Engine v2 + freeze prompt set | Scan | unchanged — still the keystone |
| 2 | **Same-prompt variance (5×, show range)** | **Prove-Now** | ⬆️ now an *acquisition* feature |
| 3 | **Per-bot crawl + static/JS diff** | **Prove-Now** | ⬆️ same |
| 4 | **First research article** | **Growth** | ⬆️⬆️ **from #8 to #4** — needs only #2's data |
| 5 | One complete fix with artefact | Fix | unchanged |
| 6 | Fix lifecycle | Fix | unchanged |
| 7 | Outcome **record** (not "proof") | Prove-Later | reworded |
| 8 | Weekly re-scan + diff email | Prove-Later | unchanged |
| 9 | Free tools spun out of #3 | Growth | unchanged |
| 10 | Meter fixes, not scans | — | unchanged |
| 11 | Agency mode | Growth | unchanged |

---

## Final answer

**Yes — this is the right base architecture, and it is 80/20 correct.**

- It matches Otterly's proven shape (Test 2), so it is familiar where familiarity reduces churn
- It adds exactly one surface nobody else has (the record)
- It avoids all seven known failure modes (Test 5)
- It beats every alternative we could construct (Test 6)
- Loop 3 feeds Loop 4 — the product generates its own marketing, which is Profound's strategy without Profound's capital

**With three corrections applied:** channel starts now, proof splits in two, and we record rather than claim.

> **"We're the only AI visibility tool that shows you how much the answer moves — and records what happened after you acted."**

Ready to build. Feature #1 is still the keystone: nothing above works on a number that swings 13 points on its own.
