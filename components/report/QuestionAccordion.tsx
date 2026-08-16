"use client";

import { useState } from "react";
import type { QuestionData } from "@/lib/store";
import Chip from "@/components/ui/Chip";

export default function QuestionAccordion({
  questions,
}: {
  questions: QuestionData[];
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <ul className="flex flex-col">
      {questions.map((q, i) => {
        const isOpen = open === i;
        return (
          <li key={i} className="border-b border-hairline last:border-0">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-start gap-3 py-4 text-left"
            >
              <span
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                style={{
                  background: q.mentioned
                    ? "var(--score-high)"
                    : "var(--score-low)",
                }}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block text-body-15 text-ink">{q.question}</span>
                <span className="mt-2 flex flex-wrap items-center gap-2">
                  <Chip tone={q.mentioned ? "present" : "missing"} mono>
                    {q.position
                      ? `ranked #${q.position}`
                      : q.mentioned
                        ? "mentioned"
                        : "not mentioned"}
                  </Chip>
                  <Chip tone="quiet" mono>
                    {q.type === "brand" ? "brand query" : "category query"}
                  </Chip>
                  <span className="label-mono text-ink-faint">
                    {q.citations.length} sources
                  </span>
                </span>
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className={`mt-1.5 shrink-0 text-ink-muted transition-transform duration-300 ease-signal ${isOpen ? "rotate-180" : ""}`}
                aria-hidden
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {/* 0fr→1fr animates to intrinsic height. The previous maxHeight:200px
                silently clipped the two longest answers. */}
            <div
              className="grid overflow-hidden transition-[grid-template-rows] duration-350 ease-signal"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="min-h-0">
                <div className="pb-5 pl-[18px]">
                  <p className="text-body-15 text-ink-secondary">{q.text}</p>
                  {q.citations.length > 0 && (
                    <div className="mt-4">
                      <p className="label-mono mb-2 text-ink-faint">
                        cited sources
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {[...new Set(q.citations.map((c) => c.domain))].map(
                          (d) => (
                            <Chip key={d} tone="neutral" mono>
                              {d}
                            </Chip>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
