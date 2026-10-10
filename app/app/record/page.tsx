import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { listUserRecommendations } from "@/lib/recommendations";
import { getScan } from "@/lib/store";
import OutcomeRecord from "@/components/app/OutcomeRecord";

export const metadata: Metadata = { title: "Fix results" };

/* Results — "What changed after my fixes?" For the brand every page shows
   (lib/focus-brand.ts), so one brand's record never mixes with another's. */
export default async function RecordPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [all, focus] = await Promise.all([listUserRecommendations(user.id, ["done"]), getFocusBrand()]);
  const completed = focus?.domain ? all.filter((r) => r.domain === focus.domain) : all;

  const entries = await Promise.all(
    completed.map(async (rec) => {
      const [beforeScan, afterScan] = await Promise.all([
        rec.scanIdBefore ? getScan(rec.scanIdBefore) : null,
        rec.scanIdAfter ? getScan(rec.scanIdAfter) : null,
      ]);
      return { recommendation: rec, beforeScan, afterScan };
    }),
  );

  const brand = focus?.client?.brandName || focus?.client?.displayName || focus?.domain;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fix results"
        description={`${brand ? `For ${brand}. ` : ""}A before-and-after record for every fix you've marked done. We record what changed; we don't claim what caused it.`}
      />
      <OutcomeRecord entries={entries} />
    </div>
  );
}
