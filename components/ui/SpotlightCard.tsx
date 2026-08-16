"use client";

import type { ReactNode } from "react";

/* Writes --mx/--my straight onto the node. Deliberately not React state:
   setting a CSS variable repaints only the ::before pseudo-element, whereas
   a state update would re-render the whole subtree on every mousemove. */
export default function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`spotlight ${className}`}
      onMouseMove={(e) => {
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}
