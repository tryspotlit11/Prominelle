"use client";

import { useState } from "react";
import * as m from "motion/react-m";
import ScoreGauge from "@/components/ui/ScoreGauge";
import Chip from "@/components/ui/Chip";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { DEMO_SCAN } from "@/lib/demo-data";

const STEPS = [
  { key: "score",   label: "The score",       blurb: "Where you stand, and against whom." },
  { key: "sources", label: "The source list",  blurb: "Every domain the answer was built from." },
  { key: "worklist",label: "The worklist",     blurb: "Ranked by how much one placement moves you." },
  { key: "fanout",  label: "The fan-out map",  blurb: "The searches running behind the question." },
];

export default function TheArtifact() {
  const [active, setActive] = useState(0);

  return (
    <section className="plate-sunken relative border-y border-hairline">
      <div className="w-full px-6 py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20">

          {/* ── step rail ───────────────────────────────────────── */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Reveal>
              <p className="label-mono mb-4 text-accent">
                <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
                what you get
              </p>
              <h2 className="text-title-32 mb-9 text-ink">
                One page. Four answers.
              </h2>
            </Reveal>

            <Stagger className="flex flex-col gap-1">
              {STEPS.map((s, i) => (
                <StaggerItem key={s.key}>
                  <button
                    onClick={() => setActive(i)}
                    className={[
                      "group flex w-full gap-3.5 rounded-sm px-3 py-3 text-left transition-colors duration-150",
                      active === i
                        ? "bg-accent/8"
                        : "hover:bg-surface-raised/60",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "label-mono numeric pt-0.5 transition-colors duration-150",
                        active === i ? "text-accent" : "text-ink-faint group-hover:text-accent",
                      ].join(" ")}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span
                        className={[
                          "block text-body-15 font-[590] transition-colors duration-150",
                          active === i ? "text-ink" : "text-ink-secondary",
                        ].join(" ")}
                      >
                        {s.label}
                      </span>
                      <span className="mt-0.5 block text-body-13 text-ink-muted">
                        {s.blurb}
                      </span>
                    </span>
                    {active === i && (
                      <m.span
                        layoutId="step-indicator"
                        className="ml-auto mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                  </button>
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={300}>
              <a
                href="/report/demo"
                className="btn-ghost mt-7 inline-flex px-5 py-2.5 text-body-15 font-[510]"
              >
                Open the full sample report →
              </a>
            </Reveal>
          </div>

          {/* ── panels ──────────────────────────────────────────── */}
          <m.div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.2, delayChildren: 0.05 } },
            }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "0px 0px -6% 0px" }}
          >
            <AnimatedPanel index={0} active={active === 0} onClick={() => setActive(0)}>
              <div className="flex flex-col items-center gap-7 sm:flex-row sm:gap-8">
                <ScoreGauge score={DEMO_SCAN.score} size={152} />
                <div className="min-w-0">
                  <p className="text-title-24 text-ink">
                    #{DEMO_SCAN.rank} of {DEMO_SCAN.totalInCategory} in{" "}
                    {DEMO_SCAN.category}
                  </p>
                  <p className="mt-3 text-body-15 text-ink-secondary">
                    Scored on mention rate, position within the answer, and
                    whether anything you own gets cited at all.
                  </p>
                </div>
              </div>
            </AnimatedPanel>

            <AnimatedPanel index={1} active={active === 1} onClick={() => setActive(1)}>
              <PanelTitle>Source list</PanelTitle>
              <ul className="mt-4">
                {DEMO_SCAN.sourceList.slice(0, 6).map((s, i) => (
                  <li
                    key={s.domain}
                    className="flex items-center justify-between border-b border-hairline py-2.5 last:border-0"
                  >
                    <span className="flex min-w-0 items-baseline gap-3">
                      <span className="label-mono text-ink-faint">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-mono text-body-15 text-ink">
                        {s.domain}
                      </span>
                    </span>
                    <span className="label-mono inline-flex shrink-0 items-center gap-1.5 text-ink-faint">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint/50" aria-hidden />
                      missing
                    </span>
                  </li>
                ))}
              </ul>
            </AnimatedPanel>

            <AnimatedPanel index={2} active={active === 2} onClick={() => setActive(2)}>
              <PanelTitle>Worklist</PanelTitle>
              <ol className="mt-4">
                {DEMO_SCAN.gaps.slice(0, 5).map((g, i) => (
                  <li
                    key={g.domain}
                    className="flex items-center justify-between border-b border-hairline py-3 last:border-0"
                  >
                    <span className="flex min-w-0 items-baseline gap-3">
                      <span className="label-mono text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-mono text-body-15 text-ink">
                        {g.domain}
                      </span>
                    </span>
                    <span className="label-mono numeric shrink-0 text-ink-muted">
                      {g.citationCount}&times; cited
                    </span>
                  </li>
                ))}
              </ol>
            </AnimatedPanel>

            <AnimatedPanel index={3} active={active === 3} onClick={() => setActive(3)}>
              <PanelTitle>Fan-out map</PanelTitle>
              <div className="mt-4 flex flex-wrap gap-1.5 overflow-hidden">
                {DEMO_SCAN.fanOutQueries.slice(0, 4).map((q) => (
                  <Chip key={q} tone="quiet" mono className="normal-case max-w-full truncate">
                    {q}
                  </Chip>
                ))}
              </div>
            </AnimatedPanel>
          </m.div>

        </div>
      </div>
    </section>
  );
}

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <p className="label-mono text-ink-faint">{children}</p>;
}

/* Each panel is a variant child — the parent m.div owns the stagger timing,
   so panels appear one-by-one as soon as the grid enters the viewport. */
function AnimatedPanel({
  active,
  onClick,
  children,
}: {
  index: number;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: 28 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
        },
      }}
      onClick={onClick}
      className={[
        "cursor-pointer rounded-panel border bg-surface p-6 shadow-panel transition-colors duration-200 sm:p-7",
        active ? "border-accent/40" : "border-hairline hover:border-hairline/80",
      ].join(" ")}
    >
      {children}
    </m.div>
  );
}
