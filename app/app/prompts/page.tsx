import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import Kpi from "@/components/app/report/Kpi";
import PromptsView from "@/components/app/report/PromptsView";
import TopicsNav from "@/components/app/report/TopicsNav";
import Verdict from "@/components/app/report/Verdict";
import Card from "@/components/app/report/Card";
import TrendChart from "@/components/app/report/charts/TrendChart";
import { colorMap } from "@/components/app/report/palette";
import { promptHref } from "@/components/app/report/format";
import { toPromptRow } from "@/components/app/report/rows";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import PromptResearch from "@/components/app/report/PromptResearch";
import { loadBrandReport } from "@/lib/brand-report";
import { getFocusBrand } from "@/lib/focus-brand";
import { trackedSet } from "@/lib/tracking";

export const metadata: Metadata = { title: "Prompts" };

/* Visibility · Prompts — "Which questions do I win, and which do I lose?"
   Topics on the left (Peec), the prompt list with who wins each one
   (RadarKit's ranking strip), and a full page per prompt. */
export default async function PromptsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  /* Old links opened a drawer (?open=key); the prompt has its own page now. */
  if (typeof params.open === "string") redirect(promptHref(params.open));

  const [report, focus] = await Promise.all([loadBrandReport(params), getFocusBrand()]);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Prompts" description="The buyer questions your customers ask AI, and which brands the answers name." />
        <EmptyState
          title="No prompts yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Each scan asks AI the buying questions your customers ask. They show
          up here with every answer and every brand it named.
        </EmptyState>
      </div>
    );
  }

  const { model } = report;
  const you = model.brands.find((b) => b.isYou)!;
  const buying = model.prompts.filter((p) => p.kind !== "Your brand");
  const namedBuying = buying.filter((p) => p.named > 0).length;
  const missing = model.prompts.filter((p) => p.named === 0);
  const named = model.promptCount - missing.length;

  /* Who takes the prompts you miss. */
  const takers = new Map<string, number>();
  for (const p of missing) for (const c of p.competitors) takers.set(c.name, (takers.get(c.name) ?? 0) + 1);
  const taker = [...takers.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const weakest = [...model.prompts].filter((p) => p.named > 0).sort((a, b) => a.coverage - b.coverage)[0];
  const topic = model.filters.kind === "all" ? "" : ` about ${model.filters.kind.toLowerCase()}`;

  const client = model.you.domain && focus?.client?.domain === model.you.domain ? focus.client : null;
  const tracked = client ? await trackedSet(client).catch(() => null) : null;

  const rows = model.prompts.map((p) => toPromptRow(p, model.you.name));

  /* You and the five brands named most for these questions, scan by scan.
     Follows the topic picked on the left. */
  const lines = [you, ...model.brands.filter((b) => !b.isYou).slice(0, 5)];
  const lineColors = colorMap(lines.map((b) => b.name));
  const range = typeof params.range === "string" ? params.range : null;

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Prompts" showKinds={false} />

      <Verdict
        tone={missing.length === 0 ? "good" : named / Math.max(1, model.promptCount) >= 0.5 ? "mid" : "bad"}
        badge={`${named}/${model.promptCount}`}
        badgeSub="prompts"
        headline={
          missing.length === 0 ? (
            <>AI names you in every question{topic}.</>
          ) : (
            <>
              AI names you in {named} of {model.promptCount} questions{topic}.
            </>
          )
        }
        sub={
          missing.length === 0 ? (
            weakest && weakest.coverage < 100 ? (
              <>
                Weakest: &ldquo;{weakest.question}&rdquo; at {Math.round(weakest.coverage)}%.
              </>
            ) : (
              <>Every answer names you. Keep it that way with weekly checks.</>
            )
          ) : (
            <>
              {missing.length === 1 ? "One question goes" : `${missing.length} questions go`} to others
              {taker ? <>, mostly {taker}</> : null}. Start with &ldquo;{missing[0].question}&rdquo;.
            </>
          )
        }
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Prompts tracked"
          hint="Buyer questions this report asks AI. We write them from your website, so they match how your customers search, and keep them fixed so scans compare fairly."
          value={model.promptCount}
          unit={`· ${model.answers} answers`}
        />
        <Kpi
          label="Buying questions naming you"
          hint="Questions that ask for a recommendation without naming any brand: the real test. A question about your brand by name is much easier."
          value={namedBuying}
          unit={`of ${buying.length}`}
        />
        <Kpi
          label="Blind spots"
          hint="Prompts where no answer named you. These are the conversations your buyers have without you in them."
          value={missing.length}
          unit={`of ${model.promptCount}`}
        />
        <Kpi
          label="Average position"
          hint="Your average place when an answer ranks brands. Lower is better; #1 reads as the top recommendation."
          value={you.avgPosition === null ? null : Math.round(you.avgPosition * 10) / 10}
          decimals={1}
          prefix="#"
        />
      </div>

      <Card
        id="prompts-trend"
        title={model.filters.kind === "all" ? "Visibility over time" : "Visibility over time: " + model.filters.kind}
        hint="For the questions shown below, the share of answers that named each brand, scan by scan. Pick a topic on the left to narrow it."
        bodyClassName="pt-3"
      >
        <TrendChart
          dates={model.trend.map((p) => p.date)}
          series={lines.map((b) => ({
            name: b.name,
            domain: b.domain,
            isYou: b.isYou,
            color: lineColors[b.name],
            values: model.trend.map((p) => p.values[b.name] ?? 0),
          }))}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <TopicsNav byKind={model.byKind} active={model.filters.kind} you={model.you.name} range={range} />
        <PromptsView prompts={rows} brands={model.brands.map(({ name, domain, isYou }) => ({ name, domain, isYou }))} you={model.you} tracking={client && tracked ? { domain: client.domain, questions: tracked.questions.map(({ question, locked }) => ({ question, locked })) } : undefined} />
      </div>

      {client && tracked && (
        <PromptResearch domain={client.domain} brand={model.you.name} pending={tracked.pending} used={tracked.used} limit={tracked.limit} />
      )}
    </div>
  );
}
