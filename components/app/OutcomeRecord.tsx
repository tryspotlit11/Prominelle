"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChevronDownIcon } from "@/components/app/features/icons";
import {
  BTN_PRIMARY,
  BTN_QUIET,
  Change,
  EmptyState,
  Group,
  PANEL,
  Tag,
  ToneIcon,
  formatDate,
} from "@/components/app/features/ui";
import type { Recommendation } from "@/lib/recommendations";
import type { ScanData } from "@/lib/store";
import type { RepeatStats } from "@/lib/variants";

interface OutcomeEntry {
  recommendation: Recommendation;
  beforeScan: (ScanData & { id: string }) | null;
  afterScan: (ScanData & { id: string }) | null;
}

const TYPE_LABELS: Record<string, string> = {
  "json-ld": "Structured data",
  "robots-txt": "Crawler access",
  "llms-txt": "AI discovery file",
  "outreach-pitch": "Outreach",
  "community-post": "Community post",
};

/* ── Run-to-run spread ─────────────────────────────────────────────────
   AI answers vary between runs of the same question. This compares the
   spread we measured before and after, so a small move isn't mistaken for
   a result. The comparison logic is unchanged; only the display is new. */
function NoiseBand({
  beforeStats,
  afterStats,
}: {
  beforeStats: Record<string, RepeatStats> | undefined;
  afterStats: Record<string, RepeatStats> | undefined;
}) {
  if (!beforeStats || !afterStats) {
    return (
      <p className="text-body-13 text-ink-muted">
        Not enough data to compare the spread. One or both scans didn&apos;t
        repeat its questions.
      </p>
    );
  }

  const entries = Object.entries(beforeStats)
    .map(([key, before]) => {
      const after = afterStats[key];
      if (!after) return null;

      const mentionDelta = after.mentionRate - before.mentionRate;
      const [beforeMin, beforeMax] = before.positionSpread;
      const [afterMin, afterMax] = after.positionSpread;

      const bandsOverlap =
        beforeMin != null &&
        beforeMax != null &&
        afterMin != null &&
        afterMax != null &&
        afterMin <= beforeMax &&
        afterMax >= beforeMin;

      const oneSampleChange =
        before.runCount > 0 &&
        Math.abs(mentionDelta) <= (100 / before.runCount) + 1;

      const withinVariation = bandsOverlap || oneSampleChange;

      return { key, before, after, mentionDelta, withinVariation };
    })
    .filter(Boolean) as {
    key: string;
    before: RepeatStats;
    after: RepeatStats;
    mentionDelta: number;
    withinVariation: boolean;
  }[];

  if (entries.length === 0) {
    return (
      <p className="text-body-13 text-ink-muted">
        The two scans don&apos;t share any questions, so there&apos;s nothing to
        compare.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {entries.slice(0, 5).map((e) => (
        <li key={e.key} className="rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="line-clamp-2 text-body-13 text-ink">{e.key}</p>
          <p className="numeric mt-1 text-body-13 text-ink-muted">
            Named in {e.before.mentionRate}% of runs → {e.after.mentionRate}% ·{" "}
            {e.before.runCount} → {e.after.runCount} runs
          </p>
          <p
            className={`mt-1.5 flex items-center gap-1.5 text-body-13 font-[500] ${
              e.withinVariation ? "text-ink-secondary" : "text-accent"
            }`}
          >
            <ToneIcon tone={e.withinVariation ? "neutral" : "good"} size={12} />
            {e.withinVariation
              ? "Within the variation we measured"
              : "Outside the variation we measured on this question"}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ── One side of the before/after ──────────────────────────────────────── */

function Side({
  label,
  date,
  score,
  rank,
  runs,
}: {
  label: string;
  date: string | undefined;
  score: number | null;
  rank: number | null;
  runs: number | null;
}) {
  return (
    <div className="min-w-0">
      <p className="text-body-13 text-ink-muted">
        {label} <span className="text-ink-muted">· {formatDate(date)}</span>
      </p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="numeric text-title-24 text-ink">{score ?? "—"}</span>
        {score != null && <span className="text-body-13 text-ink-muted">/ 100</span>}
      </p>
      <p className="mt-0.5 text-body-13 text-ink-muted">
        {rank != null ? `Rank #${rank}` : "Rank not recorded"}
        {runs != null && ` · ${runs} ${runs === 1 ? "run" : "runs"} per question`}
      </p>
    </div>
  );
}

/* ── One finished fix ──────────────────────────────────────────────────── */

function OutcomeCard({
  entry,
  defaultOpen,
}: {
  entry: OutcomeEntry;
  defaultOpen: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const panelId = useId();
  const titleId = useId();
  const { recommendation: rec, beforeScan, afterScan } = entry;

  const scoreDelta =
    rec.scoreAfter != null && rec.scoreBefore != null
      ? rec.scoreAfter - rec.scoreBefore
      : null;

  const runsBefore = beforeScan?.repeatStats
    ? (Object.values(beforeScan.repeatStats)[0]?.runCount ?? 0)
    : null;
  const runsAfter = afterScan?.repeatStats
    ? (Object.values(afterScan.repeatStats)[0]?.runCount ?? 0)
    : null;

  const summary = afterScan?.delta?.summary;
  const moves = summary
    ? (
        [
          ["new", summary.new, "new"],
          ["increased", summary.increased, "cited more"],
          ["decreased", summary.decreased, "cited less"],
          ["lost", summary.lost, "lost"],
          ["stable", summary.stable, "unchanged"],
        ] as const
      ).filter(([, n]) => n > 0)
    : [];

  return (
    <li>
      <article aria-labelledby={titleId} className={PANEL}>
        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
          <div className="min-w-0">
            <h3 id={titleId} className="text-body-17 font-[550] text-ink">
              {rec.action}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-body-13 text-ink-muted">
              <span>Done {formatDate(rec.completedAt)}</span>
              {rec.artefactType && <Tag>{TYPE_LABELS[rec.artefactType] || rec.artefactType}</Tag>}
            </p>
          </div>
          <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
            <p className="flex items-baseline gap-2 text-body-13 text-ink-muted">
              <span className="numeric">
                Score {rec.scoreBefore ?? "—"} → {rec.scoreAfter ?? "—"}
              </span>
              {scoreDelta !== null && <Change value={scoreDelta} />}
            </p>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((v) => !v)}
              className={BTN_QUIET}
            >
              <ChevronDownIcon size={14} className={expanded ? "rotate-180" : ""} />
              {expanded ? "Hide details" : "Details"}
              <span className="sr-only"> for {rec.action}</span>
            </button>
          </div>
        </div>

        <div id={panelId} hidden={!expanded} className="border-t border-white/[0.06] px-5 py-5 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h4 className="text-body-13 font-[550] text-ink">Before and after</h4>
              <div className="mt-3 grid grid-cols-2 gap-4 rounded-[12px] border border-white/[0.07] px-4 py-4">
                <Side
                  label="Before"
                  date={beforeScan?.createdAt}
                  score={rec.scoreBefore}
                  rank={rec.rankBefore}
                  runs={runsBefore}
                />
                <Side
                  label="After"
                  date={afterScan?.createdAt}
                  score={rec.scoreAfter}
                  rank={rec.rankAfter}
                  runs={runsAfter}
                />
              </div>
              {scoreDelta === 0 && rec.scoreBefore === 0 && (
                <p className="mt-2 text-body-13 text-ink-muted">
                  The score was 0 in both scans, so there&apos;s no change to show.
                </p>
              )}

              <h4 className="mt-6 text-body-13 font-[550] text-ink">
                What else changed between these scans
              </h4>
              {afterScan?.delta ? (
                <div className="mt-3">
                  {moves.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {moves.map(([key, n, label]) => (
                        <li key={key}>
                          <Tag>
                            {n} {n === 1 ? "source" : "sources"} {label}
                          </Tag>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-body-13 text-ink-muted">No source changes recorded.</p>
                  )}
                  {afterScan.promptSetFrozen && (
                    <p className="mt-2 text-body-13 text-ink-muted">
                      Both scans used the same buying questions.
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-body-13 text-ink-muted">
                  No comparison yet. Re-scan the brand with the same questions to
                  see what changed.
                </p>
              )}
            </div>

            <div>
              <h4 className="text-body-13 font-[550] text-ink">Run-to-run spread</h4>
              <p className="mt-1 text-body-13 text-ink-muted">
                AI answers vary between runs. Changes inside this spread may be
                normal variation.
              </p>
              <div className="mt-3">
                <NoiseBand
                  beforeStats={beforeScan?.repeatStats}
                  afterStats={afterScan?.repeatStats}
                />
              </div>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

export default function OutcomeRecord({
  entries,
}: {
  entries: OutcomeEntry[];
}) {
  if (entries.length === 0) {
    return (
      <EmptyState
        title="No results yet"
        action={
          <Link href="/app/fix" className={BTN_PRIMARY}>
            Go to Fixes
          </Link>
        }
      >
        When you mark a fix done, we save its before-and-after scores here, so
        you can see what changed.
      </EmptyState>
    );
  }

  return (
    <Group
      id="outcomes"
      title="Finished fixes"
      description="Newest first. We record what changed; we don't claim what caused it."
    >
      <ul className="flex flex-col gap-3">
        {entries.map((entry, i) => (
          <OutcomeCard key={entry.recommendation.id} entry={entry} defaultOpen={i === 0} />
        ))}
      </ul>
    </Group>
  );
}
