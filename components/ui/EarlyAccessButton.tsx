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
   nothing (upsert ignoreDuplicates handles repeats). */
export default function EarlyAccessButton({
  feature,
  className = "",
}: {
  feature: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");

  const record = async () => {
    if (state !== "idle") return;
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

  if (state === "done") {
    return (
      <span
        className={`label-mono inline-flex items-center gap-1.5 text-accent ${className}`}
      >
        <Check />
        you&apos;re on the list
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={state === "loading"}
      onClick={record}
      className={`label-mono cursor-pointer text-ink-muted transition-colors hover:text-accent disabled:cursor-default disabled:opacity-50 ${className}`}
    >
      {state === "error" ? "try again" : state === "loading" ? "…" : "notify me"}
    </button>
  );
}
