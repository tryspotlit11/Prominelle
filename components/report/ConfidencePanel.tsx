"use client";

import type { RepeatStats } from "@/lib/variants";
import type { QuestionData } from "@/lib/store";

interface Props {
  repeatStats: Record<string, RepeatStats>;
  questions: QuestionData[];
}

function RunDots({ stats }: { stats: RepeatStats }) {
  return (
    <span className="inline-flex items-center gap-1">
      {stats.positions.map((pos, i) => {
        const mentioned = pos !== null;
        return (
          <span
            key={i}
            className={[
              "inline-block h-2.5 w-2.5 rounded-full",
              mentioned ? "bg-accent" : "bg-ink-faint/30",
            ].join(" ")}
            title={mentioned ? (pos === -1 ? `Run ${i + 1}: named` : `Run ${i + 1}: #${pos}`) : `Run ${i + 1}: not named`}
          />
        );
      })}
    </span>
  );
}

function positionLabel(pos: number): string {
  if (pos <= 3) return "Top 3";
  if (pos <= 10) return "#4–10";
  return `#${pos}`;
}

export default function ConfidencePanel({ repeatStats, questions }: Props) {
  const entries = Object.entries(repeatStats).filter(([, s]) => s.runCount > 0);

  if (entries.length === 0) return null;

  const totalRuns = entries.reduce((sum, [, s]) => sum + s.runCount, 0);

  return (
    <div className="divide-y divide-hairline">
      {entries.map(([slot, stats]) => {
        const q = questions.find(q => q.slot === slot);
        const question = q?.question ?? slot;
        const mentionCount = stats.positions.filter(p => p !== null).length;
        const posLabels = stats.positions
          .filter((p): p is number => p !== null && p > 0)
          .map(positionLabel);

        return (
          <div key={slot} className="px-5 py-4">
            <p className="text-body-13 font-[590] text-ink">
              &ldquo;{question}&rdquo;
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <RunDots stats={stats} />
              <span className="label-mono text-ink-secondary">
                Named in {mentionCount} of {stats.runCount} runs
              </span>
            </div>
            <p className="mt-1.5 text-body-13 text-ink-muted">
              {stats.mentionRate}%
              {posLabels.length > 0 && (
                <> · placement {posLabels.join(", ")}</>
              )}
            </p>
          </div>
        );
      })}
      <div className="px-5 py-3">
        <p className="text-body-13 text-ink-faint">
          Every other tool asks once and prints a number. We ask the same question
          {" "}{entries.length > 0 ? entries[0][1].runCount : 3} times, because
          the answer moves. {totalRuns} total runs across {entries.length} questions.
        </p>
      </div>
    </div>
  );
}
