# GEO Audit Tools — Build Plan

**Goal:** a sidebar section that answers three questions for any site, automatically and continuously —
*Can AI reach you? Can AI read you? What does AI ask before it answers?* — and turns every failed check
into a fix in the existing Fix Ledger.

Modelled on Otterly.AI's GEO Audit (Crawlability Checker · Content Checker · Query fan-out), then built
to beat it on the four things Otterly does not do: **site-wide** instead of one URL at a time,
**automatic** instead of paste-a-URL, **generated fixes** instead of prose suggestions, and
**proof** that the fix worked (bot came back, citation appeared).

**The one rule carried forward:** nothing is done until it renders. Every task names its UI surface.

---

## Part 0 — What already exists (read before building anything)

The crawlability checker is ~70% built and already public. This is not greenfield.

| Piece | File | Status |
|---|---|---|
| Bot access check (6 UAs, robots regex, HEAD fetch) | `lib/diagnostics.ts` → `crawler_access`; `lib/tools.ts` → `runCrawlerCheck` | **Works**, homepage only |
| Schema / llms.txt / JS-render / stale-page checks | `lib/diagnostics.ts` | **Works**, homepage only, regex-based |
| Artefact generators (robots patch, JSON-LD, llms.txt) | `lib/artefacts.ts` | **Works** |
| Fix lifecycle + before/after ledger | `recommendations` table, `PATCH /api/recommendations`, `FixPlaybook.tsx` | **Works** |
| SSRF guard + capped fetch | `lib/net-guard.ts` → `assertPublicHost`, `safeFetch` | **Works** (note: diagnostics/tools use raw `fetch`, not `safeFetch`) |
| IP rate limit | `lib/rate-limit.ts` | Works, in-memory only |
| Public free tools UI | `app/tools/*`, `components/tools/ToolRunner.tsx`, `ToolPage.tsx` | Works |
| Report display of crawl results | `components/report/CrawlerPanel.tsx` | Works |
| Fan-out queries | `scans.fan_out_queries` — just the scan's own questions | **Placeholder**, no generator, no UI |

**Missing, must be built:**
- No HTML parser, no robots parser, no headless browser in `package.json` (all parsing is regex on `fetch` text).
- No sitemap handling. No multi-page crawl. Everything checks the homepage only.
- No `audit_*` tables. No per-URL cache. No diff between audit runs.
- Only 6 user agents; the ones that actually drive citations (**OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot**) are mixed with training bots with no distinction.
- No meta-robots / `X-Robots-Tag` / `nosnippet` check — the single check that decides Google AI Overviews eligibility.

---

## Part 1 — The architectural insight

**An audit is not a report. It is the front door of the Fix Ledger.**

```
site added  ──►  crawl top-N pages  ──►  run checks  ──►  every FAIL = a recommendation row
                                                              │  (artefact attached)
                                                              ▼
                                                     user marks done
                                                              │
                                                              ▼
                                                     next audit run re-checks that exact check
                                                     → "verified fixed" or "still failing"
                                                     → next scan shows whether the citation appeared
```

Otterly's audit ends at a score. Ours ends in the `recommendations` table, which already has
`status`, `artefact`, `score_before/after`. **Zero schema changes to the fix side.** The audit
just becomes a second producer of recommendations (the first is the scan).

Second insight from the engine docs: **not all bots matter equally**. Group them, and lead with
the ones that create citations.

| Class | Bots | Why it matters |
|---|---|---|
| **Search index** (citations come from here) | OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot (→ AI Overviews / AI Mode), Bingbot (→ Copilot + ChatGPT web results) | Blocked here = invisible in AI answers |
| **User fetch** (live answer) | ChatGPT-User, Claude-User, Perplexity-User | Blocked here = AI can't quote your page live |
| **Training** | GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider, meta-externalagent, Amazonbot, Applebot-Extended | Optional. Blocking is a legitimate choice; we show it, we don't nag |

Facts we build on (from operator docs):
- **Google-Extended does NOT affect AI Overviews or AI Mode.** Only Googlebot + `noindex`/`nosnippet`/`max-snippet` do. Every competitor except Semrush gets this wrong.
- **No AI bot except Googlebot and Applebot executes JavaScript** (Vercel, 500M-fetch study). An SPA is invisible to ChatGPT, Claude, Perplexity.
- ChatGPT search abandons slow pages (499 timeouts). TTFB is an access check, not a nice-to-have.

---

## Part 2 — Sidebar

Add one group to `NAV` in `components/app/AppChrome.tsx`, placed between **intelligence** and **act**
(you look, then you check access, then you fix):

```ts
{ group: "reach", items: [
    { href: "/app/audit",          label: "Can AI reach you" },   // crawlability, site-wide
    { href: "/app/audit/pages",    label: "Can AI read you"  },   // content / readiness per page
    { href: "/app/audit/fan-out",  label: "What AI asks"     },   // query fan-out
]},
```

Fourth item, **phase 3 only**, added when the log feed exists:
`{ href: "/app/audit/visits", label: "Who came to crawl" }` (agent analytics).

Naming follows the existing convention: plain questions, no jargon ("Crawlability Checker" → "Can AI reach you").

The public free tools at `/tools/*` stay as the marketing funnel and are rewired to call the same
new engine (Part 4) so the free tool and the app never disagree.

---

## Part 3 — The check catalogue

Four groups. Severity: **C** critical (AI cannot see the page) · **H** high · **M** medium · **L** low.
Every C/H check has a generated artefact; that is what makes it a fix, not advice.

### 3.1 Access — "Can AI reach you" (site-level + every crawled page; cheap; run daily)

| ID | Check | Method | Sev | Artefact |
|---|---|---|---|---|
| A1 | robots.txt exists, parses, per-UA verdict for 20 bots incl. `*` fallback, `Allow` precedence, wildcards | real robots parser | C | robots.txt block (search + user bots allowed; training bots = user toggle) |
| A2 | Live GET per bot UA: status, redirect chain, final URL, WAF vendor (`cf-mitigated`, `cf-ray`+403, Akamai, JS challenge), 402/429 | HTTP × ~12 UAs | C | Cloudflare / Vercel / nginx allow-rule using operator IP lists (openai.com/searchbot.json, claude.com/crawling/bots.json, perplexity.com/perplexitybot.json) |
| A3 | Bot-vs-browser diff: same status + body length for OAI-SearchBot vs Chrome UA (silent soft-block / cloaking) | HTTP | H | WAF rule |
| A4 | `<meta name=robots>` and `X-Robots-Tag`: `noindex`, `nosnippet`, `max-snippet:0`, `data-nosnippet` — **kills AI Overviews/AI Mode** | HTML + headers | C | Corrected tag |
| A5 | Canonical present, self-referencing, resolves 200, same domain | HTML + HTTP | M | Tag |
| A6 | Sitemap discoverable (robots `Sitemap:` or `/sitemap.xml`), page listed, `lastmod` valid and truthful | XML | M | Sitemap entry; IndexNow ping |
| A7 | Cookie / consent / geo / paywall interstitial visible to bot (interstitial text ratio; `isAccessibleForFree`) | raw vs rendered | H | Guidance |
| A8 | TTFB and full fetch time (<1 s pass, >3 s fail) | HTTP timing | H | Cache-Control / CDN note |
| A9 | Indexed in Google & Bing (precondition for AIO / Copilot / ChatGPT web) | `site:` check or GSC/BWT API (later) | C | IndexNow submit |

### 3.2 Rendering — "Can AI read you" (per page; needs one headless render; run weekly on top-N)

| ID | Check | Method | Sev | Artefact |
|---|---|---|---|---|
| R1 | **Static %** = text in raw HTML ÷ text in rendered DOM, overall + for H1 / main / FAQ regions | HTTP + headless | C | SSR / prerender instructions per framework |
| R2 | Critical content in raw HTML: H1, first 300 words, prices/specs, FAQ answers | diff | C | — |
| R3 | SSR / SPA / hybrid classification + framework detection (Next, Nuxt, Webflow, Shopify, WordPress) | heuristics | M | Framework-specific fix (Next `force-static`, Nuxt SSR, Webflow no-op) |
| R4 | Script-to-content ratio; hidden text (accordions, `display:none`) | parse | L | — |

### 3.3 Structure + content — "Can AI read you" (per page; parse + one LLM call)

| ID | Check | Method | Sev | Artefact |
|---|---|---|---|---|
| S1 | Single H1, logical H2/H3 nesting, share of question-form H2s | parse | M | Heading rewrite |
| S2 | Semantic landmarks `<main> <article> <section> <nav>` | parse | L | — |
| S3 | Lists / tables / blockquotes; comparison table present where intent is "vs" / "best" | parse | M | Generated table |
| S4 | **Answer capsule**: first paragraph under each H2 ≤ 80 words and directly answers the heading | rule + LLM | H | Generated capsule |
| S5 | Paragraph length 50–200 chars mean; readability grade | parse | L | — |
| S6 | Chunk self-containment: section stands alone, no dangling "it / this / they" | LLM | M | Rewrite |
| C1 | **Readiness score** — LLM rubric (Otterly's 13 categories: summary block, section integrity, modular content, jargon, readability, clarity/hedging, specificity … + stats count, quotes count) | 1 LLM call | M | Per-category suggestions |
| C2 | Word count vs intent: thin < 300 / bloated > 4,000 | parse | L | — |
| C3 | **Prompt alignment** — cosine similarity between page chunks and the fan-out sub-queries of the tracked prompts; coverage % | embeddings | H | Draft section per missing sub-query |
| D1 | JSON-LD present, valid, **type appropriate** (Article / Product / Organization / FAQPage / HowTo), matches visible text | JSON-LD parse | M | Generated JSON-LD (exists) |
| D2 | Title, meta description 120–160, 5 OG tags, `lang`, viewport | parse | L | Tags |
| D3 | Author byline + Person schema, About/Contact links, `sameAs` | parse | M | Author block |
| D4 | Image alt; descriptive anchors; ≥ 2 internal inlinks (from crawl graph) | parse | L | — |
| D5 | llms.txt at root, valid (H1, blockquote, H2 link lists), lists this URL | fetch + parse | L | llms.txt (exists) + llms-full.txt |
| F1 | **Freshness**: visible date, `dateModified`, `Last-Modified` header, sitemap `lastmod` — present and consistent; age > 90 d flag | parse | H | Date block + header |
| F2 | Stale year strings ("in 2024") | regex | L | — |

**Otterly's published Structured Data rubric** (Structure 30 / Content 35 / Metadata 25 / Technical 10)
is reused as our **Structure score** so numbers are comparable — then we add what they skip:
schema *type*, author, dates, canonical, alt, TTFB.

### 3.4 Fan-out — "What AI asks" (per prompt)

| ID | What | Method |
|---|---|---|
| Q1 | Real sub-queries Google ran for the prompt | Gemini grounding → `groundingMetadata.webSearchQueries` (already using Gemini) |
| Q2 | Real sub-queries ChatGPT ran | OpenAI Responses API `web_search` tool calls (when multi-engine lands) |
| Q3 | Simulated fan-out, typed: Reformulation · Related · Implicit · Comparative · Entity Expansion · Personalized (Google's AI Mode taxonomy; what Otterly shows) | 1 LLM call |
| Q4 | **Which of your pages answers which sub-query** — best-match URL per sub-query with similarity score, or "no page" | embeddings over crawled pages (feeds C3) |

Q4 is the piece **nobody in the competitor set ships**. Otterly stops at "here are the sub-queries";
we say "sub-query 3 and 5 have no page on your site — here is the draft."

---

## Part 4 — Architecture

### 4.1 Code layout

```
lib/audit/
  index.ts          runSiteAudit(domain, opts) / runPageAudit(url, opts)
  crawl.ts          sitemap + robots discovery, URL ranking, top-N selection, internal-link graph
  fetch.ts          per-UA fetch matrix (uses safeFetch), timing, WAF detection, redirect chain
  robots.ts         real parser (robots-parser) → verdict per bot per path
  bots.ts           BOT_REGISTRY: { ua, operator, class: "search"|"user"|"training", ipListUrl }
  render.ts         headless render → rendered text, per-region static %
  parse.ts          cheerio-based HTML model: headings, landmarks, paragraphs, links, JSON-LD, meta
  checks/
    access.ts       A1–A9
    rendering.ts    R1–R4
    structure.ts    S1–S6, D1–D5, F1–F2
    readiness.ts    C1 (LLM), C3 (embeddings)
  fanout.ts         Q1–Q4
  score.ts          per-group scores + overall; Otterly-compatible structure score
  diff.ts           compare two runs → regressions / fixed / new
  to-recommendations.ts   FAIL checks → recommendation rows with artefacts (reuses lib/artefacts.ts)
```

`lib/diagnostics.ts` and `lib/tools.ts` become thin wrappers over `lib/audit` (no behaviour change for
the scan; the report's `CrawlerPanel` keeps rendering from `scans.diagnostics`).

### 4.2 Headless rendering — the one infrastructure decision

Static % (R1) needs a real browser. Options:

| Option | Cost | Fit |
|---|---|---|
| **Browserless.io** hosted (`playwright-core` connect over WS) | free tier ~1k units/mo, then ~$50/mo | **Recommended.** Zero deploy pain on Vercel, 1 render per page per week is well inside budget |
| `@sparticuz/chromium` + `puppeteer-core` in a Vercel function | free | Works but 50 MB bundle, cold starts, 60 s limit — fragile |
| Skip rendering; estimate static % from script-to-text ratio | free | Fallback only; label result "estimated" |

Design: `render.ts` uses Browserless if `BROWSERLESS_URL` is set, otherwise returns `null` and R1
shows "estimated" with the fallback heuristic. The audit never fails because rendering is unavailable.

### 4.3 Data model — migration `016_audit.sql`

```sql
audit_sites      id, client_id, owner_id, domain, page_budget int default 50,
                 schedule text default 'weekly', last_run_at, created_at
audit_runs       id, site_id, status (queued|running|done|error), trigger (manual|cron|scan),
                 pages_total, pages_done, score_access, score_render, score_structure, score_overall,
                 started_at, finished_at, error
audit_pages      id, run_id, site_id, url, rank int, http_status, ttfb_ms, static_pct,
                 framework, score_access, score_render, score_structure, score_readiness,
                 raw_html_hash, fetched_at
audit_checks     id, page_id (null = site-level), run_id, site_id, check_id text, status
                 (pass|warn|fail|unknown), severity, evidence jsonb, artefact jsonb,
                 recommendation_id uuid null   -- link into the Fix Ledger
audit_fanouts    id, site_id, prompt text, engine text, sub_query text, type text,
                 best_url text null, similarity real null, created_at
```

Site-level checks (robots, llms.txt, sitemap, WAF vendor) are `audit_checks` rows with `page_id = null`.

`recommendations` gains nothing. `to-recommendations.ts` inserts rows with `artefact_type` /
`artefact` and stores the returned id on `audit_checks.recommendation_id`. New `ArtefactType`
values needed: `"meta-robots"`, `"waf-allow-rule"`, `"answer-capsule"`, `"date-block"`,
`"section-draft"` (add to the union + `FixPlaybook.TYPE_LABELS`).

### 4.4 API

| Route | Method | Does |
|---|---|---|
| `/api/audit/sites` | POST | create/attach audit site for a client (called automatically from client creation) |
| `/api/audit/run` | POST | enqueue a run `{ siteId }` or `{ url }` (single page) |
| `/api/audit/runs/[id]` | GET | status + progress for polling |
| `/api/audit/fan-out` | POST | `{ prompt, siteId }` → Q1–Q4 |
| `/api/cron/audit` | GET | drain queue: 5 sites per invocation, oldest-first (same pattern as `/api/cron/rescan`) |
| `/api/tools` | POST | unchanged contract, now calls `lib/audit` |

All app routes authenticated + ownership-checked (site.owner_id = user). Public `/api/tools`
keeps the IP limit.

### 4.5 Execution model

- Page audit = ~12 UA fetches + 1 browser fetch + 1 render + 1 LLM call + 1 embedding call.
  ~2–4 s wall time, ~$0.002–0.005 per page.
- 50-page site ≈ 3 minutes → runs in the cron worker, not in the request. UI polls `/api/audit/runs/[id]`.
- Access checks (A-group) are cheap: run **daily** on all pages. Render/content checks: **weekly** on top-N.
- Per-URL result cache keyed on `raw_html_hash`: unchanged page → skip render + LLM.

---

## Part 5 — UI surfaces

### `/app/audit` — Can AI reach you
- **Header strip:** Access score · pages audited · last run · next run · "Run now" button.
- **Bot matrix** (the hero): rows = bots grouped Search / User / Training; columns = robots verdict · live status · WAF · last real hit (phase 3). Search-index row group shown first and bold.
- **Site-level checks:** robots.txt · llms.txt · sitemap · WAF vendor · framework — each a pass/warn/fail chip with evidence on expand.
- **Failing pages table:** url · worst check · status · "fix" link into `/app/fix`.
- **Regressions banner** (after 2+ runs): "OAI-SearchBot now blocked on 42 pages since 3 Sep".
- Empty state: "Add a site → we crawl the sitemap and check every page. Nothing to paste."

### `/app/audit/pages` — Can AI read you
- **Page table:** url · static % · structure · readiness · freshness · fails — sortable, filterable by fail.
- **Page detail drawer:** three score dials (Static / Structure / Readiness — comparable to Otterly), then check list grouped R / S / C / D / F, each with evidence + artefact copy block + "add to fixes".
- **Raw vs rendered view:** side-by-side text of what GPTBot sees vs what a browser sees (the "aha" screen).
- Single-URL input at top for ad-hoc audits of any page (feature parity with Otterly's paste box).

### `/app/audit/fan-out` — What AI asks
- Prompt picker (from the brand's frozen prompt set) + free-text input.
- Table: sub-query · type · engine · **your best page** · similarity · [no page → "draft section"].
- Coverage bar: "your site answers 5 of 9 sub-queries".
- "Track as prompt" action (feeds the scan prompt set, like Otterly).

### `/app/fix` — unchanged, plus
- Audit-sourced fixes carry a `source: audit` chip and a "re-verify" state: after marking done, the
  next audit run flips it to **verified** or **still failing** automatically.

### `/report/[id]` — unchanged
`CrawlerPanel` keeps reading `scans.diagnostics`; the scan engine now gets that object from
`lib/audit`, so numbers match the app.

---

## Part 6 — How it becomes automatic

1. **Zero-input start.** When a client is created (first scan), `audit_sites` row is created and a run
   is queued. User never pastes a URL. Otterly requires a paste per URL.
2. **Crawl discovery.** robots → sitemap(s) → rank URLs (sitemap priority, internal-link count, depth)
   → top-N by `page_budget`. Fallback when no sitemap: BFS from homepage, depth 2, same host only.
3. **Schedule.** `/api/cron/audit` weekly (Sunday, before Monday rescan) for full runs; daily light
   run for A-checks. Same batch-drain pattern as rescan.
4. **Diff + alert.** `diff.ts` compares latest two runs per site → regressions / fixed / new. Email via
   existing `lib/email.ts`, appended to the Monday diff email: "Access: 2 regressions, 1 fix verified".
5. **Verification loop.** `audit_checks.recommendation_id` → when a rec is `done`, the next run sets
   the check status and writes back `verified_at` on the recommendation (one nullable column, 016).
6. **Phase 3 — real bot hits.** Cloudflare AI Crawl Control GraphQL (free plan, 24 h window, poll
   daily) / Vercel Log Drain webhook / WordPress plugin / CLF upload → `audit_bot_hits` → "last real
   hit" column in the bot matrix and "never crawled" flag per page. This is what turns "allowed" into
   "actually visited".
7. **Phase 3 — AI referrals.** GA4 Data API, `sessionSource` regex
   `chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|grok\.com|meta\.ai`
   → AI visits per landing page → closes the loop: fixed → crawled → cited → visited.

---

## Part 7 — Build order (each task names its UI surface)

### Phase 1 — Reach (1–1.5 weeks) → ships `/app/audit`
1. Add deps: `cheerio`, `robots-parser`, `playwright-core`. Add `BROWSERLESS_URL` to `.env.example`.
2. `lib/audit/bots.ts` registry (20 bots, 3 classes, IP-list URLs).
3. `lib/audit/robots.ts`, `fetch.ts` (uses `safeFetch`), `checks/access.ts` A1–A8.
4. `lib/audit/crawl.ts` sitemap discovery + top-N.
5. Migration 016. `lib/audit/index.ts` site run. `/api/audit/*` + `/api/cron/audit` (add to `vercel.json`).
6. `to-recommendations.ts` for A-group with `robots-txt`, `meta-robots`, `waf-allow-rule` artefacts.
7. **UI:** `/app/audit` page + bot matrix + site checks + failing pages. Sidebar group "reach".
8. Auto-create `audit_sites` on client creation; queue first run.
9. Rewire `lib/tools.ts` `runCrawlerCheck` → `lib/audit` (public tool now tests 20 bots, shows classes).

### Phase 2 — Read (1.5–2 weeks) → ships `/app/audit/pages` and `/app/audit/fan-out`
10. `parse.ts` (cheerio model), `render.ts` (Browserless + fallback), `checks/rendering.ts` R1–R4.
11. `checks/structure.ts` S/D/F groups; `score.ts` with Otterly-compatible structure rubric.
12. `checks/readiness.ts` C1 via Gemini (one call, JSON rubric), embeddings for C3.
13. `fanout.ts` Q1 (Gemini `webSearchQueries`), Q3 (typed simulation), Q4 (best-page mapping).
14. Artefacts: `answer-capsule`, `date-block`, `section-draft`, schema-type-aware JSON-LD.
15. **UI:** `/app/audit/pages` table + drawer + raw-vs-rendered view; `/app/audit/fan-out` table + coverage bar.
16. `diff.ts` + regression banner + Monday email line. Weekly cron switched on.
17. `FixPlaybook` — `source: audit` chip and verified / still-failing state.

### Phase 3 — Proof (later; after multi-engine scan work)
18. Cloudflare GraphQL + Vercel drain + WordPress plugin → `audit_bot_hits` → "Who came to crawl" page.
19. GA4 AI-referral connector.
20. Q2 ChatGPT fan-out once the OpenAI engine exists in the scan.

---

## Part 8 — Deliberately not building now

- Otterly-style **PDF export** of audits — nobody asked; CSV of `audit_checks` is one route if needed.
- **Scrunch AXP** (serving a parallel AI-optimised site at the edge) — different product; revisit if
  static % failures dominate real usage.
- **Shopping / SKU** checks — DTC-only.
- **Bing Webmaster / GSC OAuth** — valuable for A9/O-checks but an auth project of its own; phase 3.
- A separate "audit quota" — audits are metered by `page_budget` per site, not by count; pricing
  decisions are deferred per the current no-paywall dev mode.

---

## Part 9 — Where this beats Otterly (the sentence for the landing page)

Otterly checks one URL when you paste it and gives you a score.
ReachRadar checks your whole site every week without asking, tells you which of 20 AI bots is
blocked and why, shows you the page the way ChatGPT actually sees it, writes the fix, and then
proves the fix worked when the bot comes back and the citation appears.
