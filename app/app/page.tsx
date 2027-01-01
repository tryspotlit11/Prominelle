import type { Metadata } from "next";
import PageHeader from "@/components/app/PageHeader";
import FirstScan from "@/components/app/overview/FirstScan";
import OverviewReport from "@/components/app/overview/OverviewReport";
import ShareReport from "@/components/app/overview/ShareReport";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { listPieces } from "@/lib/content/store";
import { pickIdeas, promptOptions } from "@/lib/content/options";
import { getSiteBlockers } from "@/lib/audit";
import { productNames } from "@/lib/audit/summary";
import { getShareForScan, sharePath } from "@/lib/share";
import { siteOrigin } from "@/lib/site-url";
import { findClient } from "@/lib/clients";
import { listMoves } from "@/lib/moves/store";
import { isoWeek, syncMoves } from "@/lib/moves/sync";
import { waitingCount, waitingItems } from "@/lib/moves/waiting";
import { TYPE_LABEL, type Move } from "@/lib/moves/types";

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
  const [pieces, site, shareToken] = user
    ? await Promise.all([
        listPieces(user.id, domain || undefined).catch(() => []),
        domain ? getSiteBlockers(user.id, domain).catch(() => null) : Promise.resolve(null),
        getShareForScan(user.id, report.latestId).catch(() => null),
      ])
    : [[], null, null];
  /* The next page to write: the best content idea not already started. */
  const covered = new Set(pieces.map((p) => p.promptKey));
  const idea = pickIdeas(promptOptions(report).filter((o) => !covered.has(o.key)), 1)[0];
  const next = idea ? { key: idea.key, question: idea.question, why: idea.why } : null;

  /* This week's moves (Improve · This week): picked once a week; the first
     visit of a week picks them if This week hasn't been opened yet. */
  let moves: Move[] = [];
  if (user && domain) {
    moves = await listMoves(user.id, domain).catch(() => []);
    if (!moves.some((m) => m.pickedWeek === isoWeek())) {
      const client = await findClient(user.id, domain).catch(() => null);
      if (client) moves = await syncMoves(user.id, client).catch(() => moves);
    }
  }
  const week = isoWeek();
  const weekMoves = moves
    .filter((m) => m.pickedWeek === week && (m.status === "new" || m.status === "in_progress"))
    .map((m) => ({ id: m.id, title: m.title, typeLabel: TYPE_LABEL[m.type], effortMin: m.effortMin }));
  const moveMarkers = moves.filter((m) => m.startedAt).map((m) => ({ date: m.startedAt!, label: m.title }));

  /* dev: the link points at this server, so it can be opened signed out */
  const origin = process.env.NODE_ENV === "production" ? siteOrigin() : "";
  const shareUrl = shareToken ? `${origin}${sharePath(shareToken)}` : null;

  return (
    <OverviewReport
      report={report}
      nextPage={next}
      blockedBy={productNames(site?.bots ?? [])}
      moves={weekMoves}
      waiting={waitingCount(waitingItems(moves, pieces))}
      moveMarkers={moveMarkers}
      headerActions={user ? <ShareReport key={report.latestId} scanId={report.latestId} initialUrl={shareUrl} /> : null}
    />
  );
}
