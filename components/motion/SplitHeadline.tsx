"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

/* Line-by-line mask reveal — the effect GSAP's `mask:"lines"` gives for free
   by wrapping each line in a clipped element.

   Three things have to line up or the masks visibly break:
   1. next/font uses display:swap, so Inter lands AFTER first paint. Splitting
      before that measures the fallback's line boxes and every line re-breaks.
      Hence document.fonts.ready.
   2. autoSplit re-splits on resize/font change; returning the tween from
      onSplit lets GSAP kill the old one first.
   3. matchMedia gates the whole thing on prefers-reduced-motion, and
      mm.revert() in cleanup makes it safe under React 19 StrictMode's
      double-invoked effects. */
export default function SplitHeadline({
  children,
  className = "",
  delay = 0,
  as: Tag = "h1",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "p";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let mm: gsap.MatchMedia | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !ref.current) return;
      gsap.set(ref.current, { autoAlpha: 1 });

      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "split-line",
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              opacity: 0,
              duration: 0.95,
              stagger: 0.085,
              delay,
              ease: "expo.out",
            });
          },
        });
        return () => split.revert();
      });
    });

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, [delay]);

  return (
    <Tag
      ref={ref as never}
      className={className}
      /* Hidden until fonts resolve so the fallback face never flashes at the
         wrong metrics; the .then() above turns it back on. JS-off users get
         the noscript rule in layout.tsx. */
      style={{ visibility: "hidden" }}
      data-reveal
    >
      {children}
    </Tag>
  );
}
