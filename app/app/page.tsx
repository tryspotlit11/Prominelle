import type { Metadata } from "next";
import PageHeader from "@/components/app/PageHeader";
import FirstScan from "@/components/app/overview/FirstScan";
import OverviewReport from "@/components/app/overview/OverviewReport";
import { nextFix, worklistContext } from "@/lib/worklist";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { listRecommendations } from "@/lib/recommendations";
import { getSiteBlockers } from "@/lib/audit";
import { productNames } from "@/lib/audit/summary";

export const metadata: Metadata = { title: "Overview" };

/* Visibility · Overview — "Does AI recommend me?"
   Answer first (verdict), then the proof (headline numbers with your
   place, the trend, the ranking, the AI Radar, the answers themselves),
   then the next step. Detail lives on Prompts, Sources and Competitors;
   this page stays one screen of decisions. */
export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [report, user] = await Promise.all([loadBrandReport(await searchParams), getCurrentUser()]);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Overview" description="Where a brand stands in AI answers, and the one fix to do next." />
        <FirstScan />
      </div>
    );
  }

  const domain = report.model.you.domain ?? "";
  const [recs, site] = user
    ? await Promise.all([
        listRecommendations(user.id, domain, ["todo", "suggested"]).catch(() => []),
        domain ? getSiteBlockers(user.id, domain).catch(() => null) : Promise.resolve(null),
      ])
    : [[], null];
  const rec = nextFix(recs, worklistContext(report.model.domains));

  return <OverviewReport report={report} rec={rec} blockedBy={productNames(site?.bots ?? [])} />;
}
