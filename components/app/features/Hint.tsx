"use client";

import { useId, useState } from "react";
import { InfoIcon } from "./icons";
import { FOCUS } from "./ui";

/* Plain-English meaning for a term, one tap away. Same look as
   components/ui/InfoHint, but a real button with a 36px hit area (the
   negative margin keeps the visual footprint small), read by screen readers
   through aria-describedby, opened by hover, focus or tap, and dismissed with
   Escape (WCAG 1.4.13). Appears instantly — no motion in the app. */
export default function Hint({
  text,
  label,
  align = "left",
}: {
  text: string;
  /** What the hint explains, e.g. "About the visibility score". */
  label: string;
  align?: "left" | "right";
}) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const id = useId();
  const visible = focused || hovered;

  return (
    <span
      className="relative inline-flex align-middle"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={() => setFocused(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setFocused(false);
            setHovered(false);
          }
        }}
        className={`-m-2.5 inline-flex h-9 w-9 cursor-help items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:text-ink ${FOCUS}`}
      >
        <InfoIcon size={13} />
      </button>
      {/* The outer span carries the gap as padding so the pointer can move
          onto the tip without it closing. */}
      <span
        className={`absolute top-full z-40 pt-2 ${visible ? "block" : "hidden"} ${
          align === "right" ? "right-[-10px]" : "left-[-10px]"
        }`}
      >
        <span
          id={id}
          role="tooltip"
          className="block w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-white/10 bg-surface-raised px-3 py-2 text-left text-body-13 font-normal normal-case leading-snug tracking-normal text-ink-secondary shadow-float"
        >
          {text}
        </span>
      </span>
    </span>
  );
}
