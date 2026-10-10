"use client";

import { useState } from "react";

type State = "idle" | "loading" | "done" | "error";

function Check() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* One-click "Notify me" for authenticated users.
   Calls /api/interest, shows confirmation inline.
   The done state persists for the session — page navigation resets it,
   which is fine: the DB already has the row and the next visit re-checks
   nothing (upsert ignoreDuplicates handles repeats).

   It stays the same <button> in every state, so keyboard focus is never
   dropped when it flips to the confirmation, and its accessible name says
   which feature it is for — a page can hold several of these. */
export default function EarlyAccessButton({
  feature,
  label,
  className = "",
}: {
  feature: string;
  /** Human name of the feature for screen readers; defaults to `feature`. */
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const name = label ?? feature.replace(/[-_]/g, " ");

  const record = async () => {
    if (state === "loading" || state === "done") return;
    setState("loading");
    try {
      const res = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  const done = state === "done";

  return (
    <button
      type="button"
      onClick={record}
      aria-disabled={done || state === "loading" ? true : undefined}
      aria-label={
        done
          ? `You're on the list for ${name}`
          : state === "error"
            ? `Try again: notify me about ${name}`
            : `Notify me about ${name}`
      }
      className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md text-body-13 font-[500] transition-colors aria-disabled:cursor-default ${
        done ? "text-accent" : "text-ink-muted hover:text-accent"
      } ${className}`}
    >
      {done && <Check />}
      <span aria-live="polite">
        {done
          ? "You're on the list"
          : state === "error"
            ? "Try again"
            : state === "loading"
              ? "Saving…"
              : "Notify me"}
      </span>
    </button>
  );
}
