import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import FanOutView, { RunPredictions, type FanOutGroup } from "@/components/app/report/FanOutView";
import Kpi from "@/components/app/report/Kpi";
import Verdict from "@/components/app/report/Verdict";
import { ago } from "@/components/app/report/format";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { getAuditSiteByDomain } from "@/lib/audit";
import { loadBrandReport } from "@/lib/brand-report";
import { listPromptFanOuts, normQuestion } from "@/lib/fan-outs";

export const metadata: Metadata = { title: "AI searches" };

/* Visibility · Fan-outs — "What does AI search behind each question, and
   do I have a page for it?" Predicted searches per tracked prompt, each
   checked against the brand's own pages. A search with no page is content
   to write. Labelled "predicted" everywhere until real-app data exists. */
export default async function FanOutsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [report, user] = await Promise.all([loadBrandReport(await searchParams), getCurrentUser()]);

  if (!report || !user) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="AI searches" description="The searches AI runs (fan-outs) behind your buyers' questions, and whether your site has a page for each." />
        <EmptyState
          title="No prompts yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Run a scan first. Its buyer questions are what we predict searches for.
        </EmptyState>
      </div>
    );
  }

  const { model } = report;
  const domain = model.you.domain ?? "";
  const site = domain ? await getAuditSiteByDomain(user.id, domain) : null;
  const saved = site ? await listPromptFanOuts(site.id) : [];
  const byQuestion = new Map(saved.map((f) => [normQuestion(f.question), f]));

  const groups: FanOutGroup[] = model.prompts.map((p) => {
    const f = byQuestion.get(normQuestion(p.question));
    return { key: p.key, question: p.question, kind: p.kind, named: p.history[0]?.youNamed ?? false, searches: f ? f.searches : null };
  });
  const mapped = groups.filter((g) => g.searches && g.searches.length);
  const all = mapped.flatMap((g) => g.searches!);
  const covered = all.filter((q) => !q.isGap).length;
  const gaps = all.length - covered;
  const newest = saved.reduce<string | null>((m, f) => (!m || f.createdAt > m ? f.createdAt : m), null);
  /* The gap behind a prompt AI already misses you on comes first. */
  const firstGap =
    mapped.filter((g) => !g.named).flatMap((g) => g.searches!.filter((q) => q.isGap))[0] ??
    all.find((q) => q.isGap) ??
    null;

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="AI searches" showKinds />

      <Verdict
        tone={all.length === 0 ? "mid" : covered / all.length >= 0.6 ? "good" : covered / all.length >= 0.3 ? "mid" : "bad"}
        badge={all.length ? `${covered}/${all.length}` : "?"}
        badgeSub={all.length ? "covered" : "searches"}
        headline={
          all.length === 0 ? (
            <>See the searches AI runs before it answers your buyers.</>
          ) : (
            <>
              Your pages we checked answer {covered} of {all.length} predicted searches.
            </>
          )
        }
        sub={
          all.length === 0 ? (
            <>Each question turns into several hidden web searches. We predict them for your prompts and check which ones your site answers.</>
          ) : firstGap ? (
            <>
              {/* we read your homepage + up to 10 pages from the site check, not the whole site */}
              We check your homepage and up to 10 key pages, so a big site may already cover more. Start with &ldquo;{firstGap.query}&rdquo;.
            </>
          ) : (
            <>Every predicted search has a page on your site.</>
          )
        }
        action={domain ? <RunPredictions domain={domain} again={all.length > 0} /> : undefined}
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Predicted searches"
          hint="Searches an AI assistant would likely run before answering your prompts, predicted by AI from each prompt. Not captured from ChatGPT; real captured searches come with multi-engine tracking."
          value={all.length || null}
          unit={all.length ? `for ${mapped.length} prompts` : "not predicted yet"}
        />
        <Kpi label="Have a page" hint="Predicted searches that one of your own pages already answers (title, main heading or description match)." value={all.length ? covered : null} unit={all.length ? `of ${all.length}` : undefined} />
        <Kpi label="No page yet" hint="Predicted searches no page on your site answers. Each is a page or section to write." value={all.length ? gaps : null} />
        <Kpi
          label="Prompts covered"
          hint="Tracked prompts with predicted searches. Predict again after you add prompts or publish new pages."
          value={mapped.length}
          unit={`of ${model.promptCount}`}
          foot={<>Last predicted {newest ? ago(newest) : "never"}</>}
        />
      </div>

      <FanOutView groups={groups} />
    </div>
  );
}
