"use client";

import { useState } from "react";
import {
  splitHighlight,
  excerpt,
  bestEvidenceIndex,
  type Evidence,
} from "@/lib/verdict";

/* All four questions, one open answer.

   The rail is the transparency half — a reader can check that these are
   buyer questions rather than something chosen to flatter or damn the
   brand, and the named/absent flag lets them scan the whole result in one
   pass. The quote below is the evidence half: the model's own sentence,
   which is the thing no free tool in this category shows. Reviews of
   HubSpot's and Ahrefs' free checkers make the same complaint — a score
   arrives with no answer behind it.

   Opening on the sharpest question rather than the first one means the
   default view is the one worth forwarding. */

export default function EvidencePanel({ items }: { items: Evidence[] }) {
  const [selected, setSelected] = useState(() => bestEvidenceIndex(items));
  const active = items[selected];

  return (
    <div className="flex h-full flex-col">
      {/* ── the four questions ── */}
      <ol className="flex flex-col border-b border-hairline">
        {items.map((e, i) => {
          const isActive = i === selected;
          return (
            <li key={e.question}>
              <button
                type="button"
                onClick={() => setSelected(i)}
                aria-current={isActive}
                className={`flex w-full cursor-pointer items-center gap-3 border-l-2 px-4 py-2 text-left transition-colors duration-150 sm:px-5 ${
                  isActive
                    ? "border-accent bg-accent-soft"
                    : "border-transparent hover:bg-white/[0.022]"
                }`}
              >
                <span className="label-mono numeric w-5 shrink-0 text-ink-faint">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <span
                  className={`min-w-0 flex-1 truncate text-body-13 ${
                    isActive ? "text-ink" : "text-ink-secondary"
                  }`}
                >
                  {e.question}
                </span>

                {/* the branded question is flagged: we put the brand name in
                    it, so "named" there proves nothing about visibility */}
                {e.type === "brand" && (
                  <span className="label-mono hidden shrink-0 text-ink-faint sm:block">
                    branded
                  </span>
                )}

                <span
                  className={`label-mono flex w-14 shrink-0 items-center justify-end gap-1.5 ${
                    e.youNamed ? "text-accent" : "text-ink-faint"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      e.youNamed ? "bg-accent" : "bg-ink-faint/40"
                    }`}
                    aria-hidden
                  />
                  {e.youNamed ? "named" : "absent"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* ── the selected answer, verbatim ── */}
      {active && (
        <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
          {active.text ? (
            <>
              <blockquote className="flex-1 border-l-2 border-hairline-loud pl-3.5">
                <p className="text-body-13 whitespace-pre-line text-ink">
                  {splitHighlight(
                    excerpt(active.text, active.named, 260),
                    active.named,
                  ).map((s, i) =>
                    s.hit ? (
                      <mark
                        key={i}
                        className="bg-accent-soft px-[3px] font-[590] text-accent"
                      >
                        {s.t}
                      </mark>
                    ) : (
                      <span key={i}>{s.t}</span>
                    ),
                  )}
                </p>
              </blockquote>

              <p
                className={`mt-3.5 flex items-start gap-2 text-body-13 font-[590] ${
                  active.youNamed ? "text-accent" : "text-ink"
                }`}
              >
                <span
                  className={`mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ${
                    active.youNamed ? "bg-accent" : "bg-ink-faint"
                  }`}
                  aria-hidden
                />
                {verdict(active)}
              </p>
            </>
          ) : (
            <p className="text-body-13 text-ink-muted">
              No answer was returned for this question.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function verdict(e: Evidence): string {
  if (e.youNamed) {
    if (e.type === "brand") {
      return e.named.length > 0
        ? `Named — but we asked about you by name. It also named ${list(e.named)}.`
        : "Named — but we asked about you by name, so this measures recall, not visibility.";
    }
    return e.named.length > 0
      ? `You were named — alongside ${list(e.named)}.`
      : "You were named in this answer.";
  }
  return e.named.length > 0
    ? `AI named ${list(e.named)}. Not you.`
    : "You were not named in this answer.";
}

function list(names: string[]): string {
  const n = names.slice(0, 3);
  if (n.length === 1) return n[0];
  if (n.length === 2) return `${n[0]} and ${n[1]}`;
  return `${n[0]}, ${n[1]} and ${n[2]}`;
}
