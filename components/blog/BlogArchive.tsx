"use client";

import { useState, type ReactNode } from "react";

const FIRST = 12;

/* Search box, four topics and the card grid. Every card is rendered on the
   server and stays in the page (only hidden), so search engines and AI
   crawlers see all links without clicking "Show all". */
export default function BlogArchive({
  items,
  topics,
}: {
  items: { slug: string; topic: string; text: string; card: ReactNode }[];
  topics: string[];
}) {
  const [topic, setTopic] = useState("All");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = items.filter((i) => (topic === "All" || i.topic === topic) && words.every((w) => i.text.includes(w)));
  const open = all || words.length > 0;
  /* never hide just one or two cards behind a button */
  const limit = hits.length <= FIRST + 3 ? hits.length : FIRST;
  const visible = new Set((open ? hits : hits.slice(0, limit)).map((i) => i.slug));

  return (
    <div>
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter articles by topic" className="flex flex-wrap gap-2">
          {["All", ...topics].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopic(t);
                setAll(false);
              }}
              aria-pressed={topic === t}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 text-body-15 font-[500] transition-colors duration-150 ${
                topic === t ? "border-white bg-white text-bg" : "border-white/[0.12] text-ink-secondary hover:border-white/[0.28] hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-[280px]">
          <span className="sr-only">Search articles</span>
          <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, like “Gemini”"
            className="h-11 w-full rounded-full border border-white/[0.12] bg-white/[0.03] pl-10 pr-4 text-body-15 text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-white/40"
          />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">
        {hits.length} {hits.length === 1 ? "article" : "articles"} found
      </p>

      {hits.length === 0 && (
        <p className="mt-12 text-body-17 text-ink-secondary">
          Nothing found. Try one shorter word, or{" "}
          <button
            type="button"
            className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white"
            onClick={() => {
              setQuery("");
              setTopic("All");
            }}
          >
            show all articles
          </button>
          .
        </p>
      )}

      <ul className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <li key={i.slug} hidden={!visible.has(i.slug)}>
            {i.card}
          </li>
        ))}
      </ul>

      {!open && hits.length > limit && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setAll(true)}
            className="inline-flex h-12 items-center rounded-[12px] border border-white/[0.14] px-6 text-body-15 font-[500] text-ink transition-colors hover:border-white/[0.3] hover:bg-white/[0.03]"
          >
            Show all {hits.length} articles
          </button>
        </div>
      )}
    </div>
  );
}
