"use client";

import { useState } from "react";
import type { Recommendation } from "@/lib/recommendations";
import type { ScanData } from "@/lib/store";
import type { RepeatStats } from "@/lib/variants";

interface OutcomeEntry {
  recommendation: Recommendation;
  beforeScan: (ScanData & { id: string }) | null;
  afterScan: (ScanData & { id: string }) | null;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
        Not enough data to show the noise band — repeat stats not available for
        one or both scans.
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
        No matching questions between both scans to compare variance.
      </p>
    );
  }

  return (
    <div className="grid gap-2">
      {entries.slice(0, 5).map((e) => (
        <div
          key={e.key}
          className="rounded-sm border border-hairline px-3 py-2"
        >
          <p className="text-body-13 text-ink-secondary line-clamp-1">
            {e.key}
          </p>
          <div className="mt-1 flex flex-wrap gap-3">
            <span className="text-[11px] text-ink-faint">
              mention rate: {e.before.mentionRate}% →{" "}
              {e.after.mentionRate}%
            </span>
            <span className="text-[11px] text-ink-faint">
              runs: {e.before.runCount}× → {e.after.runCount}×
            </span>
          </div>
          <p
            className={`mt-1 text-body-13 font-[510] ${e.withinVariation ? "text-ink-muted" : "text-accent"}`}
          >
            {e.withinVariation
              ? "Within the variation we measured"
              : "Outside the variation we measured on this question"}
          </p>
        </div>
      ))}
    </div>
  );
}

function OutcomeCard({ entry }: { entry: OutcomeEntry }) {
  const [expanded, setExpanded] = useState(true);
  const { recommendation: rec, beforeScan, afterScan } = entry;

  const scoreDelta =
    rec.scoreAfter != null && rec.scoreBefore != null
      ? rec.scoreAfter - rec.scoreBefore
      : null;
  const rankDelta =
    rec.rankAfter != null && rec.rankBefore != null
      ? rec.rankBefore - rec.rankAfter
      : null;

  return (
    <div className="rounded-card border border-hairline">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="text-body-15 font-[590] text-ink">{rec.action}</p>
          <p className="mt-0.5 text-body-13 text-ink-muted">
            Completed {formatDate(rec.completedAt)}
          </p>
        </div>
        {scoreDelta !== null && (
          <span
            className={`label-mono mx-3 ${scoreDelta > 0 ? "text-emerald-500" : scoreDelta < 0 ? "text-red-400" : "text-ink-faint"}`}
          >
            {scoreDelta > 0 ? "+" : ""}
            {scoreDelta}
          </span>
        )}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`shrink-0 text-ink-faint transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-hairline px-5 py-4">
          <div className="grid gap-4">
            {/* Block 1: The fix */}
            <div className="rounded-sm border border-hairline p-3">
              <p className="label-mono mb-1.5 text-ink-faint">the fix</p>
              <p className="text-body-13 text-ink">{rec.action}</p>
              {rec.artefactType && (
                <span className="label-mono mt-1 inline-block rounded-sm bg-accent-soft px-2 py-0.5 text-accent">
                  {rec.artefactType}
                </span>
              )}
            </div>

            {/* Block 2: Before / After */}
            <div className="rounded-sm border border-hairline p-3">
              <p className="label-mono mb-2 text-ink-faint">before / after</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="label-mono text-ink-faint">
                    before ({formatDate(beforeScan?.createdAt)})
                  </p>
                  <p className="mt-1 text-title-24 text-ink">
                    {rec.scoreBefore ?? "—"}
                  </p>
                  {rec.rankBefore != null && (
                    <p className="text-body-13 text-ink-muted">
                      Rank #{rec.rankBefore}
                    </p>
                  )}
                  {beforeScan?.repeatStats && (
                    <p className="mt-0.5 text-[11px] text-ink-faint">
                      {Object.values(beforeScan.repeatStats)[0]?.runCount ?? 0}{" "}
                      runs per question
                    </p>
                  )}
                </div>
                <div>
                  <p className="label-mono text-ink-faint">
                    after ({formatDate(afterScan?.createdAt)})
                  </p>
                  <p className="mt-1 text-title-24 text-ink">
                    {rec.scoreAfter ?? "—"}
                  </p>
                  {rec.rankAfter != null && (
                    <p className="text-body-13 text-ink-muted">
                      Rank #{rec.rankAfter}
                    </p>
                  )}
                  {afterScan?.repeatStats && (
                    <p className="mt-0.5 text-[11px] text-ink-faint">
                      {Object.values(afterScan.repeatStats)[0]?.runCount ?? 0}{" "}
                      runs per question
                    </p>
                  )}
                </div>
              </div>
              {scoreDelta !== null && scoreDelta === 0 && rec.scoreBefore === 0 && (
                <p className="mt-2 text-body-13 text-ink-faint">
                  Score is 0 — no delta to render.
                </p>
              )}
            </div>

            {/* Block 3: Noise band */}
            <div className="rounded-sm border border-hairline p-3">
              <p className="label-mono mb-1.5 text-ink-faint">
                run-to-run spread
              </p>
              <NoiseBand
                beforeStats={beforeScan?.repeatStats}
                afterStats={afterScan?.repeatStats}
              />
            </div>

            {/* Block 4: Also changed */}
            <div className="rounded-sm border border-hairline p-3">
              <p className="label-mono mb-1.5 text-ink-faint">
                also changed in the window
              </p>
              {afterScan?.delta ? (
                <div className="grid gap-1">
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {afterScan.delta.summary.new > 0 && (
                      <span className="rounded-sm bg-emerald-500/10 px-2 py-0.5 text-emerald-500">
                        {afterScan.delta.summary.new} new
                      </span>
                    )}
                    {afterScan.delta.summary.increased > 0 && (
                      <span className="rounded-sm bg-accent-soft px-2 py-0.5 text-accent">
                        {afterScan.delta.summary.increased} increased
                      </span>
                    )}
                    {afterScan.delta.summary.decreased > 0 && (
                      <span className="rounded-sm bg-amber-500/10 px-2 py-0.5 text-amber-500">
                        {afterScan.delta.summary.decreased} decreased
                      </span>
                    )}
                    {afterScan.delta.summary.lost > 0 && (
                      <span className="rounded-sm bg-red-400/10 px-2 py-0.5 text-red-400">
                        {afterScan.delta.summary.lost} lost
                      </span>
                    )}
                    {afterScan.delta.summary.stable > 0 && (
                      <span className="rounded-sm bg-surface-alt px-2 py-0.5 text-ink-faint">
                        {afterScan.delta.summary.stable} stable
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-body-13 text-ink-faint">
                    Questions: frozen — identical set both scans
                  </p>
                </div>
              ) : (
                <p className="text-body-13 text-ink-muted">
                  No delta data available — rescan with the same question set to
                  see what changed.
                </p>
              )}
            </div>
          </div>

          {/* Honesty footer */}
          <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
            We record what changed. We don&apos;t claim what caused it.
          </p>
        </div>
      )}
    </div>
  );
}

export default function OutcomeRecord({
  entries,
}: {
  entries: OutcomeEntry[];
}) {
  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-card border border-dashed border-hairline-strong px-5 py-16 text-center">
        <div>
          <p className="text-body-15 font-[510] text-ink-muted">
            No completed fixes yet
          </p>
          <p className="mt-1 max-w-[42ch] text-body-13 text-ink-faint">
            When you mark a fix as done, we freeze the measurement window and
            record what changes in your next scan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {entries.map((entry) => (
        <OutcomeCard key={entry.recommendation.id} entry={entry} />
      ))}
    </div>
  );
}
