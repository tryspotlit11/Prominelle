import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { getFocusBrand } from "@/lib/focus-brand";
import { listUserRecommendations } from "@/lib/recommendations";
import { getEntitlements } from "@/lib/entitlements";
import { cleanWorklist, impactLabel, impactOf, worklistContext } from "@/lib/worklist";
import UsageMeter from "@/components/app/UsageMeter";
import FixPlaybook from "@/components/app/FixPlaybook";

export const metadata: Metadata = { title: "Recommendations" };

/* Fixes — "What should I change next?" One brand (the one every page
   shows), one clean list: repeats merged, rivals' own sites dropped, and
   the highest-impact fix first (lib/worklist.ts). */
export default async function FixPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [recs, entitlements, focus, report] = await Promise.all([
    listUserRecommendations(user.id, ["suggested", "todo", "done"]),
    getEntitlements(user.id),
    getFocusBrand(),
    loadBrandReport(),
  ]);

  const domain = focus?.domain ?? null;
  const ctx = worklistContext(report?.model.domains ?? []);
  const list = cleanWorklist(domain ? recs.filter((r) => r.domain === domain) : recs, ctx);
  const impacts = Object.fromEntries(list.map((r) => [r.id, impactLabel(impactOf(r, ctx))]));
  const brand = report?.model.you.name ?? domain;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Recommendations"
        description={`${brand ? `For ${brand}. ` : ""}The changes most likely to get you named in AI answers, highest impact first. Each one comes with a ready-to-use draft.`}
      />

      <FixPlaybook recommendations={list} remaining={entitlements.fixes.remaining ?? null} impacts={impacts} />

      <section aria-labelledby="fix-usage-heading" className="flex flex-col gap-3">
        <h2 id="fix-usage-heading" className="text-body-15 font-[550] text-ink">
          Plan usage
        </h2>
        <UsageMeter entitlements={entitlements} />
      </section>
    </div>
  );
}
