"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScoreGauge from "@/components/ui/ScoreGauge";
import Chip from "@/components/ui/Chip";
import { DEMO_SCAN } from "@/lib/demo-data";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { key: "score", label: "The score", blurb: "Where you stand, and against whom." },
  { key: "sources", label: "The source list", blurb: "Every domain the answer was built from." },
  { key: "worklist", label: "The worklist", blurb: "Ranked by how much one placement moves you." },
  { key: "fanout", label: "The fan-out map", blurb: "The searches running behind the question." },
];

export default function TheArtifact() {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    /* Pin only on desktop with no reduced-motion preference.
       We pin the outer section (scope.current) — not a child — so GSAP
       gets a single, stable pin target whose dimensions it can measure
       reliably at effect time. Child-pin + parent-trigger combinations can
       mis-measure when the DOM reflows after Lenis or fonts settle. */
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", scope.current);
      const markers = gsap.utils.toArray<HTMLElement>("[data-step]", scope.current);

      gsap.set(panels.slice(1), { autoAlpha: 0, y: 24 });
      gsap.set(markers.slice(1), { opacity: 0.32 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scope.current,
          pin: true,           // pin the section itself
          pinSpacing: true,
          start: "top top",
          end: "+=280%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      /* Each step is a 0.5-unit window inside the 3-unit timeline:
         transition 0→1 at position 0, 1→2 at position 1, 2→3 at position 2. */
      panels.forEach((panel, i) => {
        if (i === 0) return;
        const pos = i - 1;
        tl.to(panels[i - 1], { autoAlpha: 0, y: -24, duration: 0.5 }, pos)
          .to(markers[i - 1], { opacity: 0.32, duration: 0.5 }, pos)
          .to(panel, { autoAlpha: 1, y: 0, duration: 0.5 }, pos)
          .to(markers[i], { opacity: 1, duration: 0.5 }, pos);
      });

      return () => tl.kill();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={scope}
      className="plate-sunken relative border-y border-hairline lg:flex lg:h-screen lg:items-center"
    >
      <div data-stage className="w-full px-6 py-24 lg:py-0">
        <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20">
          {/* step rail */}
          <div>
            <p className="label-mono mb-4 text-accent">
              <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
              what you get
            </p>
            <h2 className="text-title-32 mb-9 text-ink">
              One page. Four answers.
            </h2>

            <ol className="flex flex-col gap-5">
              {STEPS.map((s, i) => (
                <li key={s.key} data-step className="flex gap-3.5">
                  <span className="label-mono numeric pt-0.5 text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-body-15 font-[590] text-ink">
                      {s.label}
                    </span>
                    <span className="mt-0.5 block text-body-13 text-ink-muted">
                      {s.blurb}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <a
              href="/report/demo"
              className="btn-ghost mt-9 inline-flex px-5 py-2.5 text-body-15 font-[510]"
            >
              Open the full sample report →
            </a>
          </div>

          {/* panels — stacked in flow on mobile, cross-faded on desktop */}
          <div className="relative flex flex-col gap-6 lg:block lg:h-[26rem]">
            <Panel index={0}>
              <div className="flex flex-col items-center gap-7 sm:flex-row sm:gap-10">
                <ScoreGauge score={DEMO_SCAN.score} size={176} />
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
            </Panel>

            <Panel index={1}>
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
            </Panel>

            <Panel index={2}>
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
            </Panel>

            <Panel index={3}>
              <PanelTitle>Fan-out map</PanelTitle>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {DEMO_SCAN.fanOutQueries.slice(0, 11).map((q) => (
                  <Chip key={q} tone="quiet" mono className="normal-case">
                    {q}
                  </Chip>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </section>
  );
}

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <p className="label-mono text-ink-faint">{children}</p>;
}

function Panel({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  return (
    <div
      data-panel
      className="rounded-panel border border-hairline bg-surface p-6 shadow-panel sm:p-7 lg:absolute lg:inset-0 lg:flex lg:flex-col lg:justify-center"
      style={{ zIndex: 10 - index }}
    >
      {children}
    </div>
  );
}
