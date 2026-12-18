import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import Card from "@/components/app/report/Card";
import { ScoreRing, StagePill } from "@/components/app/content/shared";
import { BTN_PRIMARY, BTN_SECONDARY, EmptyState, Tag, formatDate } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import Favicon from "@/components/home/Favicon";
import { scoreContent } from "@/lib/content/checks";
import { pickIdeas, promptOptions } from "@/lib/content/options";
import { pageProof } from "@/lib/content/proof";
import { listPieces } from "@/lib/content/store";
import { FORMAT_LABEL } from "@/lib/content/types";
import { getEntitlements } from "@/lib/entitlements";
import GoalMoves from "@/components/app/moves/GoalMoves";
import { loadImprove } from "@/lib/moves/load";
import { isoWeek } from "@/lib/moves/sync";
import { goalOf } from "@/lib/moves/types";

export const metadata: Metadata = { title: "Content" };

/* Improve · Content — pages written to win one tracked question each.
   Two things on one screen: the questions most worth a page right now
   (ChatGPT names rivals there, not you), and your pages with how ready
   they are for AI and, once published, whether ChatGPT now names you. */
export default async function ContentPage() {
  const [report, user] = await Promise.all([loadBrandReport(), getCurrentUser()]);

  if (!report || !user) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Content" description="Pages written to win the questions ChatGPT answers about your category." />
        <EmptyState
          title="Run a scan first"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Content is written from ChatGPT&apos;s real answers to your questions, so it needs one scan.
        </EmptyState>
      </div>
    );
  }

  const domain = report.model.you.domain ?? "";
  const [pieces, ent, improve] = await Promise.all([listPieces(user.id, domain || undefined), getEntitlements(user.id), loadImprove().catch(() => null)]);
  const pageMoves = (improve?.moves ?? []).filter((m) => goalOf(m) === "own" && m.status !== "dismissed" && m.status !== "expired");
  const covered = new Set(pieces.map((p) => p.promptKey));
  const ideas = pickIdeas(promptOptions(report).filter((o) => !covered.has(o.key)), 4);
  const left = ent.content.remaining;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Content"
        description="Answer pages, page refreshes and LinkedIn articles, written from ChatGPT's real answers to win one question each. Send one to your site as a draft, publish it, and every scan shows whether ChatGPT starts naming you."
        actions={
          <>
            <Link href="/app/content/new?mode=optimize" className={BTN_SECONDARY}>
              Improve a page
            </Link>
            <Link href="/app/content/new" className={BTN_PRIMARY}>
              New page
            </Link>
          </>
        }
      />

      {pageMoves.length > 0 && (
        <section aria-label="Page moves" className="flex flex-col gap-3">
          <div>
            <h2 className="text-[15px] font-[550] text-ink">Page moves from your answers</h2>
            <p className="text-body-13 text-ink-muted">Improve a page ChatGPT already reads, or write the answer page it is missing. Each one opens with the evidence and a ready draft.</p>
          </div>
          <GoalMoves moves={pageMoves} week={isoWeek()} empty="" max={6} />
        </section>
      )}

      {ideas.length > 0 && (
        <Card
          id="ideas"
          title="Write for these questions first"
          hint="Your tracked questions where a page helps most: ChatGPT names rivals but not you, or names you only sometimes."
          description="Where a page helps most, based on your latest answers."
        >
          <ul className="flex flex-col pb-2">
            {ideas.map((o) => (
              <li key={o.key} className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-body-15 text-ink">
                    {o.question}
                    {o.rivals.some((r) => r.domain) && (
                      <span className="hidden shrink-0 items-center -space-x-1 sm:inline-flex" title={`ChatGPT names ${o.rivals.map((r) => r.name).join(", ")}`}>
                        {o.rivals
                          .filter((r) => r.domain)
                          .slice(0, 4)
                          .map((r) => (
                            <span key={r.name} className="rounded-[5px] ring-2 ring-bg">
                              <Favicon domain={r.domain!} size={16} />
                            </span>
                          ))}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-muted">
                    <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${o.namedNow ? "bg-accent" : "bg-danger"}`} />
                    {o.why}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Tag>{FORMAT_LABEL[o.format]}</Tag>
                  <Link href={`/app/content/new?prompt=${encodeURIComponent(o.key)}`} className={BTN_SECONDARY}>
                    Write
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card
        id="pages"
        title="Your pages"
        hint="Content score: how likely ChatGPT is to quote the page (AI-readiness checks plus coverage of what the pages it cites cover). Result: after you publish, how often ChatGPT names you for the question."
        description={
          left === null ? "Unlimited pages on your plan." : `${left} of ${ent.content.limit} new ${ent.content.limit === 1 ? "page" : "pages"} left this month.`
        }
      >
        {pieces.length === 0 ? (
          <div className="px-5 pb-6 pt-2 text-body-13 text-ink-muted sm:px-6">
            No pages yet. Pick a question above, or start a{" "}
            <Link href="/app/content/new" className="text-accent hover:underline">
              new page
            </Link>
            .
          </div>
        ) : (
          <ul className="flex flex-col pb-2">
            {pieces.map((p) => {
              const score =
                p.stage === "ready" && p.body
                  ? scoreContent({ title: p.title ?? "", body: p.body, prompt: p.prompt, format: p.format, settings: p.settings, research: p.research }).score
                  : null;
              const proof = p.status === "published" && p.settings.verifiedLiveAt ? pageProof(p, report.history) : null;
              /* the page's first image is its card; else its type on our ground */
              const cover = p.body?.match(/!\[[^\]]*\]\((https:\/\/[^)\s]+)/)?.[1] ?? null;
              const learned = [...new Set((p.research?.baselines ?? []).filter((b) => b.selected).map((b) => b.domain))].slice(0, 4);
              return (
                <li key={p.id} className="border-t border-white/[0.06]">
                  <Link
                    href={`/app/content/${p.id}`}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <span className="relative hidden h-[52px] w-[84px] shrink-0 overflow-hidden rounded-[10px] border border-white/[0.08] bg-[radial-gradient(120%_90%_at_85%_0%,#2a2414_0%,#121212_50%,#0b0b0b_100%)] sm:block">
                        {cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full flex-col justify-between p-2">
                            <span className="text-[8px] font-[600] tracking-[0.14em] text-spot uppercase">{p.mode === "optimize" ? "Improve" : FORMAT_LABEL[p.format]}</span>
                            <span className="flex flex-col gap-1">
                              <span className="h-[3px] w-4/5 rounded-full bg-white/25" />
                              <span className="h-[3px] w-1/2 rounded-full bg-white/12" />
                            </span>
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-15 font-[500] text-ink">{p.title || p.prompt}</span>
                        <span className="mt-1 flex min-w-0 items-center gap-2 text-[12px] text-ink-muted">
                          <span className="truncate">
                            {p.mode === "optimize" ? "Improving a page · " : ""}Wins “{p.prompt}”
                          </span>
                          {learned.length > 0 && (
                            <span className="hidden shrink-0 items-center -space-x-1 md:inline-flex" title={`Learned from ${learned.join(", ")}`}>
                              {learned.map((d) => (
                                <span key={d} className="rounded-[5px] ring-2 ring-bg">
                                  <Favicon domain={d} size={14} />
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                      </span>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
                      <Tag>{FORMAT_LABEL[p.format]}</Tag>
                      <StagePill piece={p} />
                      <span className="w-40 text-[12px] text-ink-muted">
                        {proof
                          ? proof.after.runs
                            ? `Named in ${proof.after.named} of ${proof.after.runs} answers since`
                            : "Checked in the next scan"
                          : `Updated ${formatDate(p.updatedAt)}`}
                      </span>
                      {score !== null ? <ScoreRing score={score} size={38} /> : <span className="w-[38px]" />}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
