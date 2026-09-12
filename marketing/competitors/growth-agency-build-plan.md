# Growth & Agency Build Plan — Features #8 · #9 · #10

Follows `fix-prove-build-plan.md`. Scan phase (#1 #2 #3) and Fix/Prove phase (#4 #5 #6 #7)
are built. This plan covers Growth (free tools + research), Metering, and Agency mode.

**The rule carried forward: nothing is done until it renders.** Every task below names its
UI surface. A task with no UI surface is not on this plan.

**The second rule, new to this phase: nothing ships unmetered.** Every surface added here
either consumes an entitlement or deliberately does not. "We forgot to gate it" is how a
free tier becomes the product.

---

## Part 0 — Audit: what is actually true right now

Features #8–#10 are **not** three greenfield features sitting on a healthy base. The base
has four defects that make #9 and #10 impossible to build correctly, and one of them means
a shipped feature has been silently broken since it landed.

| Feature | Claimed | Real status | What's actually missing |
|---|---|---|---|
| #8 Research article | done | **done** — `/research` renders | Nothing. Ships as-is. |
| #8 Free tools | — | **0% routed, ~80% built** | Generators exist but are private. Needs public routes + abuse guard. |
| #9 Meter fixes not scans | "just a meter" | **~30%, built on sand** | Plan source-of-truth does not exist. See Bug 1. |
| #10 Agency mode | — | **0%** | No client/subject model anywhere in the schema. |
| #7 Weekly rescan **UI** | shipped | **backend only, 0% UI** | The bug you reported. See Bug 3. |

### Bug 1 — `profiles.plan` does not exist. Every user is metered as free.

`lib/recommendations.ts:217–223` reads the user's plan:

```ts
const { data: profile } = await supabase
  .from("profiles").select("plan").eq("id", userId).single();
const planId: PlanId = (profile?.plan as PlanId) || "free";
```

No migration ever creates a `plan` column on `profiles`
(`003_auth_foundation.sql:3–9` defines `id, email, full_name, created_at, updated_at`;
nothing since adds to it). The select returns no such field, `profile?.plan` is
`undefined`, and **every user — including a paying one — falls back to `"free"`.**

Consequence: `fixLimit()` always returns `1`. The quota meter in
`components/app/FixPlaybook.tsx` renders `x / 1` for a Team customer paying $79.
Feature #9 is not "add a meter" — the thing the meter is supposed to read has never
existed.

### Bug 2 — the plan is hardcoded a second time, in the scan engine.

`lib/scan-engine.ts` (repeat-variant block):

```ts
const userPlan: PlanId = "free";
const REPEAT_COUNT = repeatRunCount(userPlan);
```

`repeatRunCount` returns 3 for free, 5 for paid. Because the literal is hardcoded,
**every scan runs 3 repeats regardless of plan.** Paid users are not getting the 5×
variance they are sold, and — worse for us — the `/research` article's own dataset is
capped at n=3 when it should be n=5 for most rows. Feature #2 is the differentiator
nobody under $500/mo can match; it is currently running at free-tier fidelity for
everyone.

### Bug 3 — weekly rescan has no UI at all. *(the issue you reported)*

`components/app/AppChrome.tsx` `NAV` has four groups: `overview`, `intelligence`,
`act`, `record`. There is no schedule, tracking, or monitoring entry.

The backend is complete and correct — `lib/rescan.ts`, `app/api/cron/rescan/route.ts`,
`vercel.json` (Mondays 06:00 UTC), `sendDiffEmail` in `lib/email.ts`. But a user cannot
see the next run date, cannot see rescan history, cannot turn it on or off, and has no
way to learn the feature exists. By this repo's own rule it is **not shipped**.

### Bug 4 — the rescan cron has no opt-in gate, no plan gate, and no batch cap.

`getRescanCandidates()` selects every scan where `user_id` is not null, `prompt_set` is
not null, and `created_at` is older than 7 days. There is no consent flag and no plan
check — yet `tracking` is declared a **Pro** feature in `lib/plans.ts:59–64`. As written
the cron will rescan and email free users and abandoned domains, indefinitely.

It is also unbounded: `maxDuration = 300` with a serial `for` loop over all candidates,
at ~30–60s per scan. It completes roughly 5–8 domains, then the function is killed and
the remainder are silently skipped with no cursor, queue, or retry. At 50 tracked
domains this feature quietly fails for 85% of them.

### Bug 5 — no SSRF guard on server-side domain fetches.

`deriveBrandInfo()` and `runDiagnostics()` fetch a user-supplied domain from our server
with no validation against private address space — no block on `localhost`, `127.0.0.0/8`,
`10/8`, `192.168/16`, `169.254.169.254` (cloud metadata). This surface exists today via
the unauthenticated scan route. **Free tools widen it to a zero-friction public endpoint**,
which turns a latent issue into an advertised one. Must be fixed *before* Part 4 ships.

---

## Part 1 — The thesis: #8, #9, #10 are one object, not three features

Features #5–#8 were one object (the Fix Ledger) seen from four angles. This batch is the
same story and the same discipline.

All three answer one question: **who is asking, and what may they do?**

Today the app conflates two different ideas into one column. `scans.user_id` means both
*who ran this* (identity) and *whose brand this is* (subject). For a solo user those are
the same row, so nothing has broken yet. **Agency mode is precisely the case where they
diverge**: one identity, twenty subjects.

Split them and all three features become one dial:

| | Identity | Subjects | Entitlement |
|---|---|---|---|
| **Free tool visitor** | none | none (ephemeral) | unlimited — that is the point |
| **Free user** | 1 | 1 | 3 scans / 1 fix |
| **Pro user** | 1 | 3 | ∞ scans / 20 fixes |
| **Agency** | 1 (+seats) | 20 | ∞ scans / 60 fixes |

So we do not build three features. We build **two primitives** —

1. **Subject** (`clients` table) — a brand someone tracks. First-class, ownable, countable.
2. **Entitlement** (`lib/entitlements.ts`) — one resolved answer to "what may this identity do."

— and then #9 is *a view of the entitlement*, #10 is *a view over many subjects*, and #8 is
*the surface that needs neither*. Same move that made the Fix Ledger coherent.

### Why this ordering is not optional

Metering (#9) counts things. If you meter before subjects exist, you count `(user, domain)`
string pairs, and every agency customer later silently breaks your counters. Building #9
first and #10 second means writing the quota logic **twice**. Subjects first.

---

## Part 2 — Unblock (must land before #9 or #10)

Ordered. Each is small. None is optional.

**2.1 — `profiles.plan` column.** `013_plan_and_clients.sql`:
`alter table profiles add column plan text not null default 'free' check (plan in ('free','pro','team'))`.
Backfill existing rows to `'free'`. *UI surface: none (enables every meter below).*

**2.2 — `clients` table + `scans.client_id`.** Same migration:

```sql
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  domain text not null,
  display_name text,
  brand_name text,
  status text not null default 'active' check (status in ('active','paused','archived')),
  tracking_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, domain)
);
alter table public.scans add column client_id uuid references public.clients(id) on delete set null;
```

Backfill: one `clients` row per distinct `(user_id, domain)` in `scans`, then set
`client_id`. Non-breaking — `scans.user_id` stays as owner. RLS owner policies, matching
`011_rls_and_fks.sql`. *UI surface: none yet (Part 6 renders it).*

**2.3 — `lib/entitlements.ts`.** One function, one object, resolved once per request:

```ts
export interface Entitlements {
  planId: PlanId;
  scans:   { used: number; limit: number | null; remaining: number | null }; // null = unlimited
  fixes:   { used: number; limit: number; remaining: number };
  clients: { used: number; limit: number };
  features: Record<FeatureKey, boolean>;
  periodStart: string; periodEnd: string;
}
export async function getEntitlements(userId: string): Promise<Entitlements>;
export async function assertCan(userId: string, action: "scan" | "fix" | "add_client"):
  Promise<{ ok: true } | { ok: false; reason: string; upgradeUrl: string }>;
```

`getFixUsage()` is deleted and its two call sites move to `getEntitlements`. Every future
gate reads this one object — no second source of truth, no third hardcoded `"free"`.
*UI surface: none directly; feeds 3.1, 6.3.*

**2.4 — Kill the hardcoded plan in the scan engine.** `executeScan` takes `planId` and
passes it to `repeatRunCount`. Fixes Bug 2 and restores 5× variance for paid users.
*UI surface: the confidence figure on the report — it will move.*

**2.5 — SSRF guard.** `lib/net-guard.ts`: resolve host → reject private/loopback/
link-local/metadata ranges, cap redirects, cap response size, short timeout. Applied in
`deriveBrandInfo`, `runDiagnostics`, and every Part 4 tool. *UI surface: a clean error
state, not a stack trace.*

---

## Part 3 — Feature #9: meter fixes, not scans

The strategic point, unchanged: **scans are cheap and prove nothing; fixes are the sellable
unit.** Free gets enough scans to feel the problem (3) and exactly one fix — enough to
experience the loop once and want it again.

**3.1 — Enforce both quotas at the write path.**
- Scan: `assertCan(userId, "scan")` in `app/api/scan/route.ts` before `executeScan`.
  Over limit → `402` + `{ reason, upgradeUrl }`. Anonymous scans stay unmetered (that is
  the funnel) but are capped by IP rate limit.
- Fix: the existing check in `app/api/recommendations/route.ts` swaps `getFixUsage` for
  `assertCan(userId, "fix")`.

**3.2 — `components/app/UsageMeter.tsx`** — one component, three rows (scans, fixes,
clients), each `used / limit` with a hairline progress rail. Unlimited renders as `∞`,
never as a full bar. Replaces the bespoke meter inside `FixPlaybook.tsx`.
*Surfaces: dashboard header, `/app/fix`, `/app/account`.*

**3.3 — Soft paywall, per the Trakkr model already documented in `lib/plans.ts:1–5`.**
At limit the button does not vanish — it stays visible, disabled, with an inline
`Upgrade` carrying the feature key: `/app/upgrade?feature=playbooks`. The user always
sees what they are missing. Never a hard lock, never a logout.

**3.4 — Period boundary.** `getFixUsage` currently counts from calendar month start.
Keep calendar month, but return `periodStart`/`periodEnd` in the entitlement and render
"resets 1 Oct" under the meter. A quota with no visible reset date reads as a wall.

---

## Part 4 — Feature #8a: free tools (the traffic engine)

**The 10x observation: these are already built.** `lib/artefacts.ts` contains
`generateJsonLd` (:45), `generateRobotsPatch` (:75), `generateLlmsTxt` (:98) — all
deterministic, all zero-LLM, all currently **private functions**. `lib/diagnostics.ts`
already crawl-tests six real AI bots (GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot,
PerplexityBot, Googlebot) at `:74–80`.

Four tools ship by exporting code we have already paid for and giving it a public route.

| Route | Engine (exists) | Hook |
|---|---|---|
| `/tools/ai-crawler-check` | `checkCrawlerAccess` per bot | "Is your site invisible to ChatGPT?" |
| `/tools/llms-txt` | `generateLlmsTxt` | Generates the file, copy-paste |
| `/tools/schema-generator` | `generateJsonLd` | Valid JSON-LD for your brand |
| `/tools/robots-txt` | `generateRobotsPatch` | The AI-crawler allow block |

**4.1 — Export the generators**, unchanged, from `lib/artefacts.ts`.

**4.2 — `/tools` index + four tool routes.** Public, no auth, one input (domain), instant
result. Server-rendered result, `revalidate = 0`.

**4.3 — Abuse guard.** Part 2.5 net-guard + per-IP rate limit. Non-negotiable: these are
unauthenticated endpoints that make our server fetch a URL a stranger chose.

**4.4 — The conversion seam — this is the whole design.** The crawler check is the lead
tool because it returns an *alarming, true, specific* result: **"GPTBot: BLOCKED."** It
then hands over the exact fix (the robots patch) for free. We give away the artefact.

What we sell is the thing the artefact cannot tell you: **did it work?** That is the
Outcome Ledger (#6/#7) — the moat. So the CTA is never "unlock the fix." It is:

> You have the fix. Run a scan to record where you stand today, so next week you can see
> whether it moved.

Free tools therefore feed the moat rather than cannibalising it, and every tool page ends
in a scan — which is metered by Part 3.

**4.5 — Each tool page carries a one-line honesty note**, same register as the rest of the
product: what the check does and does not prove. `robots.txt` allowing GPTBot is not proof
of being cited; it is proof of not being *excluded*.

---

## Part 5 — Feature #8b: research article — **done**

`/research` renders: method, aggregate stats, distribution charts, a claim-to-source
ledger, and an explicit Material limitations section. Linked from the footer.

Two follow-ups only:

**5.1 — It needs data.** The aggregate is live but thin until scan volume exists, and
Bug 2 caps every row at n=3. Fix 2.4, then run the batch study across ~100 domains at
n=5, as the original plan specified.

**5.2 — Distribution discipline is unchanged** and is written down in
`fix-prove-build-plan.md` Part 9 (three separate platform angles, real subreddit, source
in first reply, measure qualified replies — not likes). Do not re-plan it here.

---

## Part 6 — Feature #10: Agency mode

**The reframe that makes this a moat instead of a bigger dashboard.**

An agency's actual job-to-be-done is not monitoring twenty scores. It is **producing
evidence of work done, for a client who must decide whether to renew.** Nobody renews on
a score. They renew on *"here is what we changed, and here is what happened after."*

That is exactly the Outcome Ledger — which we already have and competitors do not.
So agency mode is built as **a rollup over the fix ledger**, not over scans. Every other
tool in this market can add a client switcher in a week. None of them can populate this
view, because none of them store before/after against a frozen prompt set.

**6.1 — Client switcher** in `AppChrome` — a compact combobox above the nav (not a
top-bar dropdown; the sidebar is the app's spine). Persists selection; every existing
`/app/*` page filters by the active client with zero page rewrites, because Part 2.2 put
`client_id` on `scans`.

**6.2 — `/app/clients` — the portfolio.** A dense sortable **table**, not a card grid.
Twenty cards is generic SaaS; a table with tabular figures, sparklines and status chips
reads as an instrument. Columns: client · score · Δ7d · rank · open fixes · last scan ·
next rescan · status. Default sort: **needs attention** (lost sources, then stale scan,
then open fixes) — the table answers "where do I spend today," not "who is winning."

**6.3 — Client limit is an entitlement**, read from `plans.ts` `brands` (free 1 / pro 3 /
team 10). Adding past the limit hits the same soft paywall as Part 3.3. *Note: the "1
agency = 20 clients" target exceeds Team's current `brands: 10` — either raise Team or
add an Agency tier. Pricing decision, flagged not assumed.*

**6.4 — `/app/clients/[id]/record` — the renewal view.** Every completed fix for one
client, with its before/after and noise band, in one exportable page. This is the artefact
an agency forwards to their client. It is the single highest-leverage screen in the plan.

**6.5 — White-label.** `whitelabel` already exists as a `FeatureKey` (`plans.ts:84–88`)
with no implementation. Team-only: agency logo + custom footer on the shared report route.
Scope it to logo/name/colour — not custom domains, which is a support burden we cannot
carry yet.

**6.6 — Honesty rule survives the rollup.** Aggregating twenty clients must not launder
"we recorded a change" into "we caused it." The portfolio shows deltas against the
measured noise band, with the same reading rule as `OutcomeRecord.tsx`. **A number that
moved inside the noise band is not a win, even on an agency's renewal deck.**

---

## Part 7 — The reported bug: weekly rescan needs a UI

Bug 3 + Bug 4. Small, visible, and it makes an already-built feature real.

**7.1 — Fifth nav group.** `AppChrome` `NAV` gains:
`{ group: "monitor", items: [{ href: "/app/schedule", label: "What we watch" }] }` —
placed after `record`, matching the existing plain-language labelling
("Your next fix", "What changed after").

**7.2 — `/app/schedule`.** Per client: tracking on/off, next run date, last run, last
diff summary, and the recipient email. Free tier sees the surface with an inline Upgrade
(`tracking` is Pro) rather than a hidden feature.

**7.3 — `clients.tracking_enabled` becomes the cron's opt-in gate**, joined with a plan
check. Fixes Bug 4's consent and entitlement holes.

**7.4 — Batch the cron.** Cap candidates per invocation (~5), order by oldest-scanned,
record `last_rescan_at` on the client, and let successive weekly runs drain the queue —
or move to a queue if volume demands. Fixes the silent 85% failure.

**7.5 — Rescan history.** Store each run's outcome so `/app/schedule` can show a real log
instead of a promise. A "weekly tracking" feature with no visible history is indistinguishable
from one that is broken — which is exactly how this bug reached you.

---

## Part 8 — UI/design rules for everything above

Binding, from the established design direction: **dark-first instrument aesthetic, one
accent, no slop.** New surfaces must be indistinguishable from existing ones.

- **Tokens only.** `label-mono` eyebrows, `text-title-*`/`text-body-*`, `text-ink` /
  `-secondary` / `-muted` / `-faint`, `border-hairline`, `rounded-card`, `bg-surface-alt`,
  `accent-soft`. No new colour values. No second accent.
- **Accent is for one thing per screen.** If everything is accented, nothing is.
- **`tabular-nums` on every figure** that sits in a column or updates in place. Scores
  that jitter on re-render read as unreliable.
- **Data density over card grids.** Tables for portfolios, cards for single objects. Card
  grids for 20 rows is the generic-SaaS tell.
- **No gradients, no emoji, no numbered `01/02/03` markers** unless the content is a real
  sequence. Structure must encode something true.
- **Empty states carry the method**, not an illustration — the same voice as
  `OutcomeRecord.tsx`'s "We record what changed. We don't claim what caused it."
- **Every metered surface shows the meter.** A gate the user cannot see coming is a bug.

---

## Part 9 — Sequencing

Part 2 is a hard prerequisite for Parts 3 and 6. Parts 4 and 7 are independent and can run
in parallel — 7 first, because it repairs shipped work.

```
Part 2 (unblock) ─┬─> Part 3 (#9 metering) ─┐
                  └─> Part 6 (#10 agency) ──┴─> ship
Part 7 (rescan UI) ──> ship        [independent, do first — fixes reported bug]
Part 4 (free tools) ─> ship        [independent, needs only 2.5 net-guard]
Part 5 (research) ───> done        [needs 2.4 before the n=5 batch study]
```

Suggested order of work:

1. **Part 2** — five small unblocks. Nothing renders; everything depends on it.
2. **Part 7** — the reported bug. Visible, small, repairs a shipped feature.
3. **Part 3** — metering, now that a plan actually exists.
4. **Part 4** — free tools (traffic), gated on 2.5 only.
5. **Part 6** — agency mode, the largest and last.
6. **Part 5.1** — n=5 batch study once 2.4 lands.

---

## Part 10 — What we are deliberately not building

- **Custom domains for white-label** — support burden, no revenue proof yet. Logo/name only.
- **Seats / team invites** — `seats` exists in `plans.ts` but one identity managing many
  subjects covers the agency case. Multi-seat is a real auth project; do not smuggle it in.
- **A billing integration** — `profiles.plan` is set manually until there is something to bill for.
- **`lib/experiments.ts`** — stays dormant, as decided in the previous plan. Full backend,
  zero UI, and nothing here needs it.
- **Article 2 ("We recorded N fixes…")** — needs the ledger to fill first. It is the
  compounding asset; it cannot be rushed.

---

## Open decisions (need your call before Part 6)

1. **Agency tier.** "1 agency = 20 clients" exceeds Team's `brands: 10`. Raise Team to 20,
   or add a fourth Agency tier above it? Pricing call.
2. **Free scan count.** `plans.ts` already says `scansPerMonth: 3` — matches your "3 scans
   + 1 fix." Confirming this is the number to enforce, not revisit.
3. **Anonymous scans.** Currently unauthenticated scans are allowed and saved with
   `user_id: null`. Keep as funnel top (rate-limited), or require sign-up to scan? Affects
   how hard Part 3.1's gate bites.
