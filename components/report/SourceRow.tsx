"use client";

import * as m from "motion/react-m";
import { Td, WeightCell } from "@/components/ui/DataTable";
import type { SourceEntry } from "@/lib/citations";

export default function SourceRow({
  entry,
  index,
  max,
}: {
  entry: SourceEntry;
  index: number;
  max: number;
}) {
  const title = entry.titles[0];
  const delay = Math.min(index, 12) * 0.035;

  return (
    <m.tr
      data-reveal
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group transition-colors duration-200 hover:bg-white/[0.022]"
    >
      <Td className="w-9 pr-2">
        <span className="label-mono numeric text-ink-faint">
          {String(index + 1).padStart(2, "0")}
        </span>
      </Td>

      <Td>
        <a
          href={entry.urls[0]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-body-15 text-ink underline-offset-4 hover:underline"
        >
          {entry.domain}
        </a>
        {title && (
          /* titles[] was always captured and never rendered — free density,
             and it makes each row read as researched rather than scraped */
          <span className="mt-0.5 block max-w-[34ch] truncate text-body-13 text-ink-muted">
            {title}
          </span>
        )}
      </Td>

      <Td align="right" className="w-32">
        <WeightCell
          value={entry.citationCount}
          max={max}
          bar={
            <m.span
              className="block h-full rounded-full bg-ink-faint"
              style={{ transformOrigin: "left" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: entry.citationCount / max }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: delay + 0.1, ease: [0.16, 1, 0.3, 1] }}
            />
          }
        />
      </Td>

      <Td align="right" className="w-24">
        <span
          className={`label-mono inline-flex items-center gap-1.5 ${
            entry.brandPresent ? "text-accent" : "text-ink-faint"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              entry.brandPresent ? "bg-accent" : "bg-ink-faint/50"
            }`}
            aria-hidden
          />
          {entry.brandPresent ? "on it" : "missing"}
        </span>
      </Td>
    </m.tr>
  );
}
