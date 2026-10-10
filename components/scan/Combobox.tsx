"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FIELD_INPUT } from "@/components/auth/TextField";

export interface ComboOption {
  value: string;
  label: string;
  /** Muted text beside the label (e.g. a language's own name). */
  hint?: string;
  /** Short code shown as a chip (e.g. "DE"). */
  badge?: string;
}

/* A searchable single-select, replacing the browser's native <select>,
   whose popup ignores the page's dark theme and can't be searched.

   Pattern: a button shows the choice; opening it shows a panel with a
   search field and a listbox. Type to filter (letters, accents and the
   option's own-language name all match), ↑ ↓ to move, Enter to choose,
   Esc to close and return focus to the button. Opens upward when there is
   more room above. */

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Combobox({
  id,
  label,
  value,
  options,
  onChange,
  searchPlaceholder = "Search",
}: {
  id: string;
  /** Accessible name of the field. */
  label: string;
  value: string;
  options: ComboOption[];
  onChange: (value: string) => void;
  searchPlaceholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return options;
    return options.filter((o) => fold(`${o.label} ${o.hint ?? ""} ${o.badge ?? ""}`).includes(q));
  }, [options, query]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  const openPanel = () => {
    const rect = button.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setUp(below < 330 && rect.top > below);
    }
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (o: ComboOption) => {
    onChange(o.value);
    close(true);
  };

  /* close on a click or tap outside */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  /* keep the highlighted row in view */
  useEffect(() => {
    if (!open) return;
    (list.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" });
  }, [active, open, filtered]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = filtered[active];
      if (o) choose(o);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        id={id}
        type="button"
        aria-label={`${label}: ${selected?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close(false) : openPanel())}
        className={`${FIELD_INPUT} flex cursor-pointer items-center gap-2.5 text-left`}
      >
        {selected?.badge && (
          <span className="numeric rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[11px] font-[600] text-accent">
            {selected.badge}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{selected?.label}</span>
        <svg
          aria-hidden
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 z-40 overflow-hidden rounded-[14px] border border-white/[0.12] bg-[#141414] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] ${
            up ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
          }`}
        >
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3.5">
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-ink-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-label={`Search ${label.toLowerCase()}`}
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKey}
              style={{ boxShadow: "none", outline: "none" }}
              className="h-11 min-w-0 flex-1 bg-transparent text-body-15 text-ink placeholder:text-ink-faint"
            />
          </div>
          <ul ref={list} id={listId} role="listbox" aria-label={label} className="max-h-[15rem] overflow-y-auto p-1.5">
            {filtered.length === 0 && (
              <li role="presentation" className="px-3 py-3 text-body-13 text-ink-muted">
                Nothing matches &ldquo;{query}&rdquo;.
              </li>
            )}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={o.value === value}
                onClick={() => choose(o)}
                onMouseMove={() => active !== i && setActive(i)}
                className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-body-15 ${
                  i === active ? "bg-white/[0.07] text-ink" : "text-ink-secondary"
                }`}
              >
                {o.badge && (
                  <span className="numeric w-7 shrink-0 rounded-md bg-white/[0.05] py-0.5 text-center text-[11px] font-[600] text-ink-muted">
                    {o.badge}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.hint && <span className="shrink-0 text-body-13 text-ink-muted">{o.hint}</span>}
                {o.value === value && (
                  <svg aria-hidden width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-accent">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
