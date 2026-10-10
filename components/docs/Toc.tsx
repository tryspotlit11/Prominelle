"use client";

import { useEffect, useState } from "react";

/* "On this page": highlights the section being read and shows reading
   progress (Trakkr's best docs detail). Plain anchor links, so it works
   without JS too; the highlight is the only enhancement. */
export default function Toc({
  items,
  articleId = "doc-article",
}: {
  items: { id: string; title: string }[];
  articleId?: string;
}) {
  const [active, setActive] = useState(items[0]?.id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-72px 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));

    const article = document.getElementById(articleId);
    let raf = 0;
    const onScroll = () => {
      if (raf || !article) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = article.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.6;
        setProgress(Math.min(1, Math.max(0, -r.top / Math.max(total, 1))));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items, articleId]);

  if (items.length < 2) return null;

  return (
    <nav aria-label="On this page" className="text-body-13">
      <p className="text-[11px] font-[550] uppercase tracking-[0.06em] text-ink-faint">On this page</p>
      <ul className="mt-3 flex flex-col border-l border-white/[0.07]">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={`-ml-px block border-l py-1.5 pl-3.5 leading-snug transition-colors duration-150 ${
                active === i.id
                  ? "border-accent font-[500] text-ink"
                  : "border-transparent text-ink-muted hover:text-ink-secondary"
              }`}
            >
              {i.title}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-white/[0.06] pt-4">
        <div className="flex items-center justify-between text-[11px] text-ink-faint">
          <span>Reading progress</span>
          <span className="numeric text-ink-muted">{Math.round(progress * 100)}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden>
          <div className="h-full origin-left rounded-full bg-accent" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>
    </nav>
  );
}
