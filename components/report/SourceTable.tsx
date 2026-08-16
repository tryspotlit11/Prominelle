"use client";

import * as m from "motion/react-m";
import { classifySource, KIND_LABEL } from "@/lib/verdict";
import type { SourceEntry } from "@/lib/citations";

/* The source list, capped and typed.

   Capped because 31 rows is a data dump, not a report — the top eight carry
   the weight and the rest is the most honest thing we have to gate. Typed
   because Peec is the only tool in the category that labels what kind of
   page each citation is, and that label is what turns a list into a plan: a
   listicle is a page you pitch, a community thread is one you join.

   Built as a list rather than a table so it never hands a phone a sideways
   scroll — the same reason the rankings panel is a list. */

function Lock() {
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
      aria-hidden
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function SourceTable({
  sources,
  hidden,
}: {
  sources: SourceEntry[];
  hidden: number;
}) {
  const max = Math.max(...sources.map((s) => s.citationCount), 1);

  return (
    <ol className="flex flex-col">
      {sources.map((s, i) => {
        const kind = classifySource(s);
        const delay = Math.min(i, 10) * 0.03;

        return (
          <m.li
            key={s.domain}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "0px 0px -6% 0px" }}
            transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3 border-b border-hairline px-4 py-2.5 transition-colors duration-200 hover:bg-white/[0.022] sm:px-5"
          >
            <span className="label-mono numeric w-5 shrink-0 text-ink-faint">
              {String(i + 1).padStart(2, "0")}
            </span>

            <a
              href={s.urls[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate font-mono text-body-13 text-ink underline-offset-4 hover:underline"
            >
              {s.domain}
            </a>

            <span className="label-mono hidden w-20 shrink-0 text-ink-faint sm:block">
              {KIND_LABEL[kind]}
            </span>

            <span className="hidden h-[3px] w-12 shrink-0 overflow-hidden rounded-full bg-white/[0.07] sm:block">
              <m.span
                className="block h-full rounded-full bg-ink-faint"
                style={{ transformOrigin: "left" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: s.citationCount / max }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.7,
                  delay: delay + 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            </span>

            <span className="numeric label-mono w-5 shrink-0 text-right text-ink-muted">
              {s.citationCount}
            </span>

            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                s.brandPresent ? "bg-accent" : "bg-ink-faint/40"
              }`}
              title={s.brandPresent ? "you're on it" : "you're missing"}
              aria-label={s.brandPresent ? "you're on it" : "you're missing"}
            />
          </m.li>
        );
      })}

      {/* Trakkr keeps locked rows in place rather than hiding them — the
          empty slot is what asks the question a marketing page can't */}
      {hidden > 0 && (
        <li className="flex items-center gap-2 px-4 py-2.5 sm:px-5">
          <span className="label-mono flex items-center gap-1.5 text-ink-faint">
            <Lock />
            {hidden} more {hidden === 1 ? "source" : "sources"}
          </span>
        </li>
      )}
    </ol>
  );
}
