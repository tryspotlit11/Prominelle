import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import Hint from "@/components/app/features/Hint";
import {
  BTN_PRIMARY,
  Change,
  EmptyState,
  RowTh,
  Section,
  Stat,
  StatGrid,
  TBody,
  TableScroll,
  Td,
  Th,
  formatDate,
  plural,
} from "@/components/app/features/ui";
import { loadBrandReport } from "@/lib/brand-report";

export const metadata: Metadata = { title: "Scan history" };

/* Scan history — every scan of this brand: the score over time, then one
   row per scan. */
export default async function ReportsPage() {
  const report = await loadBrandReport();

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Scan history"
          description="Your visibility score from every scan, so you can see how often AI answers name your brand over time."
        />
        <EmptyState
          title="No scans yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          A scan asks AI the buying questions your customers ask, then shows
          whether the answers name your brand, where you rank against
          competitors, and which sources the answers used.
        </EmptyState>
      </div>
    );
  }

  const { history, model } = report;
  const latest = history[0];
  const named = latest.questions.filter((q) => q.mentioned).length;
  const asked = latest.questions.length;
  const delta = latest.delta;

  /* Rank per scan, measured the way Overview measures it: your visibility
     rate against every brand the answers named (not the five rivals the
     scan happened to track), so the two pages never disagree. */
  const yourName = model.you.name;
  const rankByScan = new Map(
    model.timeline.map((p) => {
      const mine = p.values[yourName] ?? 0;
      const others = Object.entries(p.values).filter(([n, v]) => n !== yourName && v > 0);
      return [p.scanId, { place: 1 + others.filter(([, v]) => v > mine).length, of: others.length + 1 }];
    }),
  );
  const latestRank = rankByScan.get(latest.id);

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Scan history" filters={false} />

      <StatGrid label="Latest scan">
        <Stat
          label="Visibility score"
          value={latest.score}
          unit="/ 100"
          detail={`Buying questions ${latest.categoryScore ?? latest.score} · broad ${latest.broadScore ?? latest.score}`}
          hint={
            <Hint
              label="About the visibility score"
              text="A 0–100 summary of one scan: mostly how often the answers named this brand (the visibility rate on Overview), weighted toward buying questions and toward being named near the top. Answers vary from run to run, so compare scans rather than reading one number alone."
            />
          }
        />
        <Stat
          label="Change since the previous scan"
          value={<Change value={delta?.scoreDelta ?? null} size="lg" />}
          detail={
            delta
              ? `Compared with the scan on ${formatDate(delta.previousScanDate)}`
              : "Shows after a second scan of this brand"
          }
        />
        <Stat
          label="Rank among brands"
          value={latestRank ? `#${latestRank.place}` : `#${latest.rank}`}
          unit={`of ${latestRank?.of ?? latest.totalInCategory ?? 0}`}
          detail="By how many answers named each brand"
        />
        <Stat
          label="Answers that name you"
          value={named}
          unit={`of ${asked}`}
          detail="A mention, not a link or a visit"
        />
      </StatGrid>

      {history.length > 1 && <ScoreTrend scans={history} />}

      <Section
        id="scan-history"
        title="Scan history"
        description={`${plural(history.length, "saved scan")} of ${latest.businessName}, newest first. Change is measured against the previous scan.`}
      >
        <TableScroll label="Scan history" minWidth="40rem">
          <thead>
            <tr>
              <Th>Scanned</Th>
              <Th align="right">Visibility score</Th>
              <Th align="right">Change</Th>
              <Th align="right">Rank</Th>
              <Th align="right">Named in</Th>
            </tr>
          </thead>
          <TBody>
            {history.map((scan) => (
              <tr key={scan.id}>
                <RowTh className="whitespace-nowrap">{formatDate(scan.createdAt)}</RowTh>
                <Td align="right">
                  <span className="numeric text-body-15 font-[550] text-ink">{scan.score}</span>
                  <span className="text-ink-muted"> / 100</span>
                </Td>
                <Td align="right" className="whitespace-nowrap">
                  <Change value={scan.delta?.scoreDelta ?? null} />
                </Td>
                <Td align="right" className="numeric whitespace-nowrap">
                  #{rankByScan.get(scan.id)?.place ?? scan.rank}
                  <span className="text-ink-muted"> of {rankByScan.get(scan.id)?.of ?? scan.totalInCategory ?? 0}</span>
                </Td>
                <Td align="right" className="numeric whitespace-nowrap">
                  {scan.questions.filter((q) => q.mentioned).length}
                  <span className="text-ink-muted"> of {scan.questions.length}</span>
                </Td>
              </tr>
            ))}
          </TBody>
        </TableScroll>
      </Section>
    </div>
  );
}

/* Score across this brand's scans, oldest → newest. One bar per scan: few
   enough points that a line would imply a trend the data can't carry. */
function ScoreTrend({ scans }: { scans: { id: string; score: number; createdAt: string }[] }) {
  const points = [...scans].reverse().slice(-12);
  return (
    <Section
      id="score-trend"
      title="Score over time"
      description="Visibility score for each scan of this brand, oldest on the left."
    >
      <div className="px-5 pb-5 sm:px-6">
        <ol className="flex h-44 items-end gap-2 sm:gap-3" aria-label="Visibility score by scan">
          {points.map((p, i) => (
            <li key={p.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span aria-hidden="true" className="numeric text-[12px] text-ink-secondary">
                {p.score}
              </span>
              <span
                aria-hidden="true"
                className={`w-full max-w-12 rounded-t-[6px] ${
                  i === points.length - 1 ? "bg-accent/80" : "bg-white/[0.14]"
                }`}
                style={{ height: `${Math.max(3, p.score) * 0.75}%` }}
              />
              <span aria-hidden="true" className="max-w-full truncate text-[11px] text-ink-muted">
                {new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </span>
              <span className="sr-only">
                Score {p.score} on {formatDate(p.createdAt)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
