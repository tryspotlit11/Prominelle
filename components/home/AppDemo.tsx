"use client";

import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useTransform } from "motion/react";

/* The hero's product window: the real signed-in Overview, not a mock-up.
   /demo renders the app's own shell and OverviewReport from eight weekly
   scans of a fictional brand (lib/demo-report.ts), and this window shows it
   in an iframe, laid out at desktop size and scaled to fit, so every chart,
   number and label is exactly what a customer sees after signing in.

   Performance: the iframe only loads when the window nears the viewport
   (never before the hero has painted), and fades in over a quiet skeleton.
   Interaction: the sample is clickable but asleep until clicked, so page
   scrolling never gets caught inside it. */

const DESK_W = 1440;
const DESK_H = 940;
const PHONE_H = 780;

export default function AppDemo() {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [idle, setIdle] = useState(false);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState(false);

  /* The window leans back and straightens as it scrolls in. */
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "start 0.28"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [36, 0]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  /* The sample is a whole second page. It waits until the homepage itself has
     loaded and the browser has a free moment, so typing in the scan box
     never competes with it. */
  useEffect(() => {
    let id = 0;
    const later = () => {
      id = window.setTimeout(() => setIdle(true), 600);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", later);
    };
  }, []);

  /* Phones get the app's own phone layout at full size; anything wider gets
     the desktop app, scaled down like a window seen across a desk. */
  const phone = width > 0 && width < 640;
  const vw = phone ? width : DESK_W;
  const vh = phone ? PHONE_H : DESK_H;
  const k = phone || !width ? 1 : width / DESK_W;

  return (
    <div ref={frame} className="relative" style={{ perspective: 1800 }}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[8%] top-[6%] bottom-[10%] rounded-full bg-[rgb(214_227_255/0.08)] blur-[110px]"
      />
      <m.div style={{ rotateX, scale, y, transformOrigin: "50% 0%" }} className="relative will-change-transform">
        {/* Just the app in a thin frame, no fake browser bar (Profound, Peec) */}
        <div className="overflow-hidden rounded-[14px] border border-white/[0.1] bg-bg text-left shadow-[0_0_0_1px_rgb(0_0_0/0.6),0_40px_120px_-40px_rgb(0_0_0/0.95)]">

          {/* the app */}
          <div ref={stage} className="relative overflow-hidden bg-bg" style={{ height: width ? vh * k : undefined, aspectRatio: width ? undefined : `${DESK_W} / ${DESK_H}` }}>
            <Skeleton hidden={ready} />
            {near && idle && width > 0 && (
              <iframe
                key={phone ? "phone" : "desk"}
                src="/demo"
                title="Prominelle sample dashboard: the Overview of a fictional brand"
                tabIndex={live ? 0 : -1}
                onLoad={() => setReady(true)}
                className={`absolute left-0 top-0 origin-top-left border-0 bg-bg transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
                style={{ width: vw, height: vh, transform: k === 1 ? undefined : `scale(${k})` }}
              />
            )}

            {!live && (
              <button
                type="button"
                onClick={() => setLive(true)}
                aria-label="Explore the sample dashboard"
                className="group absolute inset-0 flex cursor-pointer items-end justify-center pb-8"
              >
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg via-bg/70 to-transparent" />
                <span className="relative inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-surface-raised/90 px-4 py-2 text-body-13 font-[500] text-ink shadow-float backdrop-blur-md transition-transform duration-200 group-hover:-translate-y-0.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="text-accent">
                    <path d="M9 3.5v10.2l2.6-2.4 1.9 4.4 1.8-.8-1.9-4.3 3.6-.3z" />
                  </svg>
                  Click to explore the real dashboard
                </span>
              </button>
            )}
          </div>
        </div>
      </m.div>
    </div>
  );
}

/* What shows for the half-second before the app paints: the app's own
   outline (sidebar column, header, four cards, a chart), barely there. */
function Skeleton({ hidden }: { hidden: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-0 flex transition-opacity duration-500 ${hidden ? "opacity-0" : "opacity-100"}`}>
      <div className="hidden w-[18%] border-r border-white/[0.05] p-[1.6%] sm:block">
        <div className="h-[3%] w-2/3 rounded bg-white/[0.05]" />
        <div className="mt-[18%] space-y-[10%]">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="h-2 rounded bg-white/[0.035]" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-[2.2%] p-[2.8%]">
        <div className="h-[6%] w-1/3 rounded-lg bg-white/[0.05]" />
        <div className="h-[9%] rounded-xl bg-white/[0.03]" />
        <div className="grid h-[17%] grid-cols-2 gap-[1.5%] sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="rounded-xl bg-white/[0.03]" />
          ))}
        </div>
        <div className="flex-1 rounded-xl bg-white/[0.025]" />
      </div>
    </div>
  );
}
