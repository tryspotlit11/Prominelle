"use client";

import { useId, useState, type ReactNode } from "react";

/* A long list that opens short: the first few rows, then "Show all N" and
   "Show less". Every row is in the HTML from the start, so search engines and
   AI crawlers read all the links; the button only changes what is shown. */
export default function MoreList({
  items,
  first,
  noun,
  className = "",
  itemClassName = "",
}: {
  items: ReactNode[];
  /** rows visible before the button is used */
  first: number;
  /** plural word for the button: "comparisons", "tools" */
  noun: string;
  className?: string;
  itemClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const more = items.length > first;
  return (
    <>
      <ul id={id} className={className}>
        {items.map((it, i) => (
          <li key={i} className={`${itemClassName} ${!open && i >= first ? "hidden" : ""}`}>
            {it}
          </li>
        ))}
      </ul>
      {more && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="btn-ghost mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
        >
          {open ? "Show less" : `Show all ${items.length} ${noun}`}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      )}
    </>
  );
}
