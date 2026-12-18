import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import GoalMoves from "@/components/app/moves/GoalMoves";
import { HubCard } from "@/components/app/moves/MovesView";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import { loadImprove } from "@/lib/moves/load";
import { listHubLogs } from "@/lib/moves/store";
import { isoWeek } from "@/lib/moves/sync";
import { goalOf } from "@/lib/moves/types";

export const metadata: Metadata = { title: "Get listed" };
export const maxDuration = 60;

/* Improve · Get listed — the strongest lever in the research (18 Dec):
   ChatGPT names brands it has already seen on other sites. Every move
   here is a page ChatGPT reads for your questions that names rivals and
   not you, a review profile, or the Business Hub. Each comes with the
   owner, an offer-first email and other ways to reach them; a page owned
   by a rival is flagged instead of pitched. */
export default async function ListedPage() {
  const data = await loadImprove();
  if (!data) redirect("/auth/sign-in?next=/app/listed");
  const { moves, ctx, domain, userId, brand } = data;
  const mine = moves.filter((m) => goalOf(m) === "elsewhere" && m.status !== "dismissed" && m.status !== "expired");
  const logs = domain ? await listHubLogs(userId, domain).catch(() => []) : [];
  const pages = new Set(mine.filter((m) => m.type === "cited_page").map((m) => m.evidence.page?.url)).size;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Get listed"
        description={`ChatGPT names brands it has already seen on other sites. These are the pages it reads for your questions that name rivals, not ${brand}. Each comes with the owner, an email draft and a follow-up.`}
      />
      {!ctx ? (
        <EmptyState title="Run your first scan" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
          The list comes from the pages ChatGPT really cites in your answers, so it needs one scan.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat n={pages} label="pages ChatGPT reads that skip you" />
            <Stat n={mine.filter((m) => m.status === "measuring").length} label="pitches out, being measured" />
            <Stat n={mine.filter((m) => m.verdict === "worked").length} label="earned a mention" good />
          </div>
          <GoalMoves
            moves={mine}
            week={isoWeek()}
            empty={`No list to get on yet. ChatGPT's cited pages for your questions either name ${brand} already or belong to rivals. The next scan looks again.`}
          />
          <HubCard domain={domain} logs={logs} />
          <p className="text-[12px] text-ink-muted">Spotlit drafts and finds contacts. It never sends emails, buys links or posts for you.</p>
        </>
      )}
    </div>
  );
}

function Stat({ n, label, good = false }: { n: number; label: string; good?: boolean }) {
  return (
    <div className="rounded-[14px] border border-white/[0.07] bg-white/[0.015] px-4 py-3">
      <p className={`numeric text-[22px] font-[550] ${good && n > 0 ? "text-[#4fd1a5]" : "text-ink"}`}>{n}</p>
      <p className="text-[12px] text-ink-muted">{label}</p>
    </div>
  );
}
