"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export interface ClientOption {
  id: string;
  domain: string;
  displayName: string | null;
  brandName: string | null;
}

export default function ClientSwitcher({
  clients,
  activeId,
}: {
  clients: ClientOption[];
  activeId: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  if (clients.length <= 1) return null;

  const active = clients.find((c) => c.id === activeId);
  const label = active
    ? active.displayName || active.brandName || active.domain
    : "All brands";

  function select(clientId: string | null) {
    if (clientId) {
      document.cookie = `rr_active_client=${clientId};path=/;max-age=31536000;samesite=lax`;
    } else {
      document.cookie = "rr_active_client=;path=/;max-age=0";
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <div ref={ref} className="relative px-3 pb-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 rounded-sm border border-hairline px-3 py-2 text-body-13 text-ink transition-colors hover:border-accent/40 hover:bg-surface-raised"
      >
        <span className="min-w-0 flex-1 truncate text-left font-[510]">
          {label}
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          className={`shrink-0 text-ink-faint transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path
            d="M2 3.5L5 6.5L8 3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-3 right-3 z-50 mt-1 rounded-sm border border-hairline bg-bg shadow-lg">
          <button
            type="button"
            onClick={() => select(null)}
            className={`flex w-full items-center px-3 py-2 text-left text-body-13 transition-colors hover:bg-surface-raised ${
              !activeId ? "font-[510] text-accent" : "text-ink-secondary"
            }`}
          >
            All brands
          </button>
          {clients.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => select(c.id)}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-body-13 transition-colors hover:bg-surface-raised ${
                c.id === activeId ? "font-[510] text-accent" : "text-ink-secondary"
              }`}
            >
              <span className="min-w-0 flex-1 truncate">
                {c.displayName || c.brandName || c.domain}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-ink-faint">
                {c.domain}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
