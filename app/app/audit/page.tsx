import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listAuditSites, getLatestRun, getRunChecks } from "@/lib/audit";
import { listClients } from "@/lib/clients";
import { getActiveClientId } from "@/lib/active-client";
import AuditDashboard from "@/components/app/AuditDashboard";

export default async function AuditPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [sites, clients, activeClientId] = await Promise.all([
    listAuditSites(user.id),
    listClients(user.id),
    getActiveClientId(),
  ]);

  const activeClient = activeClientId
    ? clients.find((c) => c.id === activeClientId)
    : clients[0];

  const activeSite = activeClient
    ? sites.find((s) => s.domain === activeClient.domain)
    : sites[0];

  let latestRun = null;
  let checks: Awaited<ReturnType<typeof getRunChecks>>["checks"] = [];

  if (activeSite) {
    latestRun = await getLatestRun(activeSite.id);
    if (latestRun) {
      const result = await getRunChecks(latestRun.id);
      checks = result.checks;
    }
  }

  return (
    <AuditDashboard
      site={activeSite ?? null}
      run={latestRun}
      checks={checks}
      domain={activeClient?.domain ?? null}
      clientId={activeClient?.id ?? null}
      userId={user.id}
    />
  );
}
