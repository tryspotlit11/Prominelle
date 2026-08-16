"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Table, Th, Td, WeightCell } from "@/components/ui/DataTable";
import { DEMO_SCAN } from "@/lib/demo-data";

gsap.registerPlugin(ScrollTrigger);

const ROWS = DEMO_SCAN.sourceList;
const MAX = Math.max(...ROWS.map((r) => r.citationCount));

/* The page's thesis section. Every competitor leads with a score; the actual
   insight is the ledger — a short, specific list of domains that assemble
   the answer. Scrubbing it to scroll makes the reader walk the list rather
   than skim it. */
export default function Gatekeepers() {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(scope);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-gk-row]", scope.current);

      gsap.set(rows, { opacity: 0.18 });
      gsap.to(rows, {
        opacity: 1,
        stagger: 0.5,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          start: "top 72%",
          end: "bottom 78%",
          scrub: 0.6,
        },
      });

      gsap.from("[data-gk-bar]", {
        scaleX: 0,
        transformOrigin: "left",
        stagger: 0.5,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          start: "top 72%",
          end: "bottom 78%",
          scrub: 0.6,
        },
      });
    });

    /* revert() also kills the ScrollTriggers created inside — required for
       React 19 StrictMode's double-invoked effects. */
    return () => mm.revert();
  }, []);

  return (
    <section className="relative px-6 py-28 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
        {/* sticky argument */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            the gatekeepers
          </p>
          <h2 className="text-title-32 text-ink">
            AI doesn&apos;t rank websites. It assembles answers from a
            shortlist.
          </h2>
          <p className="mt-5 max-w-[46ch] text-body-17 text-ink-secondary">
            Ask an AI which tool to buy and it doesn&apos;t crawl the category.
            It pulls from a dozen or so pages it already trusts — review
            aggregators, roundups, forums. That shortlist is the whole game,
            and it&apos;s almost never your own site.
          </p>
          <p className="mt-5 max-w-[46ch] text-body-15 text-ink-muted">
            Here&apos;s a real one, for a mid-size email marketing brand.
            Twelve domains. They&apos;re on one.
          </p>
        </div>

        {/* the ledger — a real table, not a card stack. This is the form the
            data already has, and it reads as measured rather than marketed. */}
        <div ref={scope}>
          <Table>
            <thead>
              <tr>
                <Th className="w-8" />
                <Th>source</Th>
                <Th align="right" className="w-28">
                  cited
                </Th>
                <Th align="right" className="w-24">
                  status
                </Th>
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:border-0">
              {ROWS.map((r, i) => (
                <tr
                  key={r.domain}
                  data-gk-row
                  className="transition-colors duration-200 hover:bg-white/[0.022]"
                >
                  <Td className="w-8 pr-2">
                    <span className="label-mono numeric text-ink-faint">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </Td>
                  <Td>
                    <span
                      className={`font-mono text-body-15 ${
                        r.brandPresent ? "text-accent" : "text-ink"
                      }`}
                    >
                      {r.domain}
                    </span>
                  </Td>
                  <Td align="right" className="w-28">
                    <WeightCell
                      value={r.citationCount}
                      max={MAX}
                      bar={
                        <span
                          data-gk-bar
                          className="block h-full rounded-full bg-ink-faint"
                          style={{
                            transform: `scaleX(${r.citationCount / MAX})`,
                            transformOrigin: "left",
                          }}
                        />
                      }
                    />
                  </Td>
                  <Td align="right" className="w-24">
                    <span
                      className={`label-mono inline-flex items-center gap-1.5 ${
                        r.brandPresent ? "text-accent" : "text-ink-faint"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          r.brandPresent ? "bg-accent" : "bg-ink-faint/50"
                        }`}
                        aria-hidden
                      />
                      {r.brandPresent ? "on it" : "missing"}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>

          {/* the urgency lives here, in the count — not in eleven red rows */}
          <p className="mt-6 text-body-17 text-ink-secondary">
            <span className="numeric text-title-32 text-ink">11</span>
            <span className="numeric text-title-32 text-ink-faint">/12</span>{" "}
            sources assembled this category without them.
          </p>
        </div>
      </div>
    </section>
  );
}
