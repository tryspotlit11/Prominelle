import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import { LINK } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import { listRescanRuns } from "@/lib/rescan";
import { getEntitlements } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";
import SchedulePanel from "@/components/app/SchedulePanel";

export const metadata: Metadata = { title: "Tracking" };

/* Monitoring — "Which brands are re-scanned automatically, and what
   happened last time?" */
export default async function SchedulePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [clients, runs, ent] = await Promise.all([
    listClients(user.id),
    listRescanRuns(user.id, undefined, 100),
    getEntitlements(user.id),
  ]);

  // Most recent run per client.
  const lastByClient = new Map<string, (typeof runs)[0]>();
  for (const r of runs) {
    if (!lastByClient.has(r.clientId)) lastByClient.set(r.clientId, r);
  }

  const rows = clients.map(client => ({
    client,
    lastRun: lastByClient.get(client.id) ?? null,
  }));

  const canTrack = canAccess(ent.planId, "tracking");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tracking"
        description="Turn on weekly re-scans for a brand. Every Monday we re-scan it with the same buying questions, so you can compare what changed."
      />

      {!canTrack && (
        <p className="rounded-[12px] border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-body-13 text-ink-secondary">
          Weekly re-scans are available on Pro and Team.{" "}
          <a href="/app/upgrade?feature=tracking" className={LINK}>
            See plans
          </a>
        </p>
      )}

      <SchedulePanel rows={rows} canTrack={canTrack} />

      <p className="max-w-[80ch] text-body-13 text-ink-muted">
        A re-scan measures the same questions again. It doesn&apos;t tell you
        why something changed. For the before-and-after record of each fix, see{" "}
        <Link href="/app/record" className={LINK}>
          Results
        </Link>
        .
      </p>
    </div>
  );
}
