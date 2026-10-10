"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/* Flips data-inview from "false" to "true" the first time the element is
   a third visible, which starts every .fx-* animation inside it (site kit,
   globals.css §8). One observer per block, disconnected after it fires.
   No-JS and reduced-motion visitors see the final state via CSS. */
export default function InView({
  children,
  className = "",
  as: Tag = "div",
  amount = 0.3,
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** share of the element that must be visible */
  amount?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: amount },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);

  return (
    <Tag ref={ref} data-inview={seen ? "true" : "false"} className={className}>
      {children}
    </Tag>
  );
}
