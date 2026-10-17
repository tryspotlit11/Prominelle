import type { Metadata } from "next";
import PageHeader from "@/components/app/PageHeader";
import FirstScan from "@/components/app/overview/FirstScan";
import OverviewReport from "@/components/app/overview/OverviewReport";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { listPieces } from "@/lib/content/store";
import { pickIdeas, promptOptions } from "@/lib/content/options";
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
        <PageHeader title="Overview" description="Where a brand stands in AI answers, and the one page to write next." />
        <FirstScan />
      </div>
    );
  }

  const domain = report.model.you.domain ?? "";
  const [pieces, site] = user
    ? await Promise.all([
        listPieces(user.id, domain || undefined).catch(() => []),
        domain ? getSiteBlockers(user.id, domain).catch(() => null) : Promise.resolve(null),
      ])
    : [[], null];
  /* The next page to write: the best content idea not already started. */
  const covered = new Set(pieces.map((p) => p.promptKey));
  const idea = pickIdeas(promptOptions(report).filter((o) => !covered.has(o.key)), 1)[0];
  const next = idea ? { key: idea.key, question: idea.question, why: idea.why } : null;

  return <OverviewReport report={report} nextPage={next} blockedBy={productNames(site?.bots ?? [])} />;
}
