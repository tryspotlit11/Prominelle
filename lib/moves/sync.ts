/* ── Sync: keep one brand's moves in step with its latest data ────────
   Runs when This week opens and after every scan (daily cron). It is
   cheap (no AI, no fetches):
     1. build the report from the brand's saved scans
     2. run the rules → candidates
     3. refresh open moves, retire the ones whose trigger is gone
        (Trakkr: an idea retires itself when it is no longer true),
        bring a retired one back if its trigger returns
     4. add new candidates, keeping at most 10 waiting (queue cap)
     5. pick this week's moves once per ISO week (3 on Pro, 1 on Free;
        at most 2 of one kind, so the week isn't three of the same)
     6. update receipts of moves being measured, and give verdicts
   ───────────────────────────────────────────────────────────────────── */

import { getSiteBlockers } from "@/lib/audit";
import type { BrandReport } from "@/lib/brand-report";
import type { Client } from "@/lib/clients";
import { promptOptions } from "@/lib/content/options";
import { listPieces } from "@/lib/content/store";
import { getPlanId } from "@/lib/entitlements";
import { buildReport, parseFilters, type ReportModel } from "@/lib/report-metrics";
import type { DashboardScanSummary } from "@/lib/store";
import { leversFrom, loadLibrary } from "./library";
import { judge } from "./receipt";
import { buildCandidates } from "./rules";
import { defaultFacts, getFacts, insertMoves, listBrandScans, listMoves, updateMove } from "./store";
import type { BrandFacts, Move } from "./types";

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
  model: ReportModel;
  facts: BrandFacts;
  factsSaved: boolean;
}

export async function loadBrandContext(ownerId: string, client: Client): Promise<BrandContext | null> {
  const history = await listBrandScans(ownerId, client.domain);
  if (history.length === 0) return null;
  const model = buildReport(history, parseFilters(undefined), Date.now(), client.competitors ?? []);
  const saved = await getFacts(ownerId, client.id).catch(() => null);
  return { history, model, facts: saved ?? defaultFacts(client), factsSaved: Boolean(saved) };
}

export async function syncMoves(ownerId: string, client: Client, ctx?: BrandContext | null): Promise<Move[]> {
  const context = ctx ?? (await loadBrandContext(ownerId, client));
  if (!context) return [];
  const { model, history, facts } = context;
  const domain = client.domain;

  const [site, pieces, library, existing, picks] = await Promise.all([
    getSiteBlockers(ownerId, domain).catch(() => null),
    listPieces(ownerId, domain).catch(() => []),
    loadLibrary(),
    listMoves(ownerId, domain),
    picksFor(ownerId),
  ]);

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
  const candidates = buildCandidates({
    model,
    blockedBots: site?.bots ?? [],
    coveredKeys: new Set(pieces.map((p) => p.promptKey).filter((k): k is string => Boolean(k))),
    formats,
    hubClaimed: facts.hubClaimed,
    levers: leversFrom(library),
    factIssues: check?.issues ?? [],
    pricingReadable: check ? check.pricingReadable : null,
    pricingMissing: Boolean(check && !check.error && check.pricingUrl === null),
    coveredRivals,
  });
  const byKey = new Map(candidates.map((c) => [c.key, c]));
  const known = new Map(existing.map((m) => [m.key, m]));
  const writes: Promise<unknown>[] = [];

  /* 3 · refresh, retire, revive */
  for (const m of existing) {
    const c = byKey.get(m.key);
    /* not started yet (no bet) and its reason is gone: retire it */
    if (!m.outreach && (m.status === "new" || (m.status === "in_progress" && !m.bet)) && !c) writes.push(updateMove(m.id, ownerId, { status: "expired", picked_week: null }));
    else if (m.status === "new" && c) writes.push(updateMove(m.id, ownerId, { title: c.title, why: c.why, score: c.score, evidence: c.evidence }));
    else if (m.status === "expired" && c) writes.push(updateMove(m.id, ownerId, { status: "new", title: c.title, why: c.why, score: c.score, evidence: c.evidence }));
  }

  /* 4 · new candidates, queue capped */
  const waiting = existing.filter((m) => m.status === "new" && byKey.has(m.key)).length;
  const fresh = candidates.filter((c) => !known.has(c.key)).slice(0, Math.max(0, QUEUE_CAP - waiting));
  await Promise.all(writes);
  await insertMoves(ownerId, client.id, domain, fresh);

  /* 5 · this week's picks */
  let moves = await listMoves(ownerId, domain);
  const week = isoWeek();
  const pickedNow = moves.filter((m) => m.pickedWeek === week && m.status !== "expired");
  if (pickedNow.length < picks) {
    const perType = new Map<string, number>();
    for (const m of pickedNow) perType.set(m.type, (perType.get(m.type) ?? 0) + 1);
    const pool = moves.filter((m) => m.status === "new" && m.pickedWeek !== week).sort((a, b) => b.score - a.score);
    const add: Move[] = [];
    /* first one of each kind (a mixed week: other sites + your site +
       a fix), then fill up to 2 per kind; the Business Hub move only
       when nothing better is left */
    for (const [cap, hub] of [[1, false], [2, false], [2, true]] as const) {
      for (const m of pool) {
        if (pickedNow.length + add.length >= picks) break;
        if (add.includes(m) || (m.type === "hub") !== hub) continue;
        if ((perType.get(m.type) ?? 0) >= cap) continue;
        perType.set(m.type, (perType.get(m.type) ?? 0) + 1);
        add.push(m);
      }
    }
    await Promise.all(add.map((m) => updateMove(m.id, ownerId, { picked_week: week })));
  }

  /* 6 · receipts */
  const measuring = moves.filter((m) => m.status === "measuring" && m.bet);
  await Promise.all(
    measuring.map((m) => {
      const j = judge(m.bet!, history, m.liveUrl ?? m.evidence.page?.url ?? null);
      return updateMove(m.id, ownerId, {
        result: j.result,
        ...(j.verdict ? { verdict: j.verdict, status: "done" as const, measured_at: new Date().toISOString() } : {}),
      });
    }),
  );

  moves = await listMoves(ownerId, domain);
  return moves;
}
