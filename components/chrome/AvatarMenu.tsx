"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { clearViewerHint } from "@/lib/viewer-hint";

function getInitial(name?: string | null, email?: string | null) {
  const source = (name || email || "?").trim();
  return source.charAt(0).toUpperCase() || "?";
}

export default function AvatarMenu({
  name,
  email,
}: {
  name?: string | null;
  email?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const initial = getInitial(name, email);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-hairline-strong bg-surface text-body-13 font-[550] text-ink transition-colors hover:border-hairline-loud hover:bg-surface-raised"
        aria-label="Open account menu"
        aria-expanded={open}
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden border border-hairline-strong bg-surface-raised shadow-panel">
          <div className="border-b border-hairline px-4 py-3">
            <p className="text-body-13 font-[550] text-ink">
              {name || "Prominelle account"}
            </p>
            <p className="mt-1 break-all text-body-13 text-ink-muted">
              {email || "Signed in"}
            </p>
          </div>

          <div className="grid gap-px bg-hairline">
            <Link
              href="/app"
              onClick={() => setOpen(false)}
              className="bg-surface px-4 py-3 text-body-13 text-ink-secondary transition-colors hover:bg-surface-alt hover:text-ink"
            >
              Dashboard
            </Link>
            <Link
              href="/app/settings/history"
              onClick={() => setOpen(false)}
              className="bg-surface px-4 py-3 text-body-13 text-ink-secondary transition-colors hover:bg-surface-alt hover:text-ink"
            >
              Reports
            </Link>
            <Link
              href="/app/settings"
              onClick={() => setOpen(false)}
              className="bg-surface px-4 py-3 text-body-13 text-ink-secondary transition-colors hover:bg-surface-alt hover:text-ink"
            >
              Settings
            </Link>
            <form action={signOutAction} onSubmit={clearViewerHint} className="bg-surface">
              <button
                type="submit"
                className="w-full cursor-pointer px-4 py-3 text-left text-body-13 text-ink-secondary transition-colors hover:bg-surface-alt hover:text-ink"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
