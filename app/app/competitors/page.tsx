import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import BrandLogo from "@/components/app/report/BrandLogo";
import Card from "@/components/app/report/Card";
import Kpi from "@/components/app/report/Kpi";
import CompareTable, { compareRows } from "@/components/app/report/CompareTable";
import Verdict from "@/components/app/report/Verdict";
import VisibilityIndex from "@/components/app/report/charts/VisibilityIndex";
import VisibilityRadar from "@/components/app/report/charts/VisibilityRadar";
import { pct, promptHref } from "@/components/app/report/format";
import { SERIES_OTHER, colorMap } from "@/components/app/report/palette";
import TrendChart from "@/components/app/report/charts/TrendChart";
import ManageCompetitors from "@/components/app/report/ManageCompetitors";
import { BTN_PRIMARY, EmptyState, LINK } from "@/components/app/features/ui";
import { loadBrandReport } from "@/lib/brand-report";
import { buildSentiment } from "@/lib/sentiment-metrics";
import { UNRANKED } from "@/lib/verdict";

export const metadata: Metadata = { title: "Competitors" };

/* Visibility · Competitors — "Who does AI recommend instead of me, and
   where?" The verdict, a comparison of every brand with you pinned on
   top, who holds the conversation and which kinds of question, seen vs
   chosen, then every prompt × every brand from the latest answers. */
export default async function CompetitorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const report = await loadBrandReport(await searchParams);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Competitors" description="Which brands AI recommends in your category, and in which answers they beat you." />
        <EmptyState
          title="No competitors yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          A scan finds the brands AI names for your buyers&apos; questions and
          compares you with them answer by answer.
        </EmptyState>
      </div>
    );
  }

  const { model } = report;
  const you = model.brands.find((b) => b.isYou)!;
  const rank = model.brands.indexOf(you) + 1;
  const leader = model.brands[0];

  /* Colour follows the entity; brands past the sixth share one neutral. */
  const byMentions = [you, ...model.brands.filter((b) => !b.isYou)];
  const colors = colorMap(byMentions.slice(0, 6).map((b) => b.name));
  const sov = model.brands.filter((b) => b.share > 0);

  /* Latest answer per prompt × the six most-named brands. */
  const columns = byMentions.slice(0, 6);
  const matrix = model.prompts.map((p) => ({ prompt: p, latest: p.history[0] }));
  const toWin = matrix.filter(
    (m) => !m.latest.youNamed && columns.some((c) => !c.isYou && m.latest.places[c.name] !== undefined),
  ).length;
  const closest = model.brands.find((b) => !b.isYou) ?? null;
  const sentiment = Object.fromEntries(buildSentiment(model).brands.map((b) => [b.name, b.score]));
  const compare = compareRows(model.brands, model.deltas, model.domains, model.byKind, model.prompts, sentiment);
  /* Manage: the stored list, or — for a brand without one yet — the rivals
     the report tracks now, so the editor starts from what you see */
  const rivals = model.brands.filter((b) => !b.isYou);
  const manageInitial = report.client?.competitors.length
    ? report.client.competitors
    : rivals.filter((b) => b.tracked !== false).map((b) => (b.domain ? { name: b.name, domain: b.domain } : { name: b.name }));

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Competitors" />

      <Verdict
        tone={rank === 1 ? "good" : rank <= 3 ? "mid" : "bad"}
        badge={`#${rank}`}
        badgeSub={`of ${model.brands.length}`}
        headline={
          rank === 1 ? (
            <>You lead {model.brands.length} brands in these answers.</>
          ) : (
            <>
              You&apos;re #{rank} of {model.brands.length} brands. {leader.name} leads.
            </>
          )
        }
        sub={
          rank === 1 ? (
            closest ? (
              <>
                {closest.name} is closest at {pct(closest.coverage)} visibility. {toWin > 0 ? <>{toWin} {toWin === 1 ? "prompt still goes" : "prompts still go"} to rivals.</> : <>No prompt goes to a rival without you.</>}
              </>
            ) : null
          ) : (
            <>
              {leader.name} is named in {leader.mentions} of {model.answers} answers, you in {you.mentions}. {toWin > 0 && <>{toWin} {toWin === 1 ? "prompt names" : "prompts name"} a rival but not you.</>}
            </>
          )
        }
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Your rank" hint="Your place among every brand the answers named, by how many answers named each." value={rank} prefix="#" unit={`of ${model.brands.length} brands`} />
        <Kpi
          label="Category leader"
          hint="The brand AI names most often for these buyer questions."
          value={Math.round(leader.coverage)}
          suffix="%"
          unit="visibility rate"
          foot={
            <span className="flex items-center gap-2">
              <BrandLogo name={leader.name} domain={leader.domain} size={16} you={leader.isYou} />
              <span className="text-ink-secondary">{leader.isYou ? `${leader.name} (you)` : leader.name}</span>
            </span>
          }
        />
        <Kpi label="Your share of voice" hint="Of every time an answer named a brand here, the share that named you." value={Math.round(you.share)} suffix="%" />
        <Kpi
          label="Answers to win"
          hint="Prompts where the latest answer named a competitor but not you — the conversations to get into next."
          value={toWin}
          unit={`of ${model.promptCount} prompts`}
        />
      </div>

      <Card
        id="comparison"
        title="Comparison"
        hint="Every brand the answers named, with you pinned on top. Changes compare the latest scan with the one before. Citation share is the brand's own website's share of all citations."
        description="You against every brand AI named, with the change since the last scan."
      >
        <CompareTable rows={compare} answers={model.answers} />
      </Card>

      {report.client && (
        <ManageCompetitors
          clientId={report.client.id}
          initial={manageInitial}
          logos={Object.fromEntries(model.brands.map((b) => [b.name, b.domain]))}
          suggestions={rivals.filter((b) => b.tracked === false).map((b) => ({ name: b.name, domain: b.domain, mentions: b.mentions }))}
        />
      )}

      <Card
        id="sov-trend"
        title="Share of voice over time"
        hint="Of every brand mention in each scan, the share each brand got. A rising line is a brand taking more of the conversation."
        description="Who is gaining the conversation, and who is losing it."
        bodyClassName="pt-3"
      >
        <TrendChart
          unit="Share of voice"
          dates={model.trend.map((p) => p.date)}
          series={byMentions.slice(0, 6).map((b) => ({
            name: b.name,
            domain: b.domain,
            isYou: b.isYou,
            color: colors[b.name] ?? SERIES_OTHER,
            values: model.trend.map((p) => p.shares[b.name] ?? 0),
          }))}
        />
      </Card>

      <div className="rr-stagger grid gap-4 xl:grid-cols-2">
        <Card id="share-of-voice" title="Share of voice" hint="How the brand mentions in this range split between brands." description="Of every brand mention in these answers, who got it.">
          <div className="px-5 pb-5 sm:px-6">
            <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded-full bg-white/[0.04]" role="img" aria-label={`Share of voice: ${sov.map((b) => `${b.name} ${Math.round(b.share)}%`).join(", ")}`}>
              {sov.map((b, i) => (
                <span
                  key={b.name}
                  title={`${b.name}: ${pct(b.share)}`}
                  className="rr-grow-x h-full"
                  style={{ width: `${b.share}%`, background: colors[b.name] ?? SERIES_OTHER, ["--d" as string]: `${150 + i * 70}ms` }}
                />
              ))}
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {sov.map((b) => (
                <li key={b.name} className="flex items-center gap-2.5 text-body-13">
                  <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: colors[b.name] ?? SERIES_OTHER }} />
                  <BrandLogo name={b.name} domain={b.domain} size={18} you={b.isYou} />
                  <span className={`min-w-0 flex-1 truncate ${b.isYou ? "font-[550] text-spot" : "text-ink-secondary"}`}>{b.name}</span>
                  <span className="numeric text-ink">{pct(b.share)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card
          id="radar"
          title="Visibility by question type"
          hint="Each spoke is one kind of buyer question. The further a brand's shape reaches along a spoke, the more of those answers name it."
          description="Which kinds of question each brand owns."
        >
          <VisibilityRadar
            kinds={model.byKind.map(({ kind, answers }) => ({ kind, answers }))}
            series={byMentions.slice(0, 3).map((b) => ({
              name: b.name,
              domain: b.domain,
              isYou: b.isYou,
              color: colors[b.name] ?? SERIES_OTHER,
              values: Object.fromEntries(model.byKind.map((k) => [k.kind, k.values[b.name] ?? 0])),
            }))}
          />
        </Card>
      </div>

      <Card
        id="visibility-index"
        title="Visibility map"
        hint="Each brand placed by how often AI names it (across) and how often it lands in the top 3 when it does (up). Top right is where buyers meet you first."
        description="Seen versus chosen: how often AI names each brand, and how high it ranks them."
      >
        <VisibilityIndex points={model.brands.slice(0, 10).concat(model.brands.slice(10).filter((b) => b.isYou))} />
      </Card>

      <Card
        id="matrix"
        title="Prompt by prompt"
        hint="The latest answer to each prompt, and the place it gave each brand. #1 is usually read as the top recommendation."
        description="Where each brand landed in the latest answer. A dash means not named; “Named” means mentioned outside the ranked list."
      >
        <div className="relative overflow-x-auto">
          <table className="w-full border-collapse text-left" style={{ minWidth: `${22 + columns.length * 7.5}rem` }}>
            <caption className="sr-only">Place of each brand in the latest answer to each prompt</caption>
            <thead>
              <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
                <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Prompt</th>
                {columns.map((c) => (
                  <th key={c.name} scope="col" className="py-2.5 pr-3 text-center font-[500] last:pr-5 sm:last:pr-6">
                    <span className="inline-flex flex-col items-center gap-1">
                      <BrandLogo name={c.name} domain={c.domain} size={20} you={c.isYou} />
                      <span className={`max-w-[6.5rem] truncate ${c.isYou ? "text-spot" : ""}`}>{c.isYou ? "You" : c.name}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map(({ prompt, latest }) => (
                <tr key={prompt.key} className="border-b border-white/[0.06] last:border-b-0 transition-colors duration-150 hover:bg-white/[0.025]">
                  <th scope="row" className="max-w-[24rem] py-3 pl-5 pr-3 font-normal sm:pl-6">
                    <Link href={promptHref(prompt.key)} className="block text-body-13 text-ink hover:text-accent">
                      {prompt.question}
                    </Link>
                    <span className="mt-0.5 block text-[11px] text-ink-muted">{prompt.kind}</span>
                  </th>
                  {columns.map((c) => {
                    const named = c.isYou ? latest.youNamed : latest.places[c.name] !== undefined;
                    const p = latest.places[c.name];
                    return (
                      <td key={c.name} className="py-3 pr-3 text-center last:pr-5 sm:last:pr-6">
                        {!named ? (
                          c.isYou ? (
                            <span className="rounded-full border border-danger/30 bg-danger/[0.08] px-2 py-0.5 text-[11px] font-[600] text-danger">Missing</span>
                          ) : (
                            <span className="text-ink-faint">
                              <span aria-hidden>—</span>
                              <span className="sr-only">Not named</span>
                            </span>
                          )
                        ) : p === undefined || p === UNRANKED ? (
                          <span className={`text-[12px] font-[550] ${c.isYou ? "text-spot" : "text-ink-secondary"}`}>Named</span>
                        ) : (
                          <span
                            className={`numeric inline-flex min-w-9 justify-center rounded-full px-2 py-0.5 text-[12px] font-[600] ${
                              p === 1 ? (c.isYou ? "bg-spot/25 text-spot" : "bg-white/[0.14] text-ink") : c.isYou ? "bg-spot/[0.1] text-spot" : "bg-white/[0.05] text-ink-secondary"
                            }`}
                          >
                            #{p}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">
          Open a prompt to read the answer in full.{" "}
          <Link href="/app/prompts" className={LINK}>
            All prompts
          </Link>
        </p>
      </Card>
    </div>
  );
}
