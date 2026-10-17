import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import BrandLogo from "@/components/app/report/BrandLogo";
import Card from "@/components/app/report/Card";
import Kpi from "@/components/app/report/Kpi";
import ThemeList, { AnalyzeSentiment } from "@/components/app/report/SentimentView";
import Verdict from "@/components/app/report/Verdict";
import TrendChart from "@/components/app/report/charts/TrendChart";
import { promptHref } from "@/components/app/report/format";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import { loadBrandReport } from "@/lib/brand-report";
import { buildSentiment } from "@/lib/sentiment-metrics";
import type { Polarity } from "@/lib/sentiment";

export const metadata: Metadata = { title: "Sentiment" };

const POL: Record<Polarity, { label: string; color: string; pill: string }> = {
  positive: { label: "Positive", color: "#4fd1a5", pill: "bg-[#4fd1a5]/[0.1] text-[#4fd1a5]" },
  mixed: { label: "Mixed", color: "#e0b25c", pill: "bg-[#e0b25c]/[0.1] text-[#e0b25c]" },
  negative: { label: "Negative", color: "#e05d5d", pill: "bg-danger/[0.1] text-danger" },
  neutral: { label: "Neutral", color: "rgb(255 255 255 / 0.3)", pill: "bg-white/[0.06] text-ink-secondary" },
};

/* Visibility · Sentiment — "When AI names me, does it speak well of me?"
   One score, the split, the trend, the THEMES behind it (negatives first,
   each with what to do), you vs rivals, and the prompts where AI is least
   kind. Being named is step one; being recommended warmly is the win. */
export default async function SentimentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const report = await loadBrandReport(await searchParams);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Sentiment" description="How AI talks about your brand when it names you." />
        <EmptyState
          title="No answers yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Run a scan first. We read every answer that names you and show how it talks about you.
        </EmptyState>
      </div>
    );
  }

  const { model } = report;
  const s = buildSentiment(model);
  const domain = model.you.domain ?? "";
  const pending = s.named - s.analysed;
  const score = s.score === null ? null : Math.round(s.score);
  const top = s.brands.find((b) => !b.isYou) ?? null;
  const negative = s.themes.filter((t) => t.polarity === "negative");
  const positive = s.themes.filter((t) => t.polarity === "positive");
  const split = (["positive", "mixed", "neutral", "negative"] as Polarity[]).filter((p) => s.counts[p] > 0);
  const trend = s.trend.filter((p) => p.score !== null);

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Sentiment" />

      <Verdict
        tone={score === null ? "mid" : score >= 65 ? "good" : score >= 45 ? "mid" : "bad"}
        badge={score === null ? "?" : String(score)}
        badgeSub="of 100"
        headline={
          s.named === 0 ? (
            <>AI doesn&apos;t name you yet, so there is nothing to read.</>
          ) : s.analysed === 0 ? (
            <>See how AI talks about you in the {s.named} answers that name you.</>
          ) : (
            <>
              AI speaks well of you in {s.counts.positive} of {s.analysed} answers.
            </>
          )
        }
        sub={
          s.analysed === 0 ? (
            <>We read each answer and pull out what it says about you, grouped into themes.</>
          ) : negative[0] ? (
            <>
              Watch out: &ldquo;{negative[0].theme}&rdquo; comes up negative {negative[0].negative}×. {positive[0] && <>Strongest: &ldquo;{positive[0].theme}&rdquo;.</>}
            </>
          ) : positive[0] ? (
            <>Nothing negative. AI praises you most for &ldquo;{positive[0].theme}&rdquo;.</>
          ) : (
            <>AI mostly lists you without saying much about you.</>
          )
        }
        action={domain && pending > 0 && s.named > 0 ? <AnalyzeSentiment domain={domain} again={s.analysed > 0} /> : undefined}
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Sentiment score"
          hint="How warmly the answers that name you talk about you, 0 to 100. 50 means you are only listed; above 65 reads as a recommendation."
          value={score}
          unit="of 100"
          spark={trend.length > 0 ? trend.map((p) => p.score!) : undefined}
        />
        <Kpi label="Positive answers" hint="Answers that name you and speak well of you." value={s.analysed ? s.counts.positive : null} unit={s.analysed ? `of ${s.analysed}` : undefined} />
        <Kpi
          label="Negative or mixed"
          hint="Answers that name you with a warning or a drawback. These are the ones to fix."
          value={s.analysed ? s.counts.negative + s.counts.mixed : null}
          unit={s.analysed ? `of ${s.analysed}` : undefined}
        />
        <Kpi
          label="Vs the best rival"
          hint="Your score against the best-scored rival in the same answers."
          value={score !== null && top ? Math.round(score - top.score) : null}
          prefix={score !== null && top && score - top.score > 0 ? "+" : ""}
          unit={top ? `pts vs ${top.name}` : "no rival scored yet"}
        />
      </div>

      {s.analysed > 0 && (
        <>
          <div className="rr-stagger grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <Card id="sentiment-trend" title="Sentiment over time" hint="Your sentiment score, scan by scan." bodyClassName="pt-3">
              {trend.length > 0 ? (
                <TrendChart
                  unit="Sentiment score"
                  dates={trend.map((p) => p.date)}
                  series={[{ name: model.you.name, domain: model.you.domain, isYou: true, color: "#ecd08c", values: trend.map((p) => Math.round(p.score!)) }]}
                />
              ) : (
                <p className="px-5 pb-6 text-body-13 text-ink-muted sm:px-6">The trend appears after the next analysed scan.</p>
              )}
            </Card>

            <Card id="sentiment-split" title="How answers talk about you" bodyClassName="px-5 pb-5 sm:px-6">
              <div aria-hidden className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-white/[0.04]">
                {split.map((p, i) => (
                  <span key={p} className="rr-grow-x h-full" style={{ width: `${(s.counts[p] / s.analysed) * 100}%`, background: POL[p].color, ["--d" as string]: `${120 + i * 80}ms` }} />
                ))}
              </div>
              <ul className="mt-4 flex flex-col gap-2">
                {(["positive", "mixed", "neutral", "negative"] as Polarity[]).map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-body-13">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: POL[p].color }} />
                    <span className="flex-1 text-ink-secondary">{POL[p].label}</span>
                    <span className="numeric text-ink">{s.counts[p]}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] text-ink-muted">
                {s.analysed} of {s.named} answers that name you analysed.
              </p>
            </Card>
          </div>

          <Card
            id="themes"
            title="What AI says about you"
            hint="Every phrase the answers used about you, grouped into themes. Open a theme to see the words and the prompts. Negative themes come with what to do."
            description="Grouped into themes, so one idea counts once."
          >
            {s.themes.length ? <ThemeList themes={s.themes} /> : <p className="px-5 pb-6 text-body-13 text-ink-muted sm:px-6">The answers list you without describing you yet.</p>}
          </Card>

          <div className="rr-stagger grid gap-4 xl:grid-cols-2">
            <Card id="vs-rivals" title="You vs rivals" hint="Mean sentiment score of each brand, read from the same answers. Rivals need at least two scored answers." bodyClassName="pb-2">
              <ol>
                {s.brands.slice(0, 8).map((b) => (
                  <li key={b.name} className={`flex items-center gap-3 border-t border-white/[0.06] px-5 py-2.5 sm:px-6 ${b.isYou ? "bg-spot/[0.05]" : ""}`}>
                    <BrandLogo name={b.name} domain={b.domain} size={20} you={b.isYou} />
                    <span className={`w-36 truncate text-body-13 ${b.isYou ? "font-[550] text-ink" : "text-ink-secondary"}`}>{b.isYou ? `${b.name} (you)` : b.name}</span>
                    <span aria-hidden className="block h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <span className="rr-grow-x block h-full rounded-full" style={{ width: `${b.score}%`, background: b.isYou ? "#ecd08c" : "rgb(255 255 255 / 0.35)" }} />
                    </span>
                    <span className="numeric w-8 text-right text-body-13 text-ink">{Math.round(b.score)}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card id="by-prompt" title="Where AI is least kind" hint="Your sentiment per prompt, lowest first. Open one to read the answers." bodyClassName="pb-2">
              <ol>
                {s.prompts.slice(0, 8).map((p) => (
                  <li key={p.key} className="border-t border-white/[0.06]">
                    <Link href={promptHref(p.key)} className="flex items-center gap-3 px-5 py-2.5 transition-colors duration-150 hover:bg-white/[0.025] sm:px-6">
                      <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{p.question}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-[550] ${POL[p.polarity].pill}`}>{POL[p.polarity].label}</span>
                      <span className="numeric w-8 text-right text-body-13 text-ink-secondary">{Math.round(p.score)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
