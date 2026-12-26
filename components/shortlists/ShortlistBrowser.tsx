"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Chevron, ToolLogo } from "./parts";

export interface BrowserItem {
  slug: string;
  title: string;
  group: string;
  answers: number;
  /** the tools named most often */
  top: { name: string; domain: string }[];
  toolCount: number;
  /** every tool and extra search word */
  words: string;
}

/* Find a topic by typing a need or a tool ("crm", "hubspot"), or by group.
   Every card is in the first HTML, so search engines see all the links. */
export default function ShortlistBrowser({ items, groups }: { items: BrowserItem[]; groups: string[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");

  const shown = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => {
      if (group !== "All" && i.group !== group) return false;
      const hay = `${i.title} ${i.group} ${i.words}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, q, group]);

  return (
    <div>
      <div className="mx-auto max-w-xl">
        <label htmlFor="shortlist-search" className="sr-only">Search by category or tool</label>
        <div className="relative">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="shortlist-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search CRM, HubSpot, AI tools"
            autoComplete="off"
            className="h-13 w-full rounded-2xl border border-white/[0.13] bg-surface pl-11 pr-4 text-[16px] text-ink outline-none transition-colors placeholder:text-ink-faint hover:border-white/20 focus:border-white/40 sm:text-body-17"
          />
        </div>
      </div>

      <div role="group" aria-label="Filter by group" className="mt-5 flex flex-wrap justify-center gap-2">
        {["All", ...groups].map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            className={`min-h-9 cursor-pointer rounded-full border px-4 text-body-13 font-[500] transition-colors ${
              group === g ? "border-transparent bg-action text-action-ink" : "border-white/[0.1] text-ink-secondary hover:border-white/25 hover:text-ink"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">{shown.length} shortlists shown</p>

      {shown.length ? (
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <li key={i.slug} className="flex">
              <Link
                href={`/shortlists/${i.slug}`}
                className="group flex w-full flex-col rounded-2xl border border-white/[0.08] bg-surface p-6 shadow-hair transition-colors duration-200 hover:border-white/20 hover:bg-surface-alt"
              >
                <span className="flex -space-x-1.5">
                  {i.top.map((t) => (
                    <span key={t.name} className="rounded-[10px] bg-surface p-0.5 transition-colors duration-200 group-hover:bg-surface-alt">
                      <ToolLogo domain={t.domain} name={t.name} size={32} />
                    </span>
                  ))}
                </span>
                <h3 className="mt-5 text-title-20 text-ink">{i.title}</h3>
                <p className="mt-2 text-body-15 text-ink-secondary">{i.top.slice(0, 3).map((t) => t.name).join(", ")}</p>
                <span className="mt-auto flex items-center justify-between pt-6 text-body-13 text-ink-muted">
                  <span>{i.toolCount} tools from {i.answers} answers</span>
                  <Chevron className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 rounded-2xl border border-white/[0.08] bg-surface px-6 py-14 text-center">
          <p className="text-title-20 text-ink">No shortlist for that yet</p>
          <p className="mt-2 text-body-15 text-ink-secondary">Try a broader word, or see all categories.</p>
          <button
            type="button"
            onClick={() => { setQ(""); setGroup("All"); }}
            className="mt-5 min-h-10 cursor-pointer rounded-[10px] border border-white/15 px-4 text-body-13 font-[500] text-ink hover:border-white/30"
          >
            Show all shortlists
          </button>
        </div>
      )}
    </div>
  );
}
