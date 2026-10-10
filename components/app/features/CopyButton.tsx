"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";
import { BTN_SECONDARY } from "./ui";

/* Copies a ready-made draft (JSON-LD, robots.txt rule, outreach note).
   The result is announced politely so screen-reader users hear it too. */
export default function CopyButton({
  text,
  label = "Copy",
  what = "text",
}: {
  text: string;
  label?: string;
  /** What is being copied, for the announcement, e.g. "robots.txt rule". */
  what?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };

  return (
    <>
      <button type="button" onClick={handleCopy} className={BTN_SECONDARY}>
        {state === "copied" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied"
          ? `Copied the ${what} to your clipboard.`
          : state === "failed"
            ? `Couldn't copy the ${what}. Select the text and copy it instead.`
            : ""}
      </span>
    </>
  );
}
