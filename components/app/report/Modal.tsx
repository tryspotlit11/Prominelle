"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { FOCUS } from "@/components/app/features/ui";
import { Icon } from "@/components/app/shell/icons";

/* The one dialog of the brand report (rankings, answers). Portalled to
   <body>: the cards animate in with a transform, and a transformed
   ancestor would trap a fixed overlay inside the card. Escape closes,
   Tab stays inside, the page behind doesn't scroll, and focus returns to
   whatever opened it. */
export default function Modal({
  title,
  eyebrow,
  headerExtra,
  onClose,
  dismissible = true,
  initialFocus,
  descriptionId,
  size = "md",
  children,
  footer,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  /** Controls shown left of the close button (Prev/Next…). */
  headerExtra?: ReactNode;
  onClose: () => void;
  dismissible?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  descriptionId?: string;
  size?: "md" | "lg";
  children: ReactNode;
  footer?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    setMounted(true);
    return () => {
      root.style.overflow = prev;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (mounted) (initialFocus?.current ?? closeBtn.current)?.focus();
  }, [mounted, initialFocus]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (dismissible) onClose();
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const f = Array.from(
      panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'),
    );
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
      e.preventDefault();
      f[0].focus();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <div aria-hidden className="rr-fade absolute inset-0 bg-black/65 backdrop-blur-[3px] [--d:0ms]" onClick={dismissible ? onClose : undefined} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onKeyDown={onKeyDown}
        className={`rr-modal relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[20px] border border-white/[0.09] bg-[#111111] shadow-float sm:rounded-[20px] ${
          size === "lg" ? "sm:max-w-[68rem]" : "sm:max-w-[40rem]"
        }`}
      >
        <div className="flex items-start gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            {eyebrow && <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">{eyebrow}</div>}
            <h2 id={titleId} className="text-[16px] leading-6 font-[550] tracking-[-0.01em] text-ink">
              {title}
            </h2>
          </div>
          {headerExtra && <div className="flex shrink-0 items-center gap-1.5">{headerExtra}</div>}
          <button
            ref={closeBtn}
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={!dismissible}
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink disabled:cursor-default disabled:opacity-50 ${FOCUS}`}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        {/* never a sideways scroll: wide content (tables) scrolls in its own box */}
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-white/[0.06] px-5 py-3 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
