import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import { PlusIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { getClientPortfolio } from "@/lib/clients";
import { getEntitlements } from "@/lib/entitlements";
import ClientPortfolio from "@/components/app/ClientPortfolio";

export const metadata: Metadata = { title: "Brands" };

/* Brands — "Which brand needs my attention first?" */
export default async function ClientsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [rows, ent] = await Promise.all([
    getClientPortfolio(user.id),
    getEntitlements(user.id),
  ]);

  const atLimit =
    ent.clients.remaining !== null && ent.clients.remaining <= 0;

  const usage = `${ent.clients.used}${ent.clients.limit !== null ? ` of ${ent.clients.limit}` : ""} ${
    ent.clients.used === 1 && ent.clients.limit === null ? "brand" : "brands"
  }`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Brands"
        description="Every brand you track, with the ones that need attention first: lost sources, then score drops, then out-of-date scans."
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
