# Fix & Prove-Later Build Plan — Features 4 · 5 · 6 · 7 · 8

Follows `scan-phase-build-plan.md`. Scan phase (#1 #2 #3) shipped and renders.
This plan covers the Fix loop, the Prove-Later loop, and the first Growth article.

**The one rule carried forward from the Scan phase: nothing is done until it renders.**
Features #1–#3 were ~90% built in the backend and ~0% visible for weeks. Every task
below names its UI surface. A task with no UI surface is not on this plan.

---

## Part 0 — What the audit found (read this before planning anything)

Features 5–8 are **not greenfield**. They are ~70% built, disconnected, and blocked
by two small bugs.

| Feature | Real status | What's actually missing |
|---|---|---|
| #5 Fix artefact | **20%** — recs are static template strings | The artefact itself. This is the only true build. |
| #6 Fix lifecycle | **90% — already works** | Quota enforcement only |
| #7 Outcome record | **Schema built, blocked by 1 line** | Bug fix + the display |
| #8 Weekly rescan + email | **25%** | Provider, cron config, execution |
| #4 Research article | **0%** | Public route + aggregate query |

### The two bugs that block the entire Prove-Later loop

**Bug 1 — the outcome ledger can never be written.**
`app/api/recommendations/route.ts:52` calls `listRecommendations(user.id, "", undefined)`.
That function filters `.eq("domain", domain)`; an empty string matches zero rows, so
`rec` is always `undefined` and the `outcome` object is never built. The columns
`score_before`, `score_after`, `scan_id_before`, `scan_id_after` exist in migration 008
and are unreachable.

**Bug 2 — the UI never sends the trigger.**
`RecommendationsPanel.markDone` never sends `scanIdAfter`, so even with Bug 1 fixed the
branch stays unreachable.

**Feature #7 is one line and one prop away from working.** It was never an architecture gap.

### Security issues found in the same code (fix in the same pass)

1. `PATCH /api/recommendations` and `PATCH /api/experiments` update by `id` with the
   Supabase **admin** client and **no `user_id` check**. Neither table has RLS. Any
   authenticated user can mutate another user's rows by knowing a UUID.
2. `GET /api/leaderboard` is **completely unauthenticated** and does a global read of
   every row in `scans` — it exposes every user's domains and scores.

### Dead code to decide on

`lib/experiments.ts` + `/api/experiments` + migration 009 are a complete backend CRUD
with **zero UI and zero callers**. See Part 8 for the decision.

---

## Part 1 — The architectural insight

**Features 5, 6, 7 and 8 are not four features. They are one object with a lifecycle:
the Fix Ledger.**

```
#5  the ledger entry + the artefact attached to it
#6  the status field on that entry
#7  the before/after snapshot bound to that entry
#8  the scheduler that fills in the "after" without the user doing anything
#4  the aggregate read-model over all entries
```

Built as four features, you get four half-wired things — which is exactly the state the
audit found. Built as one spine with four views, each one makes the next cheaper.

**Consequence for sequencing:** the ledger write path must be correct before anything
else is built on it. That is Phase 0, and it takes hours, not days.

---

## Part 2 — Why our record is credible when nobody else's is

This is the part that matters most, and it comes from a chain that already exists.

```
#1 frozen prompt set  →  the CONTROL     (same questions, so before/after is comparable)
#2 same-prompt 5×     →  the NOISE FLOOR (we know how much the number moves on its own)
#5/#6 fix ledger      →  the INTERVENTION LOG
#7 outcome record     →  the reading, stated against the noise floor
#8 weekly rescan      →  fills the "after" automatically
#4 research article   →  the aggregate becomes distribution
```

**The sharp bit:** because #2 stores run-to-run variance, we can say whether a before/after
change is **outside the variation we measured on that exact question** — without ever
claiming causation.

Verified across all three majors: **nobody stores variance.**

| | Runs per prompt/model/day | Variance field |
|---|---|---|
| Otterly | 1 | none (`runCount`, `variance`, `stdDev`, `samples` — zero hits in their spec) |
| Peec | 1 (`1 prompt x 1 model x 1 day = 1 credit`) | none |
| Trakkr | 1 | phrasing variants only, not repeat runs |

They accumulate days to get a sample. We sample within a single scan. That means we can
put a noise band on a single before/after pair and they structurally cannot.

### What the record says (exact copy, do not deviate)

> **Fix:** Listed on `bestaeotools.com/top-10`
> **Before** (3 Aug): 34 · named in 3 of 5 runs · #4–10
> **After** (10 Aug): 48 · named in 4 of 5 runs · Top 3
> **Run-to-run spread we measured on this question:** ±6 points
> **Also changed that week:** 2 new competitors entered, 1 source lost
> **Questions:** frozen — identical set both scans
>
> *We record what changed. We don't claim what caused it.*

### The honesty rules, binding on every string we ship

- Never `"this fix caused +14 points"`. Always `"here is the complete record."`
- Borrow Trakkr's discipline, not their claims: **windows freeze when the user marks
  `done`**, the word is **"coincided with"**, and unmeasurable cases are excluded from
  any rate we publish.
- A one-run difference on n=5 is **within** normal variation — say so, don't render it
  as movement.
- A brand at score 0 shows `—`, never a delta. (Trakkr renders ±4 deltas on brands
  sitting at 0. That is noise rendered as signal and it is a free credibility win to
  not do it.)
- Say **"nobody under $500/mo"**, never "nobody" — Evertune samples 100× per model.
- Publish null results. Trakkr shipped an llms.txt tool and published
  *"the honest null result: llms.txt shows no citation lift."* That is the most
  defensible ground in the category and it costs nothing but nerve.

**Positioning line, updated:**
~~"We prove the fix worked"~~ → **"We're the only tool that records what happened after you acted."**

---

## Part 3 — Phase 0 · Unblock (do this first, it is hours)

Highest leverage work in the whole plan. Nothing else is worth building until the
ledger write path is correct.

| # | Task | File | Why |
|---|---|---|---|
| 0.1 | Pass the real domain instead of `""` | `app/api/recommendations/route.ts:52` | Unblocks the entire outcome ledger |
| 0.2 | Send `scanIdAfter` on `markDone` | `components/app/RecommendationsPanel.tsx` | Makes the branch reachable from UI |
| 0.3 | Add `.eq("user_id", user.id)` to both PATCH routes | `recommendations/`, `experiments/` | Closes cross-tenant write |
| 0.4 | Enable RLS + owner policies on both tables | new migration `011` | Backstop for 0.3 |
| 0.5 | Require auth on leaderboard; scope to the caller's category | `app/api/leaderboard/route.ts` | Closes cross-tenant read |
| 0.6 | Enforce `fixesPerMonth` before allowing `done` | `lib/recommendations.ts` | `FixMeter` displays a quota nothing enforces |
| 0.7 | Add FKs `scan_id_before/after → scans(id)` | migration `011` | Currently bare uuids |

**Done when:** marking a fix complete writes `score_before`, `score_after`,
`scan_id_before`, `scan_id_after`, `completed_at` — verified by a row in the DB.

---

## Part 4 — Feature #5 · One complete fix, with the artefact

**This is the only real build in the Fix loop, and it is the sellable unit.**

Five independent data points at five price levels say the fix is the product and
measurement is the receipt: Waikay meters Action Plans (30/mo at $69.95), Writesonic
charges $249 for measure-plus-write, Bluefish raised $43M on "control not observation",
Scrunch was acquired by Sitecore on the fix thesis, and Trakkr built a company against
the measurement category. The analyst line: *"Most teams over-buy monitoring and
under-buy execution."*

### The gap nobody fills

| Tool | What it hands you | Verdict |
|---|---|---|
| Otterly | `copy{title, headline, reasoning, suggestions[]}` — prose + next steps | Best-structured, but **no deliverable** |
| Peec | Source clusters + a prescribed play per class | *"minimal guidance on how to improve"* — weakest fix layer in the category |
| Writesonic | Writes the content | Becomes a content mill; output needs 30–40% editing |
| Trakkr | Auto-applies fixes to live sites | Liability + cloaking risk — **rejected** |

**Nobody hands over a ready-to-use artefact.** That is the wedge.

**Guardrail:** generate the fix *artefact*; do not become the content mill.

### The rule engine is post-processing, not new API calls

Otterly's 17 recommendation types all reduce to one shape:

> **(a cited URL) × (competitor present in it) × (you absent from it) → classify the
> domain → pick the play.**

No new API calls. Pure post-processing of data we already collect. A static
domain→category map plus a few heuristics unlocks 9 of the 17 rules.

We already store everything this needs: `sourceList[].brandPresent`, `gaps[].citationCount`,
`competitors[]`, and `diagnostics{botCrawlResults, jsRenderGap, schema checks}`.

**Domain category enum** (drives which artefact fires):
`Social Media · Community/Forum · Brand · Encyclopedia · News/Media · Blogs/Personal ·
Government/NGO · Education · Video · Competitor · Others · Unclassified`

### The artefact ladder — build deterministic first

Five of the seven recurring root causes need **no LLM at all**. Those are free, instant,
and unarguably correct. Build them first.

| Rank | Artefact | Fires when | LLM? |
|---|---|---|---|
| 1 | **JSON-LD schema block**, copy-paste ready | schema check = warn/fail | **No** |
| 2 | **robots.txt patch** naming the blocked bots | `botCrawlResults` has a block | **No** |
| 3 | **llms.txt file**, generated | llms.txt missing | **No** — ship with the null-result caveat |
| 4 | **Outreach pitch draft** + the exact URL, its citation count, the competitor named in it, and the contact path | gap domain, competitor present, you absent | copy only |
| 5 | **Community post draft** | Community/Forum gap | copy only |

Evidence payload on every artefact (Otterly's shape, worth copying):
`url · title · domain · domainCategory · citations count · mentionedCompetitors[] · prompts[]`

### The honesty triad on every fix card

```
what we think        (hypothesis)
what proves it       (evidence, with a clickable chip to the source)
what we couldn't check (collapses to "not enough data yet")
```

*Saying what you couldn't check is a feature, and it costs nothing.*

### Gating

Free = **one complete fix**, not a locked teaser. LLMrefs' free tier is one real keyword
and it produced 10,000 users. `lib/plans.ts` already has `fixesPerMonth` free=1 / pro=20
/ team=60 — enforce it (task 0.6), don't redesign it.

### UI surface

New route **`/app/fix`** — unlocks the nav's existing locked "Fix playbooks" slot.
One fix at a time, artefact inline, copy button, "Mark done" which freezes the window.

---

## Part 5 — Feature #6 · Fix lifecycle (already built — verify and enforce)

`RecommendationStatus = suggested | todo | done | archived` exists, matches a DB CHECK
constraint, and is wired to the dashboard. **Do not rebuild it.**

Remaining work is task 0.6 only: nothing currently stops a free user marking 50 fixes done.

**On "did the user actually do it?" — we don't verify, and that's correct.**
No competitor verifies completion either. Otterly lets the user self-mark. Trakkr knows
because *they* did it — the path we rejected on liability. Adopt Trakkr's measurement
discipline instead: **the user marking `done` is what starts and freezes the measurement
window, not what proves the work.**

**Known dependency risk (accepted, not solved):** off-page fixes take days or weeks and
the user may never do them. No fix → no ledger → no moat. This is why Proof-of-Measurement
(#2, #3 — already shipped) carries acquisition on day 1 and the ledger carries retention
later. The architecture already absorbs this.

---

## Part 6 — Feature #7 · Outcome record

Backend is one line from working (Phase 0). This part is the **display**.

### Panel: "What changed after you acted"

Renders per completed fix, using the exact record layout in Part 2. Four blocks:

1. **The fix** — action, artefact used, date marked done
2. **Before / After** — score, mention rate as `n of N runs`, position band, both dates
3. **The noise band** — the run-to-run spread measured on that question, and a plain
   sentence saying whether the change exceeds it
4. **Also changed in the window** — competitors entered/left, sources gained/lost, and
   an explicit "questions: frozen — identical set both scans"

Block 3 is the differentiator. Block 4 is the honesty.

### Reading rule (keep it simple, don't over-engineer the stats)

- Position bands overlap, or mention rate moved by one run on n=5 → **"within the
  variation we measured"**
- Bands don't overlap and mention-rate change exceeds the observed spread → **"outside
  the variation we measured on this question"**
- Never a p-value, never a causal verb.

### UI surface

New route **`/app/record`** — unlocks the nav's existing locked "Tracking" slot.
Also: a compact version of the same record on the report page, since `DeltaTabs` and
`Leaderboard` currently live in `components/report/` but are only mounted on the
dashboard — the report itself shows no delta at all.

---

## Part 7 — Feature #8 · Weekly re-scan + diff email

Precondition already met: the prompt set is frozen per domain (#1). Without that, two
scans aren't comparable — four scans of `athenahq.ai` one hour apart scored 48/61/53/48,
13 points of swing with nothing about the brand having changed.

`computeDelta` already produces `new / increased / stable / decreased / lost` and is the
most complete piece in the codebase. **The states are done. The delivery isn't.**

| Task | Detail |
|---|---|
| Install Resend | No email dep exists in `package.json` today |
| `vercel.json` cron | No scheduler config exists; the cron route is never invoked |
| Document `CRON_SECRET` | Not in `.env.example`; route fails closed without it |
| Make `lib/rescan.ts` execute | Today it only lists candidates — it never triggers a scan or sends mail |
| Fix N+1 profile lookup | One query per candidate in the candidate lister |
| Wire `buildDiffEmailHtml` | Exists, zero importers |

**`Lost` is the churn-killer — it is the only tab that generates an email a user opens.**
Lead the email with it.

Economics: weekly cadence is ~⅓ the cost of daily (Peec's own credit model prices it that
way), and weekly is the cadence LLMrefs, Knowatoa and Ahrefs Brand Radar all ship.

Six tabs, matching Otterly: `Top | New | Increased | Stable | Decreased | Lost`.

---

## Part 8 — Decision: kill or defer the experiments subsystem

We now have **two** before/after systems: `recommendations` (score_before/after) and
`experiments` (score_before/after + hypothesis/variable/change_description).

| | Fix ledger | Experiments |
|---|---|---|
| Populated | automatically, when a user marks a fix done | user must design a test first |
| Friction | zero | high |
| UI today | mounted on the dashboard | **none — zero callers** |

**Recommendation: use the fix ledger for Feature #7 and leave experiments dormant.**
It adds surface area and an unauthenticated write path without proving the core loop.
Either delete it, or leave it headless and unrouted — but do not half-wire it.

*(Note: `lib/experiments.ts` is Phase-3 outcome infrastructure, not Feature #4's article.
Different things — don't conflate them.)*

---

## Part 9 — Feature #4 · First research article

Runs **in parallel**, not last. It depends on scan data we already collect, not on the
fix loop — so it is not blocked by anything in Parts 3–7.

**Article:** *"We asked AI the same question N times. Here's how much the answer moved."*

**Method:** run the existing repeat path across ~100 domains at high repeat count,
aggregate `repeat_stats`, publish the distribution. This is a batch job we run ourselves
— it does not depend on user behaviour.

**Why we can publish it and nobody under $500/mo can:** they don't store variance
(Part 2 table). They cannot run this study on their own data.

**Route:** new public `/research` — matches Otterly's "GEO Experiments" pattern, which
the research names *the cheapest credible distribution in this market*. No blog
infrastructure exists today; this is a new route.

**Structure, copied from the platform research's own honesty format:**
a claim-to-source ledger (every claim with a dated URL) and an explicit
**Material limitations** section.

**Distribution discipline** (the last attempt got 24 impressions on X and 34 views on
Reddit — posted to `u/ReachRadar` instead of a real subreddit, on a 1-karma account):
- Three different platform angles. **Do not paste the same post everywhere.**
- Reddit: text only, no logo/link/product mention, post in `r/marketing`, build ~20 karma first
- X: one statistic, one implication, one real question; source in the first reply; 8–10 PM PKT
- LinkedIn: text-first, source in first comment, no engagement bait
- Measure qualified replies, profile visits and saves — not likes

**Article 2, later:** *"We recorded N fixes. Here's what happened after."* Needs the
ledger to fill first. That is the compounding asset — features get cloned in weeks; a
year of recorded before/after outcomes cannot be.

---

## Part 10 — Navigation & UI integration

The nav already anticipates this. `components/app/AppChrome.tsx` has **Tracking** and
**Fix playbooks** sitting in a locked "coming soon" group. Features 5–8 unlock exactly
those two slots.

Rename to benefit-phrased labels (Trakkr's pattern — `/accuracy` reads
*"Is AI telling the truth about you?"*):

```
OVERVIEW      Dashboard
INTELLIGENCE  Your visibility · What AI says · Where AI cites
ACT           Your next fix          ← was "Fix playbooks" (locked)
RECORD        What changed after     ← was "Tracking" (locked)
```

This lands us on Otterly's proven shape plus one surface nobody has:

| Our loop | Otterly's equivalent |
|---|---|
| Scan | Overview + Prompts + Citations + Audit |
| Fix | Recommendations |
| **Record** | **nothing** |
| Growth | GEO Experiments blog (outside the app) |

Keep the soft paywall — tiles render `—` with an inline Upgrade link carrying the reason
(`/app/upgrade?feature=playbooks`). Already built in `lib/plans.ts`. Otterly's hard
paywall kills the habit; Trakkr's soft one keeps the tool in the daily loop and puts the
wall at the moment of desire.

**Do not add a "write your prompts" screen.** Deleting that step is our single strongest
existing asset and it was never deliberate. Protect it.

---

## Part 11 — Sequence

**Phase 0 — Unblock** (hours) · 2 bugs + 5 security/enforcement tasks
→ *Done when a completed fix writes a before/after row.*

Then two independent tracks:

**Track A — the ledger** (sequential, each feeds the next)
1. #5 Fix artefact — deterministic artefacts (schema, robots.txt, llms.txt) first
2. #7 Outcome record display — reads the now-populated ledger
3. #8 Weekly rescan + email — fills "after" automatically

**Track B — channel** (independent, starts immediately)
4. #4 Research article — `/research` route + aggregate over existing `repeat_stats`

Track B is parallel because the stress test's correction #1 was that channel is the
market's #1 factor and was scheduled 8th. It only needs #2's data, which already exists.

### Claim gating — do not say it before it ships

| After | Earned claim |
|---|---|
| #2, #3 (shipped) | *"Every other tool under $500/mo asks the question once. We ask it five times and show you the range."* |
| #7 | *"We're the only tool that records what happened after you acted."* |
| #4 + volume | *"We publish the experiments. Nobody under $500/mo has the data to run them."* |

### What we are deliberately not building

- Auto-applying fixes to live sites — liability, and Trakkr owns it
- Crawler-specific page serving (`/ai-pages`) — cloaking risk
- A writing tool — generate the artefact, don't become the content mill
- A prompt-authoring screen — deleting that step is the asset
- Paid ads — rented distribution, and it is Trakkr's channel
