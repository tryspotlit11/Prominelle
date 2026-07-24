"use client";

import type { QuestionResult } from "@/lib/scoring";

export default function ReportBreakdown({
  questions,
}: {
  questions: QuestionResult[];
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">
        Question-by-question breakdown
      </h3>
      <div className="space-y-2.5">
        {questions.map((q, i) => (
          <div
            key={i}
            className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors duration-200 hover:border-[var(--border-strong)]"
          >
            <div className="flex items-start gap-3">
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{
                  color: q.mentioned ? "var(--score-high)" : "var(--score-low)",
                  backgroundColor: q.mentioned
                    ? "rgba(14,159,110,0.09)"
                    : "rgba(220,38,38,0.09)",
                }}
              >
                {q.mentioned ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--ink)] leading-relaxed">
                  &ldquo;{q.question}&rdquo;
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                  {q.mentioned ? (
                    <span className="rounded-full bg-[rgba(14,159,110,0.09)] text-[var(--score-high)] px-2.5 py-0.5 font-medium">
                      Mentioned{q.position ? ` #${q.position}` : ""}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[rgba(220,38,38,0.09)] text-[var(--score-low)] px-2.5 py-0.5 font-medium">
                      Not mentioned
                    </span>
                  )}
                  {q.competitorsMentioned.length > 0 && (
                    <span className="rounded-full bg-[var(--surface-alt)] text-[var(--ink-secondary)] px-2.5 py-0.5">
                      Competitors: {q.competitorsMentioned.join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
