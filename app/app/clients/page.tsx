import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import { PlusIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { getClientPortfolio } from "@/lib/clients";
import { getEntitlements } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";
import ClientPortfolio from "@/components/app/ClientPortfolio";
import { listRecentScansByClient } from "@/lib/store";
import { buildReport, parseFilters } from "@/lib/report-metrics";

export const metadata: Metadata = { title: "Brands" };

/* Brands — "Which brand needs my attention first?" */
export default async function ClientsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [stored, ent] = await Promise.all([
    getClientPortfolio(user.id),
    getEntitlements(user.id),
  ]);

  /* The number on this table is the Overview visibility rate (answers
     naming you ÷ answers) of the latest scan, and its change in points
     since the scan before, never the old stored 0–100 score, which
     disagreed with Overview (82 vs 72%). */
  const canTrack = canAccess(ent.planId, "tracking");
  const recent = await listRecentScansByClient(user.id, stored.map((r) => r.id));
  const rows = stored
    .map((r) => {
      /* free plans get no re-scans, so never show a brand as tracked there */
      r = { ...r, trackingEnabled: canTrack && r.trackingEnabled };
      const scans = recent.get(r.id) ?? [];
      if (scans.length === 0) return r;
      const model = buildReport(scans, parseFilters({ range: "all" }), Date.now(), r.competitors);
      const pts = model.timeline;
      const rate = (p: (typeof pts)[number] | undefined) => (p ? Math.round(p.values[model.you.name] ?? 0) : null);
      const now = rate(pts[pts.length - 1]);
      const prev = rate(pts[pts.length - 2]);
      const scoreDelta = now != null && prev != null ? now - prev : null;
      const oldDrop = r.scoreDelta != null && r.scoreDelta < 0 ? -r.scoreDelta * 2 : 0;
      const newDrop = scoreDelta != null && scoreDelta < 0 ? -scoreDelta * 2 : 0;
      return { ...r, score: now, scoreDelta, attention: r.attention - oldDrop + newDrop };
    })
    .sort((a, b) => b.attention - a.attention);

  const atLimit =
    ent.clients.remaining !== null && ent.clients.remaining <= 0;

  const usage = `${ent.clients.used}${ent.clients.limit !== null ? ` of ${ent.clients.limit}` : ""} ${
    ent.clients.used === 1 && ent.clients.limit === null ? "brand" : "brands"
  }`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Brands"
        description="Every brand you track, with the ones that need attention first: lost sources, then visibility drops, then out-of-date scans."
        actions={
          rows.length > 0 ? (
            <>
              <span className="text-body-13 text-ink-muted">{usage}</span>
              {atLimit ? (
                <a href="/app/upgrade?feature=competitors" className={BTN_SECONDARY}>
                  Add more brands
                </a>
              ) : (
                <Link href="/scan" className={BTN_PRIMARY}>
                  <PlusIcon size={13} />
                  Add a brand
                </Link>
              )}
            </>
          ) : undefined
        }
      />

      <ClientPortfolio rows={rows} />
    </div>
  );
}
