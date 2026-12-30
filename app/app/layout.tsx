import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AppChrome from "@/components/app/AppChrome";
import { getCurrentProfile } from "@/lib/auth";
import { listClientsShared } from "@/lib/clients";
import { getFocusBrand } from "@/lib/focus-brand";

/* Every app page gets a distinct tab title ("Overview · Prominelle") once
   it exports its own metadata title; pages without one fall back to the
   plain product name instead of the marketing headline. */
export const metadata: Metadata = {
  title: { default: "Prominelle", template: "%s · Prominelle" },
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await getCurrentProfile();

  if (!viewer?.user) {
    redirect("/auth/sign-in?next=/app");
  }

  const [clients, focus, cookieStore] = await Promise.all([
    listClientsShared(viewer.user.id),
    getFocusBrand(),
    cookies(),
  ]);

  const clientOptions = clients.map((c) => ({
    id: c.id,
    domain: c.domain,
    displayName: c.displayName,
    brandName: c.brandName,
  }));

  return (
    <div className="contents" data-clarity-mask="true">
    <AppChrome
      email={viewer.user.email ?? "Account"}
      fullName={viewer.profile?.full_name ?? null}
      /* Google sign-ins carry a profile photo; email sign-ups keep the letter. */
      avatarUrl={
        (viewer.user.user_metadata?.avatar_url as string | undefined) ??
        (viewer.user.user_metadata?.picture as string | undefined) ??
        null
      }
      clients={clientOptions}
      /* The switcher shows the brand the pages show (lib/focus-brand.ts). */
      activeClientId={focus?.client?.id ?? null}
      initialCollapsed={cookieStore.get("rr_sidebar")?.value === "collapsed"}
    >
      {children}
    </AppChrome>
    </div>
  );
}
