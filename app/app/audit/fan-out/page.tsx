import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listAuditSites } from "@/lib/audit";
import { listClients } from "@/lib/clients";
import { getActiveClientId } from "@/lib/active-client";
import { getLatestFanOut } from "@/lib/audit/fan-out";
import AuditFanOut from "@/components/app/AuditFanOut";

export default async function AuditFanOutPage() {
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

  let fanOut = null;
  if (activeSite) {
    fanOut = await getLatestFanOut(activeSite.id);
  }

  return (
    <AuditFanOut
      fanOut={fanOut}
      domain={activeClient?.domain ?? null}
      clientId={activeClient?.id ?? null}
      siteId={activeSite?.id ?? null}
    />
  );
}
