import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import GoalMoves from "@/components/app/moves/GoalMoves";
import { FactsCard, FactsCheckCard } from "@/components/app/moves/MovesView";
import { loadImprove } from "@/lib/moves/load";
import { defaultFacts } from "@/lib/moves/store";
import { isoWeek } from "@/lib/moves/sync";
import { goalOf } from "@/lib/moves/types";

export const metadata: Metadata = { title: "Facts" };
export const maxDuration = 60;

/* Improve · Facts — Promptwatch's Fact Check, short: your facts once,
   ChatGPT checked against them, every wrong claim a move with the fix
   for your page and an email to the source. Wrong facts are the fastest
   fix in the research (a corrected price shows in ~7 days). */
export default async function FactsPage() {
  const data = await loadImprove();
  if (!data) redirect("/auth/sign-in?next=/app/facts");
  const { moves, ctx, client, domain, brand } = data;
  const facts = ctx?.facts ?? defaultFacts(client);
  const mine = moves.filter((m) => goalOf(m) === "facts" && m.status !== "dismissed" && m.status !== "expired");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Facts"
        description={`Is ChatGPT right about ${brand}? Save your facts once. Spotlit checks ChatGPT against them every week, and each wrong claim becomes a fix.`}
      />
      <FactsCheckCard domain={domain} brand={brand} check={facts.check ?? null} job={facts.checkJob ?? null} moves={moves} />
      {mine.length > 0 && <GoalMoves moves={mine} week={isoWeek()} empty="" />}
      <FactsCard domain={domain} initial={facts} saved={ctx?.factsSaved ?? false} />
    </div>
  );
}
