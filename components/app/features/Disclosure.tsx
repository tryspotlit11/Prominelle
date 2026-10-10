"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "./icons";
import { FOCUS } from "./ui";

/* Progressive disclosure: details stay one click away instead of crowding
   the page. A real button with aria-expanded/aria-controls; the panel opens
   instantly (the app has no motion). */
export default function Disclosure({
  label,
  openLabel,
  children,
  defaultOpen = false,
  className = "",
  panelClassName = "",
}: {
  /** Button text while closed, e.g. "Show 6 passed checks". */
  label: ReactNode;
  /** Optional button text while open, e.g. "Hide passed checks". */
  openLabel?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] px-3 -mx-3 text-left text-body-13 font-[500] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.04] hover:text-ink ${FOCUS}`}
      >
        <ChevronDownIcon size={14} className={open ? "rotate-180" : ""} />
        <span>{open && openLabel ? openLabel : label}</span>
      </button>
      <div id={id} hidden={!open} className={panelClassName}>
        {children}
      </div>
    </div>
  );
}
