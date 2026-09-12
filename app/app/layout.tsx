import { redirect } from "next/navigation";
import AppChrome from "@/components/app/AppChrome";
import { getCurrentProfile } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import { getActiveClientId } from "@/lib/active-client";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await getCurrentProfile();

  if (!viewer?.user) {
    redirect("/auth/sign-in?next=/app");
  }

  const [clients, activeClientId] = await Promise.all([
    listClients(viewer.user.id),
    getActiveClientId(),
  ]);

  const clientOptions = clients.map((c) => ({
    id: c.id,
    domain: c.domain,
    displayName: c.displayName,
    brandName: c.brandName,
  }));

  return (
    <AppChrome
      email={viewer.user.email ?? "Account"}
      fullName={viewer.profile?.full_name ?? null}
      clients={clientOptions}
      activeClientId={activeClientId}
    >
      {children}
    </AppChrome>
  );
}
