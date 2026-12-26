import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import ResultsView from "@/components/app/results/ResultsView";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { loadResults } from "@/lib/results";
import MoveReceipts from "@/components/app/moves/MoveReceipts";
import { HubCard, LibraryCard } from "@/components/app/moves/Logs";
import { LIBRARY_MIN, loadLibrary } from "@/lib/moves/library";
import { listHubLogs, listMoves } from "@/lib/moves/store";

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

  const [moves, library, hubLogs] = await Promise.all([
    domain ? listMoves(user.id, domain).catch(() => []) : [],
    loadLibrary(),
    domain ? listHubLogs(user.id, domain).catch(() => []) : [],
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Results"
        description="Did it work? Before and after for everything you did and every page you published."
      />
      <MoveReceipts moves={moves} />
      <ResultsView report={report} brand={brand} />
      {library.some((l) => l.measured > 0) && <LibraryCard rows={library} min={LIBRARY_MIN} />}
      {domain && <HubCard domain={domain} logs={hubLogs} />}
    </div>
  );
}
