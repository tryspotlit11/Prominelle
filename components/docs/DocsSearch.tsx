"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchEntry } from "@/lib/docs/meta";

/* ⌘K / Ctrl+K / "/" search across docs and guides. All client-side: the
   index is small and built at compile time, so results appear as you type
   with no network call. A modal dialog: focus moves in, Escape or a click
   outside closes it, focus returns to whatever opened it. */

type Hit = { entry: SearchEntry; heading?: { id: string; title: string }; score: number };

function search(index: SearchEntry[], raw: string): Hit[] {
  const q = raw.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  const hits: Hit[] = [];
  for (const entry of index) {
    const title = entry.title.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (title.includes(w)) score += title.startsWith(w) ? 8 : 5;
      else if (entry.summary.toLowerCase().includes(w)) score += 3;
      else if (entry.body.includes(w)) score += 1;
      else {
        score = 0;
        break;
      }
    }
    if (score > 0) hits.push({ entry, score });
    for (const h of entry.headings) {
      const t = h.title.toLowerCase();
      if (words.every((w) => t.includes(w))) hits.push({ entry, heading: h, score: score + 4 });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 9);
}

export function useSearchShortcut(open: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input,textarea,[contenteditable=true]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
}

export default function DocsSearch({
  index,
  open,
  onClose,
}: {
  index: SearchEntry[];
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const hits = useMemo(() => search(index, q), [index, q]);
  const quick = useMemo(() => index.filter((e) => e.kind === "Docs").slice(0, 5), [index]);
  const list: Hit[] = q.trim() ? hits : quick.map((entry) => ({ entry, score: 0 }));

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    setQ("");
    setActive(0);
    requestAnimationFrame(() => input.current?.focus());
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const go = (h: Hit) => {
    onClose();
    router.push(h.heading ? `${h.entry.href}#${h.heading.id}` : h.entry.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, list.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && list[active]) {
      e.preventDefault();
      go(list[active]);
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[12vh]" onKeyDown={onKey}>
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search docs and guides"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#101010] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.95)]"
      >
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-ink-muted" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search docs and guides"
            aria-label="Search docs and guides"
            aria-controls="docs-search-results"
            aria-activedescendant={list[active] ? `docs-hit-${active}` : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-body-17 text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:block">Esc</kbd>
        </div>

        <p className="px-4 pt-3 text-[12px] font-[500] text-ink-muted">
          {q.trim() ? (hits.length ? "Results" : "No results") : "Start here"}
        </p>
        <ul id="docs-search-results" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
          {list.map((h, i) => (
            <li key={`${h.entry.href}#${h.heading?.id ?? ""}`} id={`docs-hit-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(h)}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left ${
                  i === active ? "bg-white/[0.06]" : ""
                }`}
              >
                <span className="mt-0.5 shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] font-[550] uppercase tracking-wide text-ink-muted">
                  {h.entry.kind}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-body-15 font-[500] text-ink">
                    {h.entry.title}
                    {h.heading && <span className="text-ink-muted"> › {h.heading.title}</span>}
                  </span>
                  <span className="block truncate text-body-13 text-ink-muted">{h.entry.summary}</span>
                </span>
              </button>
            </li>
          ))}
          {q.trim() && hits.length === 0 && (
            <li className="px-3 py-6 text-center text-body-15 text-ink-muted">
              Nothing matches “{q.trim()}”. Try a simpler word, like “sources” or “score”.
            </li>
          )}
        </ul>
        <div className="flex items-center gap-4 border-t border-white/[0.07] px-4 py-2.5 text-[11px] text-ink-faint">
          <span><kbd className="font-mono">↑↓</kbd> to move</span>
          <span><kbd className="font-mono">Enter</kbd> to open</span>
          <span><kbd className="font-mono">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
