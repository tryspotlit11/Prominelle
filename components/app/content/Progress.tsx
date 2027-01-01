"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { STAGE_STEPS } from "@/lib/content/types";

/* While a background step runs: what it is doing (System activity), how
   far along, how long it takes. The steps move with time (the work only
   reports "done"), and the last one stays active until it really is. */

const COPY = {
  researching: {
    title: "Analyzing what ChatGPT trusts",
    sub: "Reading ChatGPT’s answers and every page it cites, plus what people search on",
    time: "20–40 SEC",
    expected: 35,
    icon: "M11 4a7 7 0 1 0 4.4 12.4l4.3 4.3 1.4-1.4-4.3-4.3A7 7 0 0 0 11 4Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z",
  },
  outlining: {
    title: "Creating your outline",
    sub: "Building the structure from the pages you picked and ChatGPT’s own searches, for",
    time: "30–60 SEC",
    expected: 45,
    icon: "M6 3h9l4 4v14H6V3Zm2 5h7v1.6H8V8Zm0 4h8v1.6H8V12Zm0 4h6v1.6H8V16Z",
  },
  writing: {
    title: "Writing your article",
    sub: "Writing every section with real, linked facts, for",
    time: "1–2 MIN",
    expected: 75,
    icon: "M4 20h4L19 9l-4-4L4 16v4Zm11.5-15.5 4 4",
  },
} as const;

export default function Progress({ stage, startedAt, auto = false }: { stage: "researching" | "outlining" | "writing"; startedAt: string; /** "Write it for me": all three steps run in a row */ auto?: boolean }) {
  const c = COPY[stage];
  const steps = STAGE_STEPS[stage];
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const elapsed = Math.max(0, Math.round((now - Date.parse(startedAt)) / 1000));
  const active = Math.min(steps.length - 1, Math.floor((elapsed / c.expected) * steps.length));
  /* eases toward 95% and never claims done */
  const pct = Math.min(95, Math.round(95 * (1 - Math.exp(-elapsed / (c.expected * 0.7)))));

  return (
    <div className="mx-auto w-full max-w-[30rem] rounded-[22px] border border-white/[0.08] bg-[linear-gradient(180deg,rgb(255_255_255/0.04),rgb(255_255_255/0.012))] p-6 text-center shadow-[0_40px_100px_-40px_rgb(0_0_0/0.9)] sm:p-8">
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-[18px] border border-white/[0.08] bg-white/[0.03]">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--spot)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={c.icon} />
        </svg>
        <span className="absolute -bottom-1 -right-1 h-4 w-4 animate-spin rounded-full border-2 border-white/15 border-t-spot" aria-hidden />
      </div>
      <h2 className="mt-5 text-[20px] font-[600] text-ink">{c.title}</h2>
      {auto && <p className="mt-1 text-[12px] text-ink-muted">Step {["researching", "outlining", "writing"].indexOf(stage) + 1} of 3 · you can leave, it will be in <Link href="/app/moves#waiting" className="text-ink-secondary underline underline-offset-2 hover:text-ink">Waiting for you</Link></p>}
      <p className="mx-auto mt-2 max-w-[24rem] text-body-13 leading-relaxed text-ink-muted">
        {c.sub}{" "}
        <span className="inline-flex translate-y-[3px] items-center gap-1 text-ink-secondary">
          <Favicon domain="google.com" size={14} /> Google &amp; <Favicon domain="chatgpt.com" size={14} className="!rounded-full" /> ChatGPT
        </span>
        .
      </p>

      <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
        <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--spot),#f3dca6)] transition-[width] duration-1000 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-[11px] tracking-wide uppercase">
        <span className="text-ink-muted">
          Progress <span className="numeric font-[600] text-spot">{pct}%</span>
        </span>
        <span className="rounded-full border border-white/[0.09] px-2 py-0.5 text-ink-muted">◷ {c.time}</span>
      </div>

      <div className="mt-6 rounded-[14px] border border-white/[0.06] bg-black/20 p-4 text-left">
        <p className="text-[10px] font-[600] tracking-[0.14em] text-ink-faint uppercase">System activity</p>
        <ol className="mt-3 flex flex-col gap-2.5" aria-live="polite">
          {steps.map((s, i) => {
            const done = i < active;
            const on = i === active;
            return (
              <li key={s} className={`flex items-center gap-2.5 text-body-13 ${on ? "text-ink" : done ? "text-ink-muted" : "text-ink-faint"}`}>
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${done ? "bg-accent/20 text-accent" : on ? "" : "border border-white/15"}`}>
                  {done ? (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden>
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  ) : on ? (
                    <span className="dot-ping h-2 w-2 rounded-full bg-spot" />
                  ) : null}
                </span>
                {s}
                {done && <span className="sr-only"> — done</span>}
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-5 text-[12px] text-ink-muted">You can leave this page. Your draft will be in Content. <span className="numeric text-ink-faint">{elapsed}s</span></p>
    </div>
  );
}
