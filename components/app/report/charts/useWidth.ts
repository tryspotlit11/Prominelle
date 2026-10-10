"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Width of an element, kept current with ResizeObserver, so charts draw in
   real pixels (crisp 2px lines, unscaled text) instead of a stretched
   viewBox.

   A callback ref, not a ref object: the chart's element can mount after the
   first render (a single-scan or table view first, the chart later). An
   effect that looked once on mount then never measured it, and the chart
   stayed at its 640px guess, wider than a phone. */
export function useWidth<T extends HTMLElement>(initial = 640) {
  const [width, setWidth] = useState(initial);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((el: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el) return;
    const now = Math.round(el.getBoundingClientRect().width);
    if (now > 0) setWidth(now);
    observer.current = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    observer.current.observe(el);
  }, []);

  useEffect(() => () => observer.current?.disconnect(), []);
  return [ref, width] as const;
}
