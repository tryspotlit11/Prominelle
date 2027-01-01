"use client";

import { useEffect, useState } from "react";

/* The four steps, stuck under the header while you read them (Peec's best
   idea). It only marks where you are: without JS it is four plain links. */
export default function StepBar({ steps }: { steps: { id: string; label: string }[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = steps.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      /* a thin line 40% down the screen: exactly one step crosses it */
      { rootMargin: "-40% 0px -59% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [steps]);

  return (
    <nav aria-label="How it works, step by step" className="pointer-events-none sticky top-0 z-30 flex justify-center bg-gradient-to-b from-bg from-70% to-transparent pb-6 pt-[84px]">
      <ol className="pointer-events-auto flex rounded-full border border-white/[0.1] bg-[#111]/90 p-1 shadow-float backdrop-blur-md">
        {steps.map((s, k) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={k === active ? "step" : undefined}
              className={`flex min-h-10 items-center gap-2 rounded-full px-3 text-body-13 font-[500] transition-colors duration-200 sm:px-5 ${
                k === active ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              <span aria-hidden className={`hidden h-1.5 w-1.5 rounded-full sm:block ${k === active ? "bg-spot" : "bg-white/20"}`} />
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
