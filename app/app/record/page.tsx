import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import ResultsView from "@/components/app/results/ResultsView";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { loadResults } from "@/lib/results";
import MoveReceipts from "@/components/app/moves/MoveReceipts";
import { listMoves } from "@/lib/moves/store";

export const metadata: Metadata = { title: "Results" };

/* Improve · Results — "Did the pages I published work?" Fed by Content:
   every live page against the one question it was written to win. For the
   brand every page shows (lib/focus-brand.ts). */
export default async function ResultsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const focus = await getFocusBrand();
  const domain = focus?.domain ?? "";
  const brand = focus?.client?.brandName || focus?.client?.displayName || focus?.domain || null;
  const report = domain ? await loadResults(user.id, domain) : { live: [], ready: [], totals: { live: 0, working: 0, waiting: 0, citedPage: 0 } };

  const moves = domain ? await listMoves(user.id, domain).catch(() => []) : [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Results"
        description="Before and after for every move you make and every page you publish: does ChatGPT now name you for those questions?"
      />
      <MoveReceipts moves={moves} />
      <ResultsView report={report} brand={brand} />
    </div>
  );
}
