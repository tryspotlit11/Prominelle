import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import { listRescanRuns } from "@/lib/rescan";
import { getEntitlements } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";
import SchedulePanel from "@/components/app/SchedulePanel";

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
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">monitor / what we watch</p>
        <h1 className="mt-3 text-title-32 text-ink">Weekly tracking</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          Tracking re-runs the same frozen questions every Monday and emails
          you what moved. The question set never changes between runs — that
          is what makes the difference readable.
        </p>
        {!canTrack && (
          <p className="mt-3 text-body-13 text-ink-faint">
            Weekly tracking is available on Pro and Team.{" "}
            <a
              href="/app/upgrade?feature=tracking"
              className="text-accent hover:underline"
            >
              See plans
            </a>
          </p>
        )}
      </Card>

      <SchedulePanel rows={rows} canTrack={canTrack} />

      <p className="text-[11px] leading-relaxed text-ink-faint">
        A rescan measures the same questions again. It does not attribute the
        change to anything you did — that record lives in{" "}
        <a href="/app/record" className="text-accent hover:underline">
          What changed after
        </a>
        .
      </p>
    </div>
  );
}
