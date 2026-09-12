import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listAuditSites, getLatestRun, getRunPages } from "@/lib/audit";
import { listClients } from "@/lib/clients";
import { getActiveClientId } from "@/lib/active-client";
import AuditPages from "@/components/app/AuditPages";

export default async function AuditPagesPage() {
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
  let pages: Awaited<ReturnType<typeof getRunPages>> = [];

  if (activeSite) {
    latestRun = await getLatestRun(activeSite.id);
    if (latestRun) {
      pages = await getRunPages(latestRun.id);
    }
  }

  return (
    <AuditPages
      run={latestRun}
      pages={pages}
      domain={activeClient?.domain ?? null}
      clientId={activeClient?.id ?? null}
      siteId={activeSite?.id ?? null}
    />
  );
}
