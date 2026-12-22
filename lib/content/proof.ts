/* ── Did the page work? ────────────────────────────────────────────────
   RadarKit writes the article and stops. The point of the page is to win
   one question in ChatGPT, and we ask that question every week, so we can
   show it: before publishing vs after, how many answers named the brand
   and how many cited the new page itself. Read from saved scans only.
   ───────────────────────────────────────────────────────────────────── */

import { namesYou } from "@/lib/report-metrics";
import type { DashboardScanSummary } from "@/lib/store";

export interface PageProof {
  before: { runs: number; named: number };
  after: { runs: number; named: number; citedPage: number; citedSite: number };
  /** newest answer after publishing that cited the page, if any */
  lastCitedAt: string | null;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function samePage(a: string, b: string): boolean {
  try {
    const x = new URL(a);
    const y = new URL(b);
    const host = (h: string) => h.replace(/^www\./, "");
    const path = (p: string) => p.replace(/\/+$/, "") || "/";
    return host(x.hostname) === host(y.hostname) && path(x.pathname) === path(y.pathname);
  } catch {
    return false;
  }
}

export function pageProof(
  piece: { prompt: string; publishedUrl: string | null; publishedAt: string | null; domain: string },
  history: DashboardScanSummary[],
): PageProof | null {
  if (!piece.publishedAt) return null;
  const at = Date.parse(piece.publishedAt);
  const target = norm(piece.prompt);
  const proof: PageProof = {
    before: { runs: 0, named: 0 },
    after: { runs: 0, named: 0, citedPage: 0, citedSite: 0 },
    lastCitedAt: null,
  };
  const beforeRuns: { named: boolean }[] = [];
  for (const scan of history) {
    const when = Date.parse(scan.createdAt);
    for (const q of scan.questions) {
      if (norm(q.question) !== target) continue;
      if (when < at) {
        beforeRuns.push({ named: namesYou(scan, q) });
        continue;
      }
      proof.after.runs += 1;
      if (namesYou(scan, q)) proof.after.named += 1;
      const urls = (q.citations ?? []).map((c) => c.url).filter(Boolean);
      const page = piece.publishedUrl ? urls.some((u) => samePage(u, piece.publishedUrl!)) : false;
      if (page) {
        proof.after.citedPage += 1;
        if (!proof.lastCitedAt || when > Date.parse(proof.lastCitedAt)) proof.lastCitedAt = scan.createdAt;
      }
      if (piece.domain && urls.some((u) => u.includes(piece.domain))) proof.after.citedSite += 1;
    }
  }
  /* "before" = the last three answers before publishing (history is newest first) */
  const last = beforeRuns.slice(0, 3);
  proof.before = { runs: last.length, named: last.filter((r) => r.named).length };
  return proof;
}
