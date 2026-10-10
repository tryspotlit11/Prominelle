"use client";

import { useEffect } from "react";

/* One listener for the whole page: whichever premium card is under the
   cursor gets --mx/--my, and CSS (.surface-premium::after) lights its border
   from that point. Cheap — no React state, one rAF per pointer frame — and
   absent entirely on touch screens. */
export default function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const card = (e.target as Element | null)?.closest?.<HTMLElement>(".surface-premium") ?? null;
        if (last && last !== card) last.removeAttribute("data-lit");
        last = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        card.setAttribute("data-lit", "");
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      last?.removeAttribute("data-lit");
    };
  }, []);

  return null;
}
