"use client";

import { useSearchParams } from "next/navigation";
import { useId, type KeyboardEvent, type ReactNode } from "react";
import { FOCUS } from "@/components/app/features/ui";

/* Page tabs (RadarKit's filled pills). Every panel is rendered on the
   server; switching is instant and the choice is kept in ?tab= so a link
   or a refresh lands on the same tab. Arrow keys move between tabs. */
export default function TabPanels({
  tabs,
  panels,
  label,
}: {
  tabs: { id: string; label: string; count?: number }[];
  panels: Record<string, ReactNode>;
  label: string;
}) {
  const uid = useId();
  /* the address is the state, so a link to ?tab= works from the same page too */
  const asked = useSearchParams().get("tab");
  const tab = tabs.some((t) => t.id === asked) ? asked! : tabs[0].id;

  function select(id: string) {
    const url = new URL(window.location.href);
    if (id === tabs[0].id) url.searchParams.delete("tab");
    else url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = tabs.findIndex((t) => t.id === tab);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    select(next.id);
    document.getElementById(`${uid}-${next.id}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex flex-wrap gap-1.5">
        {tabs.map((t) => {
          const on = t.id === tab;
          return (
            <button
              key={t.id}
              id={`${uid}-${t.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${uid}-${t.id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => select(t.id)}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-body-13 font-[500] transition-colors duration-150 ${
                on
                  ? "bg-accent/[0.16] text-accent ring-1 ring-accent/35"
                  : "text-ink-secondary ring-1 ring-white/[0.08] hover:bg-white/[0.04] hover:text-ink"
              } ${FOCUS}`}
            >
              {t.label}
              {t.count !== undefined && (
                <span className={`numeric rounded-full px-1.5 text-[11px] ${on ? "bg-accent/20" : "bg-white/[0.06] text-ink-muted"}`}>{t.count}</span>
              )}
            </button>
          );
        })}
      </div>
      <div key={tab} role="tabpanel" id={`${uid}-${tab}-panel`} aria-labelledby={`${uid}-${tab}`} className="rr-fade [--d:0ms]">
        {panels[tab]}
      </div>
    </div>
  );
}
