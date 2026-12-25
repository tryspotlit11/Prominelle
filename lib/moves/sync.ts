/* ── Sync: keep one brand's moves in step with its latest data ────────
   Runs when This week opens and after every scan (daily cron). It is
   cheap (no AI; one sitemap fetch per brand every 6 hours):
     1. build the report from the brand's saved scans
     2. run the rules → candidates
     3. refresh open moves, retire the ones whose trigger is gone
        (Trakkr: an idea retires itself when it is no longer true),
        bring a retired one back if its trigger returns
     4. add new candidates: the 10 best by score among waiting + new
        (18 Dec: a full queue of weak moves no longer blocks a strong
        new one; weaker waiting moves stay, they just rank lower)
     5. pick this week's moves once per ISO week (3 on Pro, 1 on Free;
        at most 2 of one kind, so the week isn't three of the same)
     6. update receipts of moves being measured, and give verdicts
   ───────────────────────────────────────────────────────────────────── */

import { getSiteBlockers, getSitePages } from "@/lib/audit";
import type { BrandReport } from "@/lib/brand-report";
import type { Client } from "@/lib/clients";
import { promptOptions } from "@/lib/content/options";
import { listPieces } from "@/lib/content/store";
import { getPlanId } from "@/lib/entitlements";
import { buildReport, parseFilters, type ReportModel } from "@/lib/report-metrics";
import type { DashboardScanSummary } from "@/lib/store";
import { leversFrom, loadLibrary } from "./library";
import { getSitemapPages } from "./sitemap";
import { judge, judgeFact } from "./receipt";
import { pageOwner } from "./contact";
import { buildCandidates, downrankVendors } from "./rules";
import { defaultFacts, getFacts, insertMoves, listBrandScans, listMoves, updateMove } from "./store";
import { aisIn, splitAis } from "./ais";
import { isTalk, type AnswerAi, type BrandFacts, type Move, type MoveCandidate } from "./types";

export const QUEUE_CAP = 10;

/** "2026-W49": the ISO week a Monday pick belongs to. */
export function isoWeek(d = new Date()): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export async function picksFor(ownerId: string): Promise<number> {
  const plan = await getPlanId(ownerId).catch(() => "free" as const);
  return plan === "free" ? 1 : 3;
}

export interface BrandContext {
  history: DashboardScanSummary[];
  /** ChatGPT's answers: the numbers every Track page shows first. */
  model: ReportModel;
  /** All three AIs together: what recommendations are made from. */
  all: ReportModel;
  ais: AnswerAi[];
  facts: BrandFacts;
  factsSaved: boolean;
}

export async function loadBrandContext(ownerId: string, client: Client): Promise<BrandContext | null> {
  const [history, saved] = await Promise.all([listBrandScans(ownerId, client.domain), getFacts(ownerId, client.id).catch(() => null)]);
  if (history.length === 0) return null;
  const model = buildReport(history, parseFilters(undefined), Date.now(), client.competitors ?? []);
  const ais = aisIn(history);
  const all = ais.length > 1 ? buildReport(splitAis(history), { ...parseFilters(undefined), range: model.filters.range, auto: false }, Date.now(), client.competitors ?? []) : model;
  return { history, model, all, ais, facts: saved ?? defaultFacts(client), factsSaved: Boolean(saved && (saved.confirmed || saved.price || saved.plans)) };
}

/* Who owns each page we'd pitch. Read once a month per page and kept on
   the move, so opening This week stays fast. */
const VENDOR_TTL = 30 * 86_400_000;
async function withOwners(list: MoveCandidate[], existing: Move[], brand: string, domain: string): Promise<MoveCandidate[]> {
  const known = new Map(existing.map((m) => [m.key, m.evidence.page]));
  const checked = await Promise.all(
    list.map(async (c) => {
      const page = c.evidence.page;
      if (c.type !== "cited_page" || isTalk(c) || !page) return c;
      const old = known.get(c.key);
      const fresh = old?.vendorCheckedAt && Date.now() - Date.parse(old.vendorCheckedAt) < VENDOR_TTL;
      const owner = fresh
        ? { vendor: old.vendor ?? null, listsYou: old.listsYou ?? false, vendorCheckedAt: old.vendorCheckedAt }
        : { ...(await pageOwner(page.url, brand, domain).catch(() => ({ vendor: null, listsYou: false }))), vendorCheckedAt: new Date().toISOString() };
      return { ...c, evidence: { ...c.evidence, page: { ...page, ...owner } } };
    }),
  );
  /* the page already lists you: nothing to pitch */
  return checked.filter((c) => !c.evidence.page?.listsYou);
}

/* The database returns JSON keys in its own order, so compare sorted. */
function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted);
  if (!v || typeof v !== "object") return v;
  return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)]));
}
/** Only a move whose reason changed is written again. */
function changed(m: Move, c: MoveCandidate): boolean {
  const key = (x: Move | MoveCandidate) => JSON.stringify(sorted([x.title, x.why, x.score, x.evidence]));
  return key(m) !== key(c);
}

export async function syncMoves(ownerId: string, client: Client, ctx?: BrandContext | null): Promise<Move[]> {
  const context = ctx ?? (await loadBrandContext(ownerId, client));
  if (!context) return [];
  const { all: model, ais, history, facts } = context;
  const domain = client.domain;

  const [site, pieces, library, existing, picks, auditPages, mapPages] = await Promise.all([
    getSiteBlockers(ownerId, domain).catch(() => null),
    listPieces(ownerId, domain).catch(() => []),
    loadLibrary(),
    listMoves(ownerId, domain),
    picksFor(ownerId),
    getSitePages(ownerId, domain).catch(() => []),
    getSitemapPages(domain).catch(() => []),
  ]);
  const seen = new Set<string>();
  const sitePages = [...auditPages, ...mapPages].filter((p) => {
    const k = p.url.replace(/\/$/, "").toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  /* a Content comparison / alternatives piece that names a rival covers it */
  const coveredRivals = new Set<string>();
  const rivalNames = model.brands.filter((b) => !b.isYou).map((b) => b.name);
  for (const p of pieces) {
    if (p.format !== "comparison" && p.format !== "alternatives") continue;
    const text = `${p.title ?? ""} ${p.keyword} ${p.prompt}`.toLowerCase();
    for (const r of rivalNames) if (text.includes(r.toLowerCase())) coveredRivals.add(r.toLowerCase());
  }
  const check = facts.check ?? null;

  const formats = new Map(
    promptOptions({ model } as BrandReport).map((o) => [o.key, { format: o.format, reason: o.formatReason }]),
  );
  const found = buildCandidates({
    model,
    ais,
    blockedBots: site?.bots ?? [],
    coveredKeys: new Set(pieces.map((p) => p.promptKey).filter((k): k is string => Boolean(k))),
    formats,
    hubClaimed: facts.hubClaimed,
    levers: leversFrom(library),
    factIssues: check?.issues ?? [],
    pricingReadable: check ? check.pricingReadable : null,
    pricingMissing: Boolean(check && !check.error && check.pricingUrl === null),
    coveredRivals,
    ownPages: sitePages,
  });
  const candidates = downrankVendors(await withOwners(found, existing, model.you.name, domain));
  const byKey = new Map(candidates.map((c) => [c.key, c]));
  const known = new Map(existing.map((m) => [m.key, m]));
  const writes: Promise<unknown>[] = [];

  /* 3 · refresh, retire, revive */
  for (const m of existing) {
    const c = byKey.get(m.key);
    /* not started yet (no bet) and its reason is gone: retire it */
    if (!m.outreach && (m.status === "new" || (m.status === "in_progress" && !m.bet)) && !c) writes.push(updateMove(m.id, ownerId, { status: "expired", picked_week: null }));
    else if ((m.status === "new" || (m.status === "in_progress" && !m.outreach)) && c) {
      if (changed(m, c)) writes.push(updateMove(m.id, ownerId, { title: c.title, why: c.why, score: c.score, evidence: c.evidence }));
    } else if (m.status === "expired" && c) writes.push(updateMove(m.id, ownerId, { status: "new", title: c.title, why: c.why, score: c.score, evidence: c.evidence }));
  }

  /* 4 · new candidates, queue capped */
  const waitingScores = existing.filter((m) => m.status === "new" && !isTalk(m) && byKey.has(m.key)).map((m) => byKey.get(m.key)!.score);
  const newOnes = candidates.filter((c) => !known.has(c.key));
  /* conversations have their own list, so they never push a page out of the queue */
  const bar = [...waitingScores, ...newOnes.filter((c) => !isTalk(c)).map((c) => c.score)].sort((a, b) => b - a)[QUEUE_CAP - 1] ?? -Infinity;
  /* "Improve your page" replaces a question's "Write a page" move: always let it in */
  const replaces = (c: MoveCandidate) => c.evidence.kind === "improve_page" && c.evidence.targets.some((t) => known.has(`page:${t.key}`) || known.has(`improve:${t.key}`));
  const fresh = [...newOnes.filter((c) => !isTalk(c) && (c.score >= bar || replaces(c))).slice(0, QUEUE_CAP + 5), ...newOnes.filter(isTalk)];
  await Promise.all(writes);
  if (fresh.length) await insertMoves(ownerId, client.id, domain, fresh);

  /* 5 · this week's picks */
  let moves = writes.length || fresh.length ? await listMoves(ownerId, domain) : existing;
  const week = isoWeek();
  let picked = 0;
  const pickedNow = moves.filter((m) => m.pickedWeek === week && m.status !== "expired");
  if (pickedNow.length < picks) {
    const perType = new Map<string, number>();
    const typeOf = (m: Move) => (isTalk(m) ? "talk" : m.type);
    for (const m of pickedNow) perType.set(typeOf(m), (perType.get(typeOf(m)) ?? 0) + 1);
    const pool = moves.filter((m) => m.status === "new" && m.pickedWeek !== week).sort((a, b) => b.score - a.score);
    const add: Move[] = [];
    /* first one of each kind (a mixed week: other sites + your site +
       a fix), then fill up to 2 per kind; the Business Hub move and lists
       written by a rival only when nothing better is left */
    const weak = (m: Move) => m.type === "hub" || Boolean(m.evidence.page?.vendor);
    for (const [cap, last] of [[1, false], [2, false], [2, true]] as const) {
      for (const m of pool) {
        if (pickedNow.length + add.length >= picks) break;
        if (add.includes(m) || weak(m) !== last) continue;
        if ((perType.get(typeOf(m)) ?? 0) >= (isTalk(m) ? 1 : cap)) continue;
        perType.set(typeOf(m), (perType.get(typeOf(m)) ?? 0) + 1);
        add.push(m);
      }
    }
    picked = add.length;
    await Promise.all(add.map((m) => updateMove(m.id, ownerId, { picked_week: week })));
  }

  /* 6 · receipts */
  const measuring = moves.filter((m) => m.status === "measuring" && m.bet);
  await Promise.all(
    measuring.map((m) => {
      const j = m.evidence.kind === "wrong_fact" && m.evidence.claim
        ? judgeFact(m.bet!, m.evidence.claim, check)
        : judge(m.bet!, history, m.liveUrl ?? m.evidence.page?.url ?? null);
      return updateMove(m.id, ownerId, {
        result: j.result,
        ...(j.verdict ? { verdict: j.verdict, status: "done" as const, measured_at: new Date().toISOString() } : {}),
      });
    }),
  );

  if (picked || measuring.length) moves = await listMoves(ownerId, domain);
  return moves;
}
