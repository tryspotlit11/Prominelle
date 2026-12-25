"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { focusRing } from "./styles";

/* "Start here" — five first steps that turn a new account into a first
   win, ticked off as the person actually does them. Kept in this browser
   only (a convenience, not data): visiting a page or opening an answer
   ticks its step; once all are done the card can be closed for good. */

const KEY = "rr_start_here";
const EVENT = "rr-start-here";

type StepId = "overview" | "answer" | "sources" | "traffic" | "fix";

const STEPS: { id: StepId; label: string; href: string; path?: string }[] = [
  { id: "overview", label: "See where you stand", href: "/app", path: "/app" },
  { id: "answer", label: "Read a real AI answer", href: "/app#latest-answers" },
  { id: "sources", label: "See where AI gets its answers", href: "/app/sources", path: "/app/sources" },
  { id: "traffic", label: "Connect Google (optional)", href: "/app/traffic", path: "/app/traffic" },
  { id: "fix", label: "Open your first recommendation", href: "/app/moves", path: "/app/moves" },
];

interface State {
  done: StepId[];
  closed: boolean;
}

function read(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<State>;
      return { done: Array.isArray(s.done) ? (s.done as StepId[]) : [], closed: Boolean(s.closed) };
    }
  } catch {
    /* storage blocked: start fresh */
  }
  return { done: [], closed: false };
}

function write(s: State) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage blocked: the card simply won't remember */
  }
  window.dispatchEvent(new Event(EVENT));
}

/* Tick a step from anywhere in the app (e.g. when an answer opens). */
export function markStartStep(id: StepId) {
  if (typeof window === "undefined") return;
  const s = read();
  if (!s.done.includes(id)) write({ ...s, done: [...s.done, id] });
}

export default function StartHere({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setState(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const step = STEPS.find((s) => s.path === pathname);
    if (step) markStartStep(step.id);
  }, [pathname]);

  if (!state || state.closed) return null;
  const n = STEPS.filter((s) => state.done.includes(s.id)).length;
  const all = n === STEPS.length;

  return (
    <div className="mx-3 mb-3 rounded-[12px] border border-white/[0.08] bg-white/[0.025] p-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`flex min-h-8 flex-1 cursor-pointer items-center gap-2 rounded-md text-left ${focusRing}`}
        >
          <span className="text-body-13 font-[550] text-ink">{all ? "You're set up" : "Start here"}</span>
          <span className="numeric rounded-full bg-accent/15 px-1.5 text-[11px] font-[600] text-accent">
            {n}/{STEPS.length}
          </span>
        </button>
        {all && (
          <button
            type="button"
            onClick={() => write({ ...state, closed: true })}
            aria-label="Close the start checklist"
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-white/[0.06] hover:text-ink ${focusRing}`}
          >
            <Icon name="close" size={14} />
          </button>
        )}
      </div>
      <span aria-hidden className="mt-2 block h-1 overflow-hidden rounded-full bg-white/[0.07]">
        <span className="block h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(n / STEPS.length) * 100}%` }} />
      </span>
      {/* Collapsed: just the next step, so the card never pushes the menu
          out of view on a short screen. */}
      {!open && !all && (() => {
        const next = STEPS.find((s) => !state.done.includes(s.id))!;
        return (
          <Link
            href={next.href}
            onClick={onNavigate}
            className={`mt-2 flex min-h-8 items-center gap-2 rounded-md px-1.5 text-[12px] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.04] hover:text-ink ${focusRing}`}
          >
            <span className="text-ink-muted">Next:</span>
            <span className="truncate">{next.label}</span>
            <Icon name="chevronRight" size={12} className="ml-auto shrink-0 text-ink-faint" />
          </Link>
        );
      })()}
      {open && (
        <ol className="mt-2.5 flex flex-col gap-0.5">
          {STEPS.map((s) => {
            const done = state.done.includes(s.id);
            return (
              <li key={s.id}>
                <Link
                  href={s.href}
                  onClick={onNavigate}
                  className={`flex min-h-8 items-center gap-2.5 rounded-md px-1.5 text-[12px] transition-colors duration-150 hover:bg-white/[0.04] ${
                    done ? "text-ink-muted line-through decoration-white/20" : "text-ink-secondary hover:text-ink"
                  } ${focusRing}`}
                >
                  <span
                    aria-hidden
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${done ? "bg-accent text-[#0d0d0d]" : "border border-white/[0.2]"}`}
                  >
                    {done && <Icon name="check" size={10} />}
                  </span>
                  <span className="truncate">{s.label}</span>
                  <span className="sr-only">{done ? "(done)" : "(to do)"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
