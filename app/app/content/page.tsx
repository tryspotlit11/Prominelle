import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import Card from "@/components/app/report/Card";
import { ScoreRing, StagePill } from "@/components/app/content/shared";
import { BTN_PRIMARY, BTN_SECONDARY, EmptyState, LINK, formatDate } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import Favicon from "@/components/home/Favicon";
import { scoreContent } from "@/lib/content/checks";
import { pickIdeas, promptOptions } from "@/lib/content/options";
import { pageProof } from "@/lib/content/proof";
import { listPieces } from "@/lib/content/store";
import { FORMAT_LABEL } from "@/lib/content/types";
import { getEntitlements } from "@/lib/entitlements";
import PackList from "@/components/app/packs/PackList";
import { loadPacks } from "@/lib/packs/build";
import { listVersions } from "@/lib/packs/store";
import { actionLabel, contentHref, isPageEdit } from "@/lib/moves/links";
import WriteButton from "@/components/app/content/WriteButton";
import { loadImprove } from "@/lib/moves/load";
import { goalOf } from "@/lib/moves/types";

export const metadata: Metadata = { title: "Content" };

/* Improve · Content — two lists (23 Dec): what to write next (one list,
   made of the page recommendations, filled up with the tracked questions
   where AI names others), then your pages with where each one stands. */
export default async function ContentPage() {
  const [report, user] = await Promise.all([loadBrandReport(), getCurrentUser()]);

  if (!report || !user) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Content" description="AI writes the page. You check it and publish." />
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
  const [pieces, ent, improve, packs, versions] = await Promise.all([
    listPieces(user.id, domain || undefined),
    getEntitlements(user.id),
    loadImprove().catch(() => null),
    loadPacks(report).catch(() => []),
    listVersions(user.id, domain).catch(() => []),
  ]);
  const covered = new Set(pieces.map((p) => p.promptKey));
  const started = new Set(pieces.map((p) => p.settings.moveId).filter(Boolean));
  const options = promptOptions(report);
  const open = (improve?.moves ?? [])
    .filter((m) => goalOf(m) === "own" && (m.status === "new" || m.status === "in_progress") && !started.has(m.id))
    .filter((m) => isPageEdit(m) || !covered.has(m.evidence.targets[0]?.key ?? ""))
    .sort((a, b) => b.score - a.score);
  const inMoves = new Set(open.map((m) => m.evidence.targets[0]?.key));
  const next: { id: string; title: string; why: string; button: string; href: string; rivals: { name: string; domain?: string | null }[] }[] = [
    ...open.map((m) => ({
      id: m.id,
      title: m.title,
      why: m.why,
      button: actionLabel(m),
      href: isPageEdit(m) ? `/app/moves/${m.id}` : (contentHref(m) ?? `/app/moves/${m.id}`),
      rivals: m.evidence.rivals,
    })),
    ...pickIdeas(options.filter((o) => !covered.has(o.key) && !inMoves.has(o.key)), 4).map((o) => ({
      id: o.key,
      title: `Write a page for “${o.question}”`,
      why: o.why,
      button: "Write article",
      href: `/app/content/new?prompt=${encodeURIComponent(o.key)}`,
      rivals: o.rivals,
    })),
  ].slice(0, 4);
  const left = ent.content.remaining;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Content"
        description="Pages that answer the questions where AI names others. AI writes them, you check and publish."
        actions={
          <>
            <Link href="/app/content/new?mode=optimize" className={BTN_SECONDARY}>
              Improve a page
            </Link>
            <Link href="/app/content/new" className={next.length > 0 ? BTN_SECONDARY : BTN_PRIMARY}>
              New page
            </Link>
          </>
        }
      />

      <PackList packs={packs} versions={versions} pieces={pieces} />

      {next.length > 0 && (
        <section aria-labelledby="next-title" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="next-title" className="text-[15px] font-[550] text-ink">Single pages</h2>
            {open.length > next.length && <Link href="/app/moves?tab=content" className={`text-body-13 ${LINK}`}>See all {open.length}</Link>}
          </div>
          <ul className="overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.012]">
            {next.map((n, i) => (
              <li key={n.id} className={`flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-5 ${i === 0 ? "bg-white/[0.02]" : ""}`}>
                <div className="min-w-0 flex-1">
                  {i === 0 && <span className="mb-1.5 inline-block rounded-full bg-spot/15 px-2 py-px text-[11px] font-[550] text-spot">Start here</span>}
                  <p className="text-body-15 font-[500] text-ink">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-body-13 text-ink-muted">{n.why}</p>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-4">
                  <span className="flex items-center -space-x-1" title={`AI names ${n.rivals.map((r) => r.name).join(", ")}`}>
                    {n.rivals.filter((r) => r.domain).slice(0, 3).map((r) => (
                      <span key={r.name} className="rounded-[5px] ring-2 ring-bg">
                        <Favicon domain={r.domain!} size={16} />
                      </span>
                    ))}
                  </span>
                  <WriteButton href={n.href} label={n.button} about={n.title} className={i === 0 ? BTN_PRIMARY : BTN_SECONDARY} />
                </div>
              </li>
            ))}
          </ul>
        </section>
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
            No pages yet. Start with the first one above.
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
                            {p.mode === "optimize" ? "Improved page" : FORMAT_LABEL[p.format]} · “{p.prompt}”
                          </span>
                        </span>
                      </span>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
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
