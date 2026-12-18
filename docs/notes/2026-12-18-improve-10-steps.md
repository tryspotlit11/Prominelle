# Improve: the 10 steps (built 18 Dec 2026)

Branch `improve-10-steps`. Plan: `marketing/competitors/2026-12-18-improve-10-step-plan.md` (main checkout).
Status: **built, not merged, not deployed.** Type check and `next build` pass.

## Before it can go live (founder steps)

1. ~~Apply migration 027~~ **Done 18 Dec (founder OK):** `clients.extra_prompts`, `api_keys`, `gsc_connections` are on the live Supabase, RLS on, service role only. Advisors: only the expected "RLS on, no policy" info.
2. Optional, for Search Console: a Google Cloud OAuth client (Web), Search Console API on, redirect `https://tryspotlit.com/api/gsc/callback`; set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Vercel. Google may require app verification for the `webmasters.readonly` scope before strangers can connect (test users work before that).
3. Click through signed in: This week, one move, Prompts, Settings → Connections.

## What each step is, and where

| Step | What | Code |
|---|---|---|
| 1 Trustworthy data | Name + domain match; lookalike domains (tryX, getX, Xapp, Xhq…) shown as "Meant X, not you" and not counted; branded questions out of headline numbers, charts, sentiment | `lib/report-metrics.ts` (`isLookalike`, `headlineRuns`, `confusions`), `lib/sentiment-metrics.ts`, `AnswerModal`, `LatestAnswers` |
| 2 Prompt research | Prompts → Find new questions: ideas from site/keyword/page/rival (+ Search Console searches when connected), Google autocomplete as the honest demand hint, Track (next scan on), Ask once now (one real ChatGPT answer; Free 3/day, paid 10/hour), add your own | `lib/prompt-research.ts`, `app/api/prompts/{research,track,ask}`, `components/app/report/PromptResearch.tsx`, `lib/clients.ts` (`extraPrompts`), `lib/scan-engine.ts` |
| 3 Goals + Accept | This week: Your to-do, then All moves by goal with impact/effort and Accept; opening a move no longer marks progress | `components/app/moves/MovesView.tsx`, `lib/moves/actions.ts` (`acceptMove`) |
| 4 Improve your page | A question that matches one of your pages (Site check URLs) becomes "Improve your page" with blue (ready rewrite) and orange (needs one fact, saved to Facts) edit cards and a fix prompt | `lib/moves/rules.ts` (`matchPage`), `lib/moves/improve.ts`, `lib/moves/drafts.ts`, `MoveFocus` (`Edits`) |
| 5 Do it with AI | A chat helper on each move that knows the move, the evidence and the facts; asks one question at a time, never invents facts, never publishes | `lib/moves/agent.ts`, `MoveFocus` (`Helper`), route action `chat` (40/hour) |
| 6 Outreach | Offer-first email with the real cited count; warning when the page owner is a rival; contact form / LinkedIn / X when no email | `lib/moves/drafts.ts` (`rivalOwner`), `lib/moves/contact.ts` |
| 7 MCP | `POST /api/mcp` (JSON-RPC, stateless). Tools: list_brands, get_visibility, list_prompts, get_answers, list_sources, list_moves, get_move, get_facts, mark_move_live. Personal keys (hash only, shown once, max 5) in Settings → Connections with setup for Claude Code, Cursor, VS Code, Windsurf | `app/api/mcp/route.ts`, `lib/mcp/tools.ts`, `lib/api-keys.ts`, `app/api/keys`, `app/app/settings/connections`, `components/app/settings/Connections.tsx` |
| 8 Page tracker | After "It's live": which tracked questions cite the page since; "Ask ChatGPT now · 3 times" (once per 20 h) | `app/app/moves/[id]/page.tsx` (`trackPage`), `lib/moves/sample.ts`, `MoveFocus` (`Receipt`) |
| 9 Facts check | Background job with stored status (no more hanging request), polling, error + retry, identity check ("who does ChatGPT think you are?") and an identity move | `app/api/moves/facts/check/route.ts`, `lib/moves/store.ts` (`setFactsJob`), `lib/moves/facts-check.ts`, `lib/moves/verify.ts` |
| 10 Proof | Search Console connect (read-only); Google clicks per day to the move's page before vs since; "which AI sent you" sign-up snippet card on This week | `lib/gsc.ts`, `app/api/gsc/*`, `MoveFocus` (`Receipt`), `MovesView` (`ProofCard`) |

## Checked

- `npx tsc --noEmit` and `npx next build`: pass.
- `isLookalike` and `matchPage` on sample inputs: as expected.
- All MCP tools called directly on Spotlit's own live data (read-only): correct numbers (39 answers, branded question excluded, 0% visibility, Peec 87%, Otterly 82%), 25 lost questions, 30 gaps, 14 moves, facts. They flagged **usespotlit.ai** as a lookalike ChatGPT confuses with us.
- `/api/mcp` without a key → 401 with a clear message; signed-out API routes → 401.

## Not checked

- Signed-in UI (needs the founder's sign-in), real AI clients (Claude Code, Cursor) against the deployed `/api/mcp`. The route itself was tested in-process with a real key after migration 027: initialize, tools/list, get_visibility, error result, wrong key → 401; the test key was deleted, Search Console OAuth (needs the env vars), Prompt research and Ask once with live Gemini/Bright Data calls.
- Rate limits are in-memory (per server instance), like the rest of the app.

## Browser check, signed in (18 Dec, localhost:3005 = this worktree)

Note: localhost:3000 runs the main checkout (old code), which is why the founder saw no change there.

Worked in the browser: This week (to-do, All moves by goal, Accept, Proof card); "Improve your page" with blue edits, Accept and a fix prompt holding only accepted edits; "Do it with AI" chat; identity move (usespotlit.ai) with Organization JSON-LD; outreach email from real data with contact form / LinkedIn / X; Prompts → Find new questions (12 ideas with Google demand); Connections: create key → real HTTP MCP call → revoke → 401; Search Console card says not set up (no env); Overview 0% honest (was 4–7%), answers labelled "Confused".

Found and fixed during the check:
- Queue full of weak moves kept strong new ones out (identity 13, "vs Peec" 36): the queue now takes the 10 best by score, and an "Improve your page" move always replaces its "Write a page" move (`lib/moves/sync.ts`).
- Site check had only 10 pages, so no page matched: pages now also come from the sitemap, cached 6 h (`lib/moves/sitemap.ts`); section names (/blog/, /shortlists/) no longer count as topic words (`matchPage`).
- Page edits used an old date and called the brand "the best": today's date is forced, superlatives banned, a date line is always an addition (`lib/moves/improve.ts`).
- Vendor lists were not flagged: a list whose own site appears as an entry now warns (thefootprint, recoproof, cruelx, nrlc flagged; aboutmartech not) (`lib/moves/contact.ts`, `drafts.ts`).
- Ask once now and Ask ChatGPT now waited up to 170 s in one request, but one Bright Data answer took 132 s and another >170 s: both now start snapshots and the page polls (signed job for Ask once; `MoveCheck.sampleJob` + `ask_now_poll` for moves). Trigger → poll tested against Bright Data: ready after 132 s.

Not checkable locally: the home router's DNS can't resolve api.brightdata.com (1.1.1.1 can), so Ask once, Ask now and Facts check fail on this PC; they work where DNS is normal (Vercel). Not fixed, seen: "Grow" (a usespotlit.ai plan name) counted as a brand.
