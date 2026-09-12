import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth";
import { listUserRecommendations } from "@/lib/recommendations";
import { getScan } from "@/lib/store";
import OutcomeRecord from "@/components/app/OutcomeRecord";

export default async function RecordPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const completed = await listUserRecommendations(user.id, ["done"]);

  const entries = await Promise.all(
    completed.map(async (rec) => {
      const [beforeScan, afterScan] = await Promise.all([
        rec.scanIdBefore ? getScan(rec.scanIdBefore) : null,
        rec.scanIdAfter ? getScan(rec.scanIdAfter) : null,
      ]);
      return { recommendation: rec, beforeScan, afterScan };
    }),
  );

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">record / what changed after</p>
        <h1 className="mt-3 text-title-32 text-ink">Outcome record</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          Every fix you complete gets a before/after record. We show the score,
          mention rate, and run-to-run spread — and whether the change fell
          inside or outside the variation we measured.
        </p>
        <p className="mt-2 text-body-13 text-ink-faint">
          We record what changed. We don&apos;t claim what caused it.
        </p>
      </Card>

      <OutcomeRecord entries={entries} />
    </div>
  );
}
