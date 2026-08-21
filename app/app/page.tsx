import Link from "next/link";
import MetricStrip from "@/components/report/MetricStrip";
import { Panel, PanelHeader, PanelBody, EmptyNote } from "@/components/app/Panel";
import EarlyAccessButton from "@/components/ui/EarlyAccessButton";
import { listDashboardScans } from "@/lib/store";
import {
  buildDashboardStats,
  formatShortDate,
  getCompetitorBoard,
  getRecentPrompts,
} from "@/lib/app-dashboard";

const UPGRADES = [
  {
    feature: "tracking",
    title: "Weekly tracking",
    detail: "See what changed since last week: new, gained, lost.",
  },
  {
    feature: "sentiment",
    title: "Sentiment",
    detail: "Is AI recommending you, or just listing your name?",
  },
  {
    feature: "playbooks",
    title: "Fix playbooks",
    detail: "Step-by-step: how to get listed on the sources that matter.",
  },
] as const;

function LockSmall() {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-ink-faint"
      aria-hidden
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default async function DashboardPage() {
  const scans = await listDashboardScans();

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

      {/* ── Metrics ───────────────────────────────────────────────────── */}
      <MetricStrip
        metrics={[
          {
            label: "visibility",
            value: String(stats.avgScore),
            sub: "avg overall",
            hint: "Your average visibility across every saved report. This combines broad (category leaders) and category (where you compete) scores.",
            emphasis: stats.avgScore > 0,
          },
          {
            label: "mentions",
            value: `${stats.namedPrompts}/${stats.totalPrompts}`,
            sub: "prompts naming you",
            hint: "Of all the buyer questions we ran, how many produced an AI answer that actually named your brand.",
            emphasis: stats.namedPrompts > 0,
          },
          {
            label: "rank",
            value: stats.bestRankLabel,
            sub: "best report",
            hint: "Your strongest position against the competitors in a single report — position out of total brands compared.",
            emphasis: true,
          },
          {
            label: "sources",
            value: `${stats.avgSourceCoverage}%`,
            sub: "cited sites naming you",
            hint: "Share of the websites AI cited that already mention your brand. The remaining share is your gap list.",
            emphasis: stats.avgSourceCoverage >= 20,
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
          <PanelHeader label="coming soon" title="Early access" />
          <div className="flex flex-col">
            {UPGRADES.map((item) => (
              <div
                key={item.feature}
                className="flex items-start gap-4 border-b border-hairline px-5 py-4 last:border-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-body-13 font-[590] text-ink">
                    <LockSmall />
                    {item.title}
                  </p>
                  <p className="mt-1 pl-4 text-body-13 text-ink-secondary">
                    {item.detail}
                  </p>
                </div>
                <EarlyAccessButton feature={item.feature} className="shrink-0" />
              </div>
            ))}
          </div>
          <div className="border-t border-hairline px-5 py-3">
            <Link
              href="/app/upgrade"
              className="label-mono text-ink-faint transition-colors hover:text-ink"
            >
              see all coming features →
            </Link>
          </div>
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
