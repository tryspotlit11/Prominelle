"use client";

import * as m from "motion/react-m";
import Favicon from "@/components/home/Favicon";
import { DEMO_SCAN, RIVAL_NAMES } from "@/lib/demo-data";

/* The whole argument for Prominelle in one picture: a question goes in, a
   short list of other people's pages is read, and the answer names whoever
   those pages named. Built from a real answer that leaves Tally out
   (lib/demo-data.ts) so every name matches the other fragments. It draws itself
   once, left to right, then stays still. */

const Q = DEMO_SCAN.questions[1];
const BRAND = DEMO_SCAN.brandName;
const NAMES = RIVAL_NAMES;
const NAME_RE = new RegExp(`(${NAMES.join("|")})`, "g");
const OWN_READ = Q.citations.some((c) => c.domain === DEMO_SCAN.domain);

const EASE = [0.16, 1, 0.3, 1] as const;

const col = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.45, ease: EASE },
  }),
};

const row = {
  hidden: { opacity: 0, x: -8 },
  show: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, delay: 0.55 + i * 0.12, ease: EASE },
  }),
};

export default function AnswerAnatomy() {
  return (
    <figure className="m-0">
      <m.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        className="surface-premium relative overflow-hidden rounded-[24px] p-4 sm:p-6 lg:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 60% at 50% 0%, rgb(214 227 255 / 0.04), transparent 70%)",
          }}
        />

        <div className="relative grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1.2fr)] lg:items-stretch lg:gap-0">
          {/* 1 · the question */}
          <m.div variants={col} custom={0} className="flex min-w-0 flex-col">
            <Step n={1} label="A buyer asks AI" />
            <div className="mt-3 flex flex-1 flex-col justify-center rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-ink-secondary">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c1-4 4.2-6 8-6s7 2 8 6" />
                  </svg>
                </span>
                <p className="text-body-17 font-[500] text-ink">&ldquo;{Q.question}&rdquo;</p>
              </div>
            </div>
          </m.div>

          <Connector delay={0.35} />

          {/* 2 · the pages it read */}
          <m.div variants={col} custom={1} className="flex min-w-0 flex-col">
            <Step n={2} label="It reads a few pages" />
            <ul className="mt-3 flex flex-1 flex-col justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
              {Q.citations.map((c, i) => (
                <m.li
                  key={c.url}
                  variants={row}
                  custom={i}
                  className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5"
                >
                  <span className="numeric flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-accent/15 text-[11px] font-[550] text-accent">
                    {i + 1}
                  </span>
                  <Favicon domain={c.domain} size={18} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-15 text-ink">{c.domain}</span>
                    <span className="block truncate text-body-13 text-ink-muted">{c.title}</span>
                  </span>
                </m.li>
              ))}
              {!OWN_READ && (
                <m.li
                  variants={row}
                  custom={Q.citations.length}
                  className="flex items-center gap-3 rounded-xl border border-dashed border-white/[0.1] px-3 py-2.5"
                >
                  <span aria-hidden className="h-5 w-5 shrink-0" />
                  <Favicon domain={DEMO_SCAN.domain} size={18} />
                  <span className="min-w-0 flex-1 truncate text-body-15 text-ink-muted">
                    {DEMO_SCAN.domain}
                  </span>
                  <span className="shrink-0 text-body-13 text-ink-muted">Not read</span>
                </m.li>
              )}
            </ul>
          </m.div>

          <Connector delay={0.8} />

          {/* 3 · the answer */}
          <m.div variants={col} custom={2} className="flex min-w-0 flex-col">
            <Step n={3} label="It answers from them" />
            <div className="mt-3 flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
              <p className="whitespace-pre-line text-body-15 text-ink-secondary">
                {Q.text.split(NAME_RE).map((part, i) =>
                  NAMES.includes(part) ? (
                    <span key={i} className="rounded-[5px] bg-white/[0.08] px-1 font-[500] text-ink">
                      {part}
                    </span>
                  ) : (
                    <span key={i}>{part}</span>
                  ),
                )}
                <span className="numeric ml-1 align-super text-[10px] font-[550] text-accent">
                  {Q.citations.map((_, i) => i + 1).join(" ")}
                </span>
              </p>
              <p className="flex items-center gap-2 border-t border-white/[0.06] pt-3.5 text-body-13 text-ink-muted">
                <span aria-hidden className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white/[0.06]">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </span>
                <span>
                  <span className="text-ink-secondary">{BRAND}</span> is not named
                </span>
              </p>
            </div>
          </m.div>
        </div>
      </m.div>
      <figcaption className="mt-4 text-center text-body-13 text-ink-muted">
        A real ChatGPT answer from January 2027, shortened. Every page it cited
        belongs to another form builder, and {BRAND} is left out.
      </figcaption>
    </figure>
  );
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <p className="flex items-center gap-2.5 text-body-13 font-[500] text-ink-secondary">
      <span className="numeric flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.12] text-[12px] text-ink">
        {n}
      </span>
      {label}
    </p>
  );
}

/* A short line between columns that draws in as each step lands —
   horizontal on desktop, vertical when the columns stack. */
function Connector({ delay }: { delay: number }) {
  return (
    <div aria-hidden className="flex items-center justify-center py-0.5 lg:w-10 lg:pt-9">
      <span className="relative block h-5 w-px overflow-hidden bg-white/[0.08] lg:h-px lg:w-full">
        <m.span
          className="absolute inset-0 origin-top bg-accent/70 lg:origin-left"
          variants={{
            hidden: { scale: 0 },
            show: { scale: 1, transition: { duration: 0.6, delay, ease: EASE } },
          }}
        />
      </span>
    </div>
  );
}
