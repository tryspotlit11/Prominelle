import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth";
import { listUserRecommendations } from "@/lib/recommendations";
import { getEntitlements } from "@/lib/entitlements";
import UsageMeter from "@/components/app/UsageMeter";
import FixPlaybook from "@/components/app/FixPlaybook";

export default async function FixPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const [recs, entitlements] = await Promise.all([
    listUserRecommendations(user.id, ["suggested", "todo", "done"]),
    getEntitlements(user.id),
  ]);

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">act / your next fix</p>
        <h1 className="mt-3 text-title-32 text-ink">Fix playbook</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          Each fix comes with a ready-to-use artefact — paste it, send it, or
          post it. When you mark a fix done, we freeze the measurement window
          and record what changes.
        </p>
      </Card>

      <UsageMeter entitlements={entitlements} />

      <FixPlaybook
        recommendations={recs}
        remaining={entitlements.fixes.remaining ?? null}
      />
    </div>
  );
}
