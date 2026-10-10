"use client";

import { useEffect, useState } from "react";

/* "On this page" for the legal documents. Sticky beside the text on wide
   screens, a compact list above it on phones. The current section is
   marked as the reader scrolls, so a long page never loses its place. */
export default function LegalToc({
  items,
}: {
  items: { id: string; label: string }[];
}) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const targets = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-28">
      <p className="text-body-13 font-[500] text-ink-muted">On this page</p>
      <ol className="mt-3 flex flex-col gap-0.5 border-l border-white/[0.07]">
        {items.map((item, i) => {
          const on = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                className={`-ml-px flex gap-3 border-l py-1.5 pl-4 text-body-15 transition-colors duration-200 ${
                  on
                    ? "border-accent text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <span className={`numeric w-5 shrink-0 text-body-13 leading-[1.6rem] ${on ? "text-accent" : "text-ink-muted"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
