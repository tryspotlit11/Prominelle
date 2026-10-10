"use client";

import { useState } from "react";
import { SUPPORT_EMAIL } from "@/lib/docs/meta";

/* "Was this helpful?" There is no feedback backend, so it doesn't pretend
   to record anything: a Yes says thanks, a No opens an email to us with the
   page already named. */
export default function Feedback({ page }: { page: string }) {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const mail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Docs feedback: ${page}`)}&body=${encodeURIComponent(
    "What were you looking for, and what was missing or unclear?\n\n",
  )}`;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
      {answer === null ? (
        <>
          <p className="text-body-15 text-ink-secondary">Was this page helpful?</p>
          <div className="flex gap-2">
            {(["yes", "no"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAnswer(a)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] px-3.5 text-body-13 font-[500] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink"
              >
                {a === "yes" ? "Yes" : "No"}
              </button>
            ))}
          </div>
        </>
      ) : answer === "yes" ? (
        <p className="text-body-15 text-ink-secondary">Thanks. Glad it helped.</p>
      ) : (
        <p className="text-body-15 text-ink-secondary">
          Sorry about that.{" "}
          <a href={mail} className="font-[500] text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
            Tell us what was missing
          </a>{" "}
          and we&apos;ll fix the page.
        </p>
      )}
    </div>
  );
}
