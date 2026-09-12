import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth";
import { getClientPortfolio } from "@/lib/clients";
import { getEntitlements } from "@/lib/entitlements";
import ClientPortfolio from "@/components/app/ClientPortfolio";

export default async function ClientsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [rows, ent] = await Promise.all([
    getClientPortfolio(user.id),
    getEntitlements(user.id),
  ]);

  const atLimit =
    ent.clients.remaining !== null && ent.clients.remaining <= 0;

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">monitor / your brands</p>
        <h1 className="mt-3 text-title-32 text-ink">Portfolio</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          Every brand you track, sorted by what needs attention — lost
          citations first, then stale scans, then open fixes. Not by score.
        </p>
        <p className="mt-2 text-body-13 text-ink-faint">
          {ent.clients.used}
          {ent.clients.limit !== null && ` of ${ent.clients.limit}`} brands
          {atLimit && (
            <>
              {" · "}
              <a
                href="/app/upgrade?feature=competitors"
                className="text-accent hover:underline"
              >
                add more
              </a>
            </>
          )}
        </p>
      </Card>

      <ClientPortfolio rows={rows} />
    </div>
  );
}
