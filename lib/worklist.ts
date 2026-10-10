/* ── Worklist ───────────────────────────────────────────────────────────
   Recommendations are stored per scan, so every scan re-suggests the same
   fixes. Read as-is, the list repeated items, told a brand to "get listed"
   on its rivals' own websites, and put schema markup first although the
   evidence for it is weak. This turns the stored rows into one clean,
   ordered worklist. Pure — the page passes in what it knows about sites.

   Order (impact first):
     1. getting onto a gap site, by its gap score (Sources page)
     2. unblocking AI crawlers (a block keeps you out of every answer)
     3. other outreach / community posts
     4. structured data, then llms.txt (cheap, but little proven effect)
   ───────────────────────────────────────────────────────────────────── */

import type { Recommendation } from "@/lib/recommendations";

export interface WorklistContext {
  /** Sites that are a rival's own website: never "get listed" there. */
  competitorSites: Set<string>;
  /** Gap score (0–100) per cited site that doesn't mention you yet. */
  gapScore: Map<string, number>;
}

const BASE: Record<string, number> = {
  "robots-txt": 85,
  "outreach-pitch": 30,
  "community-post": 25,
  "json-ld": 12,
  "llms-txt": 5,
};

const STATUS_RANK: Record<string, number> = { todo: 0, suggested: 1, done: 2, archived: 3 };

function host(d: string) {
  return d.toLowerCase().replace(/^www\./, "");
}

export function impactOf(r: Recommendation, ctx: WorklistContext): number {
  const type = r.artefactType ?? "";
  if (type === "outreach-pitch" || type === "community-post") {
    const g = ctx.gapScore.get(host(r.sourceDomain));
    if (g !== undefined) return 40 + g * 0.6; // 40–100: a measured gap beats everything
  }
  return BASE[type] ?? 10;
}

/* High / Medium / Low, for the label on each fix. */
export function impactLabel(score: number): "High" | "Medium" | "Low" {
  return score >= 70 ? "High" : score >= 30 ? "Medium" : "Low";
}

export function cleanWorklist(recs: Recommendation[], ctx: WorklistContext): Recommendation[] {
  const keyOf = (r: Recommendation) => `${host(r.domain)}|${r.artefactType ?? r.action}|${host(r.sourceDomain)}`;

  /* Work the person already took on wins over a fresh suggestion. */
  const taken = new Set(recs.filter((r) => r.status !== "suggested").map(keyOf));
  const seen = new Set<string>();
  const out: Recommendation[] = [];

  /* Newest first, so the kept copy carries the latest draft. */
  for (const r of [...recs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    if (r.status === "suggested") {
      const type = r.artefactType ?? "";
      const offSite = type === "outreach-pitch" || type === "community-post";
      if (offSite && ctx.competitorSites.has(host(r.sourceDomain))) continue;
      const k = keyOf(r);
      if (taken.has(k) || seen.has(k)) continue;
      seen.add(k);
    }
    out.push(r);
  }

  return out.sort(
    (a, b) =>
      (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9) ||
      impactOf(b, ctx) - impactOf(a, ctx) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

/* The one fix to do next: the highest-impact open item. */
export function nextFix(recs: Recommendation[], ctx: WorklistContext): Recommendation | null {
  const open = cleanWorklist(recs, ctx).filter((r) => r.status === "todo" || r.status === "suggested");
  if (open.length === 0) return null;
  /* A to-do the person chose comes first only if it matters as much. */
  return [...open].sort((a, b) => impactOf(b, ctx) - impactOf(a, ctx) || (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9))[0];
}

/* What the report knows about sites, in the shape the worklist needs. */
export function worklistContext(domains: { domain: string; kind: string; gapScore: number; mentionsYou: boolean }[]): WorklistContext {
  const competitorSites = new Set<string>();
  const gapScore = new Map<string, number>();
  for (const d of domains) {
    if (d.kind === "competitor") competitorSites.add(host(d.domain));
    else if (d.kind !== "owned" && !d.mentionsYou) gapScore.set(host(d.domain), d.gapScore);
  }
  return { competitorSites, gapScore };
}
