/* ── Results ─────────────────────────────────────────────────────────────
   The before/after record, fed by the Content system (15 Oct: the old
   Recommendations were removed). Every page you publish is tied to ONE
   tracked question, and every weekly scan asks that question again, so
   the record is simple and honest:

     before publishing → after publishing, for that question:
     how many answers named you, and how many cited the new page.

   We record what changed; we never claim the page caused it.
   ───────────────────────────────────────────────────────────────────── */

import { pageProof, type PageProof } from "@/lib/content/proof";
import { listPieces } from "@/lib/content/store";
import type { ContentPiece } from "@/lib/content/types";
import type { DashboardScanSummary } from "@/lib/store";
import { findClient } from "@/lib/clients";
import { createAdminClient } from "@/lib/supabase/admin";
import { notAsked, trackedSet } from "@/lib/tracking";

export type ResultStatus = "not_asked" | "waiting" | "working" | "flat" | "down";

export interface ResultEntry {
  piece: ContentPiece;
  proof: PageProof;
  status: ResultStatus;
  /** Share of answers naming you, 0–100 (null = no answers yet). */
  beforeRate: number | null;
  afterRate: number | null;
}

export interface ResultsReport {
  live: ResultEntry[];
  /** Written and ready, not published yet (no live URL). */
  ready: ContentPiece[];
  totals: { live: number; working: number; waiting: number; citedPage: number };
}

const rate = (named: number, runs: number) => (runs ? (named / runs) * 100 : null);

function statusOf(p: PageProof): ResultStatus {
  if (p.after.runs === 0) return "waiting";
  const before = rate(p.before.named, p.before.runs);
  const after = rate(p.after.named, p.after.runs)!;
  /* Cited the page itself = working, even if the naming rate didn't move. */
  if (p.after.citedPage > 0) return "working";
  /* One answer is noise either way: named more often counts from 2 answers
     naming you, a drop from 2 answers read (same rule as move receipts). */
  if (p.after.named >= 2 && after > (before ?? 0)) return "working";
  if (before !== null && p.after.runs >= 2 && after < before) return "down";
  return "flat";
}

/* Scans of one brand for one owner, newest first — only what the proof
   reads (dates and answers). Not filtered by the active-brand cookie, so a
   brand's own results page always sees its own scans. */
async function scansFor(ownerId: string, domain: string): Promise<DashboardScanSummary[]> {
  const { data } = await createAdminClient()
    .from("scans")
    .select("id, created_at, domain, business_name, questions")
    .eq("user_id", ownerId)
    .eq("domain", domain)
    .order("created_at", { ascending: false })
    .limit(60);
  return (data ?? []).map((r) => ({ id: r.id, createdAt: r.created_at, domain: r.domain || "", businessName: r.business_name, questions: r.questions ?? [] }) as unknown as DashboardScanSummary);
}

export async function loadResults(ownerId: string, domain: string): Promise<ResultsReport> {
  const [pieces, history, tracked] = await Promise.all([
    listPieces(ownerId, domain),
    scansFor(ownerId, domain),
    findClient(ownerId, domain).then((c) => (c ? trackedSet(c) : null)).catch(() => null),
  ]);
  const asked = (question: string) => !tracked || notAsked([{ key: question, question }], tracked).length === 0;

  const live: ResultEntry[] = [];
  const ready: ContentPiece[] = [];
  for (const piece of pieces) {
    const proof = piece.status === "published" && piece.settings.verifiedLiveAt ? pageProof(piece, history) : null;
    if (proof) {
      live.push({
        piece,
        proof,
        status: proof.after.runs === 0 && !asked(piece.prompt) ? "not_asked" : statusOf(proof),
        beforeRate: rate(proof.before.named, proof.before.runs),
        afterRate: rate(proof.after.named, proof.after.runs),
      });
    } else if (piece.stage === "ready") {
      ready.push(piece);
    }
  }

  const order: Record<ResultStatus, number> = { working: 0, down: 1, flat: 2, not_asked: 3, waiting: 4 };
  live.sort((a, b) => order[a.status] - order[b.status] || (b.piece.publishedAt ?? "").localeCompare(a.piece.publishedAt ?? ""));

  return {
    live,
    ready,
    totals: {
      live: live.length,
      working: live.filter((e) => e.status === "working").length,
      waiting: live.filter((e) => e.status === "waiting").length,
      citedPage: live.reduce((s, e) => s + e.proof.after.citedPage, 0),
    },
  };
}
