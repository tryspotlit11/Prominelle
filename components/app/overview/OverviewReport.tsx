import Link from "next/link";
import type { ReactNode } from "react";
import BrandHeader from "@/components/app/report/BrandHeader";
import Card from "@/components/app/report/Card";
import DomainSources from "@/components/app/report/DomainSources";
import Kpi from "@/components/app/report/Kpi";
import LatestAnswers from "@/components/app/report/LatestAnswers";
import RankingCard from "@/components/app/report/RankingCard";
import Verdict, { type VerdictTone } from "@/components/app/report/Verdict";
import AiRadar from "@/components/app/report/charts/AiRadar";
import TrendChart from "@/components/app/report/charts/TrendChart";
import VisibilityRadar from "@/components/app/report/charts/VisibilityRadar";
import { pct } from "@/components/app/report/format";
import { colorMap } from "@/components/app/report/palette";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { BTN_SECONDARY, LINK } from "@/components/app/features/ui";
import WriteButton from "@/components/app/content/WriteButton";
import type { BrandReport } from "@/lib/brand-report";
import { isGap, latestChange, placeOf, rankBy, type TrendPoint } from "@/lib/report-metrics";

/* The Overview report body: "Does AI recommend me?" Answer first (verdict),
   then the proof (headline numbers with your place, the trend, the ranking,
   the AI Radar, the answers themselves), then the next step.

   Shared by the signed-in Overview (app/app/page.tsx) and the homepage's
   sample dashboard (app/demo), and the public share link (app/s/[token]),
   so they can never drift apart. It reads nothing itself: the page hands
   it the report and the next fix. `shared` drops what only the owner can
   use (filters, "Run a new scan", links into the app). */
export default function OverviewReport({
  report,
  nextPage,
  blockedBy = [],
  headerActions,
  shared = false,
  moves,
  waiting = 0,
  moveMarkers = [],
}: {
  report: BrandReport;
  /** The tracked question a new page would help most (Content), if any. */
  nextPage: { key: string; question: string; why: string } | null;
  /** AI tools that can't read the site (latest Site check). Shown as an alarm. */
  blockedBy?: string[];
  /** Extra buttons beside the brand name (the owner's "Share report"). */
  headerActions?: ReactNode;
  /** This week's moves (Improve · This week), owner only. Replaces "Your next page" when present. */
  moves?: { id: string; title: string; typeLabel: string; effortMin: number }[];
  /** Finished work that needs the founder's yes. */
  waiting?: number;
  /** When moves started, for the markers on the visibility chart. */
  moveMarkers?: { date: string; label: string }[];
  /** The public, read-only share page: no owner-only controls or app links. */
  shared?: boolean;
}) {
  const { model, category } = report;
  const you = model.brands.find((b) => b.isYou)!;
  const rivals = model.brands.filter((b) => !b.isYou);

  /* Headline cards compare the latest scan with the one before it and draw
     their sparkline from every scan, whatever the date range. */
  const t = model.trend;
  const tl = model.timeline;
  const change = (pick: (p: TrendPoint) => number | null) => latestChange(model, pick);

  /* Colours follow the entity: you first, then rivals by mentions. */
  const top = [you, ...rivals.slice(0, 5)];
  const colors = colorMap(top.map((b) => b.name));

  const gap = model.domains.filter(isGap).sort((a, b) => b.gapScore - a.gapScore)[0] ?? null;

  /* Your place for each metric (RadarKit's "#16 of all brands"). */
  const vis = placeOf(model.brands, "coverage");
  const sov = placeOf(model.brands, "share");
  const pos = placeOf(model.brands, "avgPosition");
  const order = rankBy(model.brands, "coverage");
  const leader = order[0];
  const next = order.find((b) => !b.isYou) ?? null;
  /* Buying questions only, like the answers above: a question that says your
     name is not a win. */
  const buying = model.prompts.filter((p) => p.kind !== "Your brand");
  const promptsNamed = buying.filter((p) => p.named > 0).length;

  const tone: VerdictTone = you.mentions === 0 ? "bad" : vis.place === 1 ? "good" : vis.place <= 3 ? "mid" : "bad";
  const forCategory = category ? (
    <>
      {" "}
      for <span className="text-accent">{category}</span>
    </>
  ) : null;

  const answers = [...model.runs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const sites = Object.fromEntries(model.domains.map((d) => [d.domain, { kind: d.kind, mentionsYou: d.mentionsYou }]));
  const brandList = model.brands.map(({ name, domain, isYou }) => ({ name, domain, isYou }));

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Overview" actions={headerActions} filters={!shared} readOnly={shared} />

      {/* Site check is a background alarm: silent when fine, here when an
          AI tool can't read the site (that blocks every answer). */}
      {blockedBy.length > 0 && (
        <p role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-danger/35 bg-danger/[0.07] px-4 py-3 text-body-13 text-ink">
          <span className="font-[550] text-danger">{blockedBy.join(", ")} can&apos;t read your site.</span>
          <span className="text-ink-secondary">Its answers can&apos;t use your pages until this is fixed.</span>
          <Link href="/app/site" className={`ml-auto inline-flex min-h-8 items-center gap-1.5 ${LINK}`}>
            See the fix
            <ArrowRightIcon size={13} />
          </Link>
        </p>
      )}

      {/* ── Verdict ──────────────────────────────────────────────── */}
      <Verdict
        tone={tone}
        badge={you.mentions === 0 ? "0%" : `#${vis.place}`}
        badgeSub={you.mentions === 0 ? "named" : `of ${vis.of}`}
        headline={
          you.mentions === 0 ? (
            <>AI doesn&apos;t name {you.name} yet{forCategory}.</>
          ) : vis.place === 1 ? (
            <>
              You&apos;re #1{forCategory}: AI names you in {you.mentions} of {model.answers} answers.
            </>
          ) : (
            <>
              You&apos;re #{vis.place}{forCategory}. {leader.name} leads.
            </>
          )
        }
        sub={
          you.mentions === 0 ? (
            <>
              {leader.name} is named in {leader.mentions} of {model.answers} answers. Your next fix below is the fastest way in.
            </>
          ) : vis.place === 1 ? (
            next ? (
              <>
                {next.name} is next at {pct(next.coverage)}. Stay ahead by keeping the sites that mention you current.
              </>
            ) : (
              <>No other brand comes close.</>
            )
          ) : (
            <>
              AI names you in {you.mentions} of {model.answers} answers; {leader.name} in {leader.mentions}. Closing that gap is the goal.
            </>
          )
        }
      />

      {/* ── Headline numbers ─────────────────────────────────────── */}
      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Visibility rate"
          hint="Of every AI answer in this report, the share that named your brand. It is the number to move: an answer without your name is a buyer who never hears of you."
          value={Math.round(you.coverage)}
          suffix="%"
          change={change((p) => p.values[you.name] ?? 0)}
          spark={tl.map((p) => p.values[you.name] ?? 0)}
          foot={<Place place={vis.place} of={vis.of} />}
        />
        <Kpi
          label="Answers naming you"
          hint="How many AI answers named your brand, out of every answer in this range."
          value={you.mentions}
          unit={`of ${model.answers} answers`}
          change={change((p) => p.you.mentions)}
          changeUnit="answers"
          spark={tl.map((p) => p.you.mentions)}
          foot={
            <>
              Named in <span className="text-ink-secondary">{promptsNamed} of {buying.length}</span> buying questions
            </>
          }
        />
        <Kpi
          label="Share of voice"
          hint="Of every time an answer named a brand here, the share that named you. It shows how much of the conversation you hold against these competitors."
          value={Math.round(you.share)}
          suffix="%"
          change={change((p) => p.you.share)}
          spark={tl.map((p) => p.you.share)}
          foot={<Place place={sov.place} of={sov.of} />}
        />
        <Kpi
          label="Average position"
          hint="Where you usually appear when an answer lists brands: #1 means named first, the top recommendation. Lower is better. Your rank among all brands is the line under it."
          value={you.avgPosition === null ? null : Math.round(you.avgPosition * 10) / 10}
          decimals={1}
          prefix="#"
          change={change((p) => p.you.avgPosition)}
          changeUnit="places"
          lowerIsBetter
          spark={tl.map((p) => p.you.avgPosition ?? 0)}
          foot={you.avgPosition === null ? <>Not ranked in any list yet</> : <Place place={pos.place} of={pos.of} />}
        />
      </div>

      {/* ── Trend + next fix + ranking ───────────────────────────── */}
      <div className="rr-stagger grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card
          id="coverage-trend"
          title="Visibility over time"
          hint="Each brand's visibility rate, scan by scan. Hover to compare brands at one scan; click a name in the legend to hide it."
          bodyClassName="pt-3"
        >
          <TrendChart
            markers={shared ? [] : moveMarkers}
            dates={t.map((p) => p.date)}
            series={top.map((b) => ({
              name: b.name,
              domain: b.domain,
              isYou: b.isYou,
              color: colors[b.name],
              values: t.map((p) => p.values[b.name] ?? 0),
            }))}
          />
        </Card>

        <div className="flex flex-col gap-4">
          {!shared && moves && moves.length > 0 ? (
            <Card id="this-week" title="Do this next" hint="Recommendations picked from your own answers, each with a ready draft and a receipt." bodyClassName="px-5 pb-5 sm:px-6">
              {waiting > 0 && (
                <Link href="/app/moves#waiting" className="mb-1.5 flex items-center justify-between gap-3 rounded-[12px] border border-spot/25 bg-spot/[0.05] px-3.5 py-2.5 text-body-13 text-ink hover:border-spot/45">
                  <span><span className="numeric text-spot">{waiting}</span> waiting for you</span>
                  <ArrowRightIcon size={13} />
                </Link>
              )}
              <ul className="flex flex-col">
                {moves.map((m) => (
                  <li key={m.id} className="border-t border-white/[0.06] first:border-t-0">
                    <Link href={`/app/moves/${m.id}`} className="flex flex-col gap-0.5 py-2.5 hover:text-ink">
                      <span className="text-[11px] text-ink-muted">
                        {m.typeLabel} · ~{m.effortMin} min
                      </span>
                      <span className="line-clamp-2 text-body-13 font-[500] text-ink">{m.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/app/moves" className={`mt-2 inline-flex min-h-9 items-center gap-1.5 text-body-13 ${LINK}`}>
                All recommendations
                <ArrowRightIcon size={13} />
              </Link>
            </Card>
          ) : !(shared && !gap) && (
          <Card
            id="next-page"
            title={shared ? "Where to start" : "Your next page"}
            hint={shared ? "A site ChatGPT read for these answers that doesn't mention you yet. Getting listed there is a fast way in." : "The tracked question where a page on your site would help most: ChatGPT names rivals there, not you."}
            bodyClassName="px-5 pb-5 sm:px-6"
          >
            {nextPage && !shared ? (
              <div className="flex flex-col gap-3">
                <p className="text-body-15 font-[550] text-ink">&ldquo;{nextPage.question}&rdquo;</p>
                <p className="line-clamp-3 text-body-13 text-ink-secondary">{nextPage.why}</p>
                <WriteButton href={`/app/content/new?prompt=${encodeURIComponent(nextPage.key)}`} label="Write this page" className={BTN_SECONDARY} change={false} />
              </div>
            ) : gap ? (
              <div className="flex flex-col gap-3">
                <p className="text-body-15 font-[550] text-ink">Get listed on {gap.domain}</p>
                <p className="text-body-13 text-ink-secondary">
                  AI cited it {gap.cited} {gap.cited === 1 ? "time" : "times"} here and it doesn&apos;t mention you yet.
                </p>
                {!shared && (
                  <Link href="/app/sources?tab=gaps" className={`inline-flex min-h-9 items-center gap-1.5 text-body-13 ${LINK}`}>
                    See every gap
                    <ArrowRightIcon size={13} />
                  </Link>
                )}
              </div>
            ) : (
              <p className="text-body-13 text-ink-secondary">ChatGPT names you in every question you track. See how your pages are doing in <Link href="/app/record" className={LINK}>Results</Link>.</p>
            )}
          </Card>
          )}

          <RankingCard brands={model.brands} deltas={model.deltas} answers={model.answers} />
        </div>
      </div>

      {/* ── AI Radar + radar by question type ───────────────────── */}
      <div className="rr-stagger grid gap-4 xl:grid-cols-2">
        <Card
          id="ai-radar"
          title="AI Radar"
          hint="The centre is the AI answer. Every brand is a dot: the more often AI names it, the closer it sits to the centre. The bigger the dot, the bigger its share of voice. Hover a dot for its numbers."
          description="How close each brand gets to the answer buyers read."
        >
          <AiRadar brands={model.brands} answers={model.answers} />
        </Card>

        <Card
          id="radar"
          title="Visibility by question type"
          hint="Each spoke is one kind of buyer question. The further a brand's shape reaches along a spoke, the more of those answers name it. Hover a spoke to compare."
          description="Which kinds of question each brand owns: you against your two closest rivals."
        >
          <VisibilityRadar
            kinds={model.byKind.map(({ kind, answers }) => ({ kind, answers }))}
            series={[you, ...rivals.slice(0, 2)].map((b) => ({
              name: b.name,
              domain: b.domain,
              isYou: b.isYou,
              color: colors[b.name],
              values: Object.fromEntries(model.byKind.map((k) => [k.kind, k.values[b.name] ?? 0])),
            }))}
          />
        </Card>
      </div>

      {/* ── The answers themselves ───────────────────────────────── */}
      <Card
        id="latest-answers"
        title="Latest answers"
        hint="The newest AI answers to your prompts. Open one to read it in full, with every brand marked and every page it read."
        description="Read what buyers read: open an answer to see who it named and why."
        actions={
          shared ? undefined : <Link href="/app/prompts" className={`inline-flex min-h-8 items-center gap-1.5 text-body-13 ${LINK}`}>
            All prompts
            <ArrowRightIcon size={13} />
          </Link>
        }
      >
        <LatestAnswers runs={answers} brands={brandList} you={model.you} sites={sites} promptLinks={!shared} />
      </Card>

      {/* ── Sources snapshot ─────────────────────────────────────── */}
      <Card
        id="domain-sources"
        title="Where AI gets its answers"
        hint="Every site AI built its answers from, grouped by type. The type tells you how to get on a site."
        actions={
          shared ? undefined : <Link href="/app/sources" className={`inline-flex min-h-8 items-center gap-1.5 text-body-13 ${LINK}`}>
            All sources
            <ArrowRightIcon size={13} />
          </Link>
        }
      >
        <DomainSources domains={model.domains} total={model.totalCitations} limit={6} moreLink={!shared} />
      </Card>
    </div>
  );
}

function Place({ place, of }: { place: number; of: number }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`numeric rounded-full px-1.5 py-px text-[11px] font-[600] ${place === 1 ? "bg-[#4fd1a5]/[0.12] text-[#4fd1a5]" : "bg-white/[0.06] text-ink-secondary"}`}>
        #{place}
      </span>
      of {of} brands
    </span>
  );
}
