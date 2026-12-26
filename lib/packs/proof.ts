/* Did AI cite the link you published? Counted from saved scans only. */

import type { DashboardScanSummary } from "@/lib/store";

const key = (u: string) => {
  try {
    const x = new URL(u);
    return `${x.hostname.replace(/^www\./, "")}${x.pathname.replace(/\/+$/, "")}${x.hostname.endsWith("youtube.com") ? x.search : ""}`.toLowerCase();
  } catch {
    return u;
  }
};

export function liveProof(url: string, since: string, scans: DashboardScanSummary[]): { cited: number; scans: number } {
  const at = Date.parse(since);
  const target = key(url);
  let cited = 0;
  let after = 0;
  for (const s of scans) {
    if (Date.parse(s.createdAt) < at) continue;
    after += 1;
    for (const q of [...s.questions, ...(s.views ?? []).flatMap((v) => v.questions)])
      if ((q.citations ?? []).some((c) => c.url && key(c.url) === target)) cited += 1;
  }
  return { cited, scans: after };
}
