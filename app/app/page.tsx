import Link from "next/link";
import MetricStrip from "@/components/report/MetricStrip";
import { Panel, PanelHeader, PanelBody, EmptyNote } from "@/components/app/Panel";
import DeltaBanner from "@/components/app/DeltaBanner";
import DeltaTabs from "@/components/report/DeltaTabs";
import RecommendationsPanel from "@/components/app/RecommendationsPanel";
import FixMeter from "@/components/app/FixMeter";
import UsageMeter from "@/components/app/UsageMeter";
import Leaderboard from "@/components/report/Leaderboard";
import { listDashboardScans } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import {
  buildDashboardStats,
  formatShortDate,
  getCompetitorBoard,
  getRecentPrompts,
} from "@/lib/app-dashboard";
import { scoreBand } from "@/lib/verdict";

export default async function DashboardPage() {
  const [scans, user] = await Promise.all([
    listDashboardScans(),
    getCurrentUser(),
  ]);
  const entitlements = user ? await getEntitlements(user.id) : null;

  if (scans.length === 0) {
    return (
      <Panel className="mx-auto max-w-2xl">
        <PanelHeader label="dashboard" title="No reports yet" />
        <PanelBody>
          <p className="max-w-[52ch] text-body-15 text-ink-secondary">
            Run your first scan and this page fills in: where you rank against
            your competitors, which websites AI cites in your category, and
            which buyer questions name you.
          </p>
          <Link
            href="/#checker"
            className="btn-primary mt-6 inline-block px-4 py-2.5 text-body-13 font-[590]"
          >
            Run your first scan
          </Link>
        </PanelBody>
      </Panel>
    );
  }

  const stats = buildDashboardStats(scans);
  const board = getCompetitorBoard(scans);
  const prompts = getRecentPrompts(scans, 6);
  const scoreHistory = scans.map((scan) => scan.score).reverse();

  /* Latest-scan metrics — mirrors the exact labels and numbers from the
     report page so the dashboard reads as the same instrument. */
  const latest = scans[0];
  const latestNamed = latest
    ? latest.questions.filter((q) => q.mentioned).length
    : 0;
  const latestTotal = latest ? latest.questions.length : 0;
  const latestOnSources = latest
    ? latest.sourceList.filter((s) => s.brandPresent).length
    : 0;
  const latestTotalSources = latest ? latest.sourceList.length : 0;
  const latestBand = scoreBand(latest?.score ?? 0);
  const latestAhead = latest
    ? Object.values(latest.competitorScores || {}).filter(
        (s) => (s as number) > latest.score,
      ).length
    : 0;
  const latestConfidence = latest?.overallConfidence ?? 0;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Header bar ────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border border-hairline px-5 py-4">
        <div className="min-w-0">
          <p className="label-mono text-ink-faint">dashboard</p>
          <h1 className="mt-1.5 text-title-24 text-ink">Your AI visibility</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="label-mono text-ink-faint">
            data through {formatShortDate(scans[0]?.createdAt)}
          </p>
          <Link
            href="/app/reports"
            className="btn-ghost px-3.5 py-2 text-body-13 font-[510]"
          >
            All reports
          </Link>
          <Link
            href="/#checker"
            className="btn-primary px-3.5 py-2 text-body-13 font-[590]"
          >
            Run a new scan
          </Link>
        </div>
      </div>

      {/* ── Usage meter ── */}
      {entitlements && <UsageMeter entitlements={entitlements} />}

      {/* ── Metrics — dashboard vocabulary, latest-scan values ── */}
      <MetricStrip
        metrics={[
          {
            label: "visibility",
            value: String(latest?.score ?? 0),
            sub: latestConfidence > 0
              ? `${latestBand.label} · ±${100 - latestConfidence}% variance`
              : latestBand.label,
            hint: "Your overall AI visibility score from the latest scan — the headline number that combines broad category presence and category-specific answers.",
            emphasis: (latest?.score ?? 0) > 0,
          },
          {
            label: "mentions",
            value: `${latestNamed}/${latestTotal}`,
            sub: "questions naming you",
            hint: "Of all the buyer questions AI answered in the latest scan, how many produced an answer that named your brand.",
            emphasis: latestNamed > 0,
          },
          {
            label: "rank",
            value: latest
              ? `#${latest.rank}/${latest.totalInCategory || 0}`
              : "—",
            sub: "against competitors",
            hint: "Your position against the competitors in the latest scan. Rank 1 means AI named you most often.",
            emphasis: latest?.rank === 1,
          },
          {
            label: "sources",
            value: `${latestOnSources}/${latestTotalSources}`,
            sub: "citations you're on",
            hint: "Of the websites AI cited in the latest scan, how many already mention your brand. The ones you're missing are your gap list.",
            emphasis: latestOnSources >= 1,
          },
          {
            label: "sentiment",
            value: "",
            sub: "unlock",
            hint: "Whether AI recommends you or merely lists you. Available on a paid plan.",
            locked: true,
            upgradeFeature: "sentiment",
          },
          {
            label: "tracking",
            value: "",
            sub: "unlock",
            hint: "Automatic weekly re-scans showing what changed since last week. Available on a paid plan.",
            locked: true,
            upgradeFeature: "tracking",
          },
        ]}
      />

      {/* ── Delta banner (scan-over-scan changes) ─────────────────────── */}
      {latest?.delta && <DeltaBanner delta={latest.delta} />}

      {/* ── Ranking + movement ────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7">
          <PanelHeader
            label="rankings"
            title="Where you rank"
            hint="Your score against every competitor in your most recent scan. Higher is better."
            aside={
              board && (
                <p className="label-mono text-ink-faint">{board.category}</p>
              )
            }
          />
          {board && board.rows.length > 1 ? (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-12">#</th>
                    <th>brand</th>
                    <th className="col-num">score</th>
                  </tr>
                </thead>
                <tbody>
                  {board.rows.map((row, index) => (
                    <tr key={row.name} data-you={row.isYou}>
                      <td className="col-num !text-ink-faint">{index + 1}</td>
                      <td>
                        <span
                          className={
                            row.isYou
                              ? "font-[590] text-accent"
                              : "font-[510] text-ink"
                          }
                        >
                          {row.name}
                        </span>
                        {row.isYou && (
                          <span className="label-mono ml-2 text-accent/70">
                            you
                          </span>
                        )}
                      </td>
                      <td className="col-num">{row.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <PanelBody>
              <EmptyNote>
                Add competitors when you run a scan to see how your score
                compares against them.
              </EmptyNote>
            </PanelBody>
          )}
        </Panel>

        <Panel className="xl:col-span-5">
          <PanelHeader
            label="movement"
            title="Score over time"
            hint="Each point is one saved report, oldest on the left. A trend needs at least two reports."
          />
          <PanelBody>
            {scoreHistory.length > 1 ? (
              <Sparkline scores={scoreHistory} />
            ) : (
              <EmptyNote>
                Only one report so far — run another scan to start a trend line.
              </EmptyNote>
            )}

            <dl className="mt-4 flex flex-col gap-px bg-hairline">
              <Stat
                label="Strongest report"
                value={stats.strongestLabel}
                detail={`Score ${stats.topScore}`}
              />
              <Stat
                label="Most scanned category"
                value={stats.topCategory}
                detail={`${stats.topCategoryCount} report${stats.topCategoryCount === 1 ? "" : "s"}`}
              />
              <Stat
                label="Toughest competitor"
                value={stats.topCompetitor || "None yet"}
                detail={
                  stats.topCompetitorLead > 0
                    ? `Ahead by ${stats.topCompetitorLead} on average`
                    : "Add competitors to a scan"
                }
              />
            </dl>
          </PanelBody>
        </Panel>
      </div>

      {/* ── Reports + sources ─────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7">
          <PanelHeader
            label="reports"
            title="Saved scans"
            hint="Every scan attached to your account. Open one to see the full source list and AI answers."
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>brand</th>
                  <th>category</th>
                  <th className="col-num">score</th>
                  <th className="col-num">rank</th>
                  <th>saved</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {scans.map((scan) => (
                  <tr key={scan.id}>
                    <td>
                      <p className="font-[590] text-ink">{scan.businessName}</p>
                      <p className="font-mono text-ink-muted">{scan.domain}</p>
                    </td>
                    <td>{scan.category || "uncategorized"}</td>
                    <td className="col-num">{scan.score}</td>
                    <td className="col-num">
                      #{scan.rank}/{scan.totalInCategory || 0}
                    </td>
                    <td>{formatShortDate(scan.createdAt)}</td>
                    <td className="text-right">
                      <Link
                        href={`/report/${scan.id}`}
                        className="text-accent transition-colors hover:text-accent-hover"
                      >
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="xl:col-span-5">
          <PanelHeader
            label="sources"
            title="Where AI cites most"
            hint="The websites AI pulled from most often when answering questions about your category. These are the sites worth getting listed on."
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>domain</th>
                  <th className="col-num">citations</th>
                </tr>
              </thead>
              <tbody>
                {stats.topDomains.map((domain) => (
                  <tr key={domain.domain}>
                    <td className="font-mono text-ink">{domain.domain}</td>
                    <td className="col-num">{domain.citationCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      {/* ── Prompts + upgrade ─────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7">
          <PanelHeader
            label="prompts"
            title="What buyers ask"
            hint="The questions we put to AI on your behalf, and whether the answer named your brand."
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>question</th>
                  <th>brand</th>
                  <th className="text-right">result</th>
                </tr>
              </thead>
              <tbody>
                {prompts.map((prompt) => (
                  <tr key={`${prompt.scanId}-${prompt.question}`}>
                    <td className="max-w-[34ch] text-ink">{prompt.question}</td>
                    <td>{prompt.businessName}</td>
                    <td className="text-right">
                      <span
                        className={`label-mono px-2 py-1 ${
                          prompt.mentioned
                            ? "bg-accent-soft text-accent"
                            : "bg-surface-alt text-ink-faint"
                        }`}
                      >
                        {prompt.mentioned ? "named" : "not named"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="xl:col-span-5">
          <PanelHeader
            label="fix playbook"
            title="Recommendations"
            hint="Pages AI cites in your category where your brand is missing. Get listed on these to improve visibility."
          />
          {latest ? (
            <>
              <RecommendationsPanel domain={latest.domain} />
              <div className="border-t border-hairline">
                <FixMeter />
              </div>
            </>
          ) : (
            <PanelBody>
              <EmptyNote>
                Run a scan to get fix recommendations based on your citation gaps.
              </EmptyNote>
            </PanelBody>
          )}
        </Panel>
      </div>

      {/* ── Delta tabs + Category leaderboard ────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-7">
          <PanelHeader
            label="changes"
            title="Source movement"
            hint="How the sources AI cites have changed between your last two scans. Lost sources are the ones to act on first."
          />
          {latest?.delta ? (
            <DeltaTabs delta={latest.delta} />
          ) : (
            <PanelBody>
              <EmptyNote>
                Run a second scan on the same domain to see what changed — which sources appeared, which disappeared.
              </EmptyNote>
            </PanelBody>
          )}
        </Panel>

        <Panel className="xl:col-span-5">
          <PanelHeader
            label="leaderboard"
            title="Category ranking"
            hint="Your position against every brand scanned in your category. More scans from other brands = more data."
          />
          {latest?.category ? (
            <Leaderboard category={latest.category} domain={latest.domain} />
          ) : (
            <PanelBody>
              <EmptyNote>
                Run a scan to see where you rank in your category.
              </EmptyNote>
            </PanelBody>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-hairline px-4 py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="label-mono text-ink-faint">{label}</p>
        <p className="mt-1 truncate text-body-13 font-[590] text-ink">{value}</p>
      </div>
      <p className="shrink-0 text-body-13 text-ink-muted">{detail}</p>
    </div>
  );
}

/* Deliberately unlabelled and small — with a handful of reports this is a
   shape, not a chart to read values off. The numbers live in the table. */
function Sparkline({ scores }: { scores: number[] }) {
  const width = 480;
  const height = 120;
  const pad = 10;
  const max = Math.max(...scores, 1);
  const min = Math.min(...scores, 0);
  const range = Math.max(1, max - min);

  const points = scores.map((score, index) => {
    const x = pad + (index * (width - pad * 2)) / Math.max(1, scores.length - 1);
    const y = height - pad - ((score - min) * (height - pad * 2)) / range;
    return { x, y };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;

  return (
    <div className="border border-hairline px-3 py-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[120px] w-full"
        preserveAspectRatio="none"
        aria-label="Score across saved reports"
      >
        <polygon points={area} fill="var(--accent-soft)" />
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          points={line}
        />
        {points.map((p) => (
          <circle
            key={`${p.x}-${p.y}`}
            cx={p.x}
            cy={p.y}
            r="3"
            fill="var(--surface-alt)"
            stroke="var(--accent)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}
