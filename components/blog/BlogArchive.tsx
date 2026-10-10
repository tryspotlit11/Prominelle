"use client";

import { useMemo, useState, type ReactNode } from "react";

/* Trakkr-style archive filter: "All N · Explainer N · How-to N". Cards are
   rendered on the server and passed in, so filtering only hides/shows them. */
export default function BlogArchive({
  items,
}: {
  items: { slug: string; category: string; card: ReactNode }[];
}) {
  const cats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of items) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    return [["All", items.length] as const, ...[...counts.entries()]];
  }, [items]);
  const [active, setActive] = useState("All");
  const shown = active === "All" ? items : items.filter((i) => i.category === active);

  return (
    <div>
      <div role="group" aria-label="Filter posts by topic" className="flex flex-wrap gap-2">
        {cats.map(([c, n]) => (
          <button
            key={c}
            type="button"
            onClick={() => setActive(c)}
            aria-pressed={active === c}
            className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-body-13 font-[500] transition-colors duration-150 ${
              active === c
                ? "border-white/20 bg-white text-bg"
                : "border-white/[0.09] text-ink-secondary hover:border-white/[0.2] hover:text-ink"
            }`}
          >
            {c}
            <span className={`numeric text-[11px] ${active === c ? "text-bg/60" : "text-ink-faint"}`}>{n}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "post" : "posts"} shown
      </p>
      <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => (
          <li key={i.slug}>{i.card}</li>
        ))}
      </ul>
    </div>
  );
}
