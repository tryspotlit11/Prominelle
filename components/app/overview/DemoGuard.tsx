"use client";

import { useEffect, useRef, useState } from "react";

/* The homepage's example dashboard is the real app with two saved scans, so every control
   is live. What it must not do is leave the sample: links into /app would
   bounce to sign-in, forms would call real actions, and menu choices would
   write the brand cookie. This catches those before React sees them (window,
   capture phase) and explains instead. Charts, tooltips, menus opening and
   the answer reader all keep working.

   `shared` = the public share page (app/s/[token]): links to the public
   site (/scan, checkout) go through; only links into /app are caught. */
export default function DemoGuard({ shared = false }: { shared?: boolean }) {
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    /* Inside the homepage window the scrollbar is noise; full screen keeps it. */
    if (window.self !== window.top) document.documentElement.classList.add("rr-embed");
    const explain = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      setShown(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShown(false), 4200);
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el || el.closest("[data-demo-allow]")) return;
      const link = el.closest("a[href]");
      const href = link?.getAttribute("href") ?? "";
      if (link && !href.startsWith("#") && (!shared || href.startsWith("/app"))) return explain(e);
      if (el.closest('[role^="menuitem"]')) return explain(e);
    };
    const onSubmit = (e: Event) => explain(e);
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4 transition-[opacity,transform] duration-200 ${
        shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      {shown && (
        <div
          data-demo-allow
          className="pointer-events-auto flex items-center gap-3 rounded-[14px] border border-white/[0.1] bg-surface-raised py-2 pl-4 pr-2 text-body-13 text-ink-secondary shadow-float"
        >
          {shared ? "This is a read-only report. Scan your brand to open your own." : "This is an example report. Scan your brand to open your own."}
          <a
            href={shared ? "/scan?ref=share" : "/scan"}
            target="_top"
            className="inline-flex min-h-8 items-center rounded-[9px] bg-accent px-3 font-[550] text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Scan free
          </a>
        </div>
      )}
    </div>
  );
}
