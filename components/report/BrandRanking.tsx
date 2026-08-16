"use client";

import * as m from "motion/react-m";
import type { RankRow } from "@/lib/verdict";

/* Trakkr's RANKINGS panel: a dense list, not a table — rank, name, number,
   and the user's own row pinned in place and highlighted. A list survives a
   narrow column where a four-column table doesn't, which is what lets this
   sit beside the evidence panel instead of below it.

   No position or sentiment column: both need repeated sampling to mean
   anything (published work puts the odds of two identical AI answer
   orderings at roughly 1 in 1,000), so a one-shot report showing "rank #4"
   would be inventing precision. Named-in-N-of-M is the honest version. */

export default function BrandRanking({ rows }: { rows: RankRow[] }) {
  return (
    <ol className="flex flex-col">
      {rows.map((r, i) => (
        <m.li
          key={r.name}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: 0.35,
            delay: Math.min(i, 8) * 0.04,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={`flex items-center gap-3 border-b border-hairline px-4 py-2.5 last:border-0 sm:px-5 ${
            r.isYou ? "bg-accent-soft" : ""
          }`}
        >
          <span className="label-mono numeric w-5 shrink-0 text-ink-faint">
            {String(i + 1).padStart(2, "0")}
          </span>

          <span
            className={`min-w-0 flex-1 truncate text-body-13 ${
              r.isYou ? "font-[590] text-accent" : "text-ink"
            }`}
          >
            {r.name}
            {r.isYou && (
              <span className="label-mono ml-2 text-accent/70">you</span>
            )}
          </span>

          {/* the bar carries the comparison; the ratio carries the fact */}
          <span className="hidden h-[3px] w-12 shrink-0 overflow-hidden rounded-full bg-white/[0.07] sm:block">
            <m.span
              className={`block h-full rounded-full ${
                r.isYou ? "bg-accent" : "bg-ink-faint"
              }`}
              style={{ transformOrigin: "left" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: r.share }}
              viewport={{ once: true }}
              transition={{
                duration: 0.7,
                delay: Math.min(i, 8) * 0.04 + 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </span>

          <span
            className={`numeric label-mono w-10 shrink-0 text-right ${
              r.isYou && r.mentions === 0 ? "text-ink-faint" : "text-ink-muted"
            }`}
          >
            {r.mentions}/{r.total}
          </span>
        </m.li>
      ))}
    </ol>
  );
}
