"use client";

import AiLogo from "@/components/app/AiLogo";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import Hint from "@/components/app/features/Hint";
import { Icon } from "@/components/app/shell/icons";
import { useMenu } from "@/components/app/shell/useMenu";
import { focusRing, focusRingInset } from "@/components/app/shell/styles";
import {
  RANGES,
  type QuestionKind,
  type RangeKey,
  type ReportFilters,
} from "@/lib/report-metrics";
import type { AiView } from "@/lib/brand-report";
import { countryOf } from "@/lib/markets";

/* Otterly's filter row — date range · tags · engines · country — mapped to
   what a Prominelle report can honestly slice by: which scans (range) and
   which kind of question (type). The engine is shown, not offered: there
   is one, and a dropdown with one option would be theatre.

   Filters live in the URL (?range=30d&type=Comparison), so every page of
   the report shares them, the back button works, and a link reproduces
   the exact view. */
export default function FilterBar({
  filters,
  kinds,
  live,
  sample,
  summary,
  aiView,
}: {
  filters: ReportFilters;
  /** Question types present in this brand's scans. */
  kinds: QuestionKind[];
  /** every answer in view came from the real ChatGPT app */
  live: boolean;
  /** the /demo report: a fictional brand with made-up answers */
  sample: boolean;
  summary: ReactNode;
  /** which AI and country the report shows (absent: ChatGPT only) */
  aiView?: AiView;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  function set(key: "range" | "type" | "ai" | "country", value: string | null) {
    const next = new URLSearchParams(params.toString());
    /* A chosen range is always written, so it never falls back to auto. */
    const isDefault =
      value === null ||
      (key === "type" && value === "all") ||
      (key === "ai" && value === "chatgpt") ||
      (key === "country" && value === aiView?.mainCountry);
    if (isDefault) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-busy={pending}
      data-pending={pending ? "" : undefined}
    >
      <Dropdown
        label="Date range"
        icon="calendar"
        value={filters.range}
        options={RANGES.map((r) => ({ value: r.key, label: r.label }))}
        onChange={(v) => set("range", v as RangeKey)}
      />
      {kinds.length > 0 && (
      <Dropdown
        label="Question type"
        icon="tag"
        value={filters.kind}
        options={[
          { value: "all", label: "All question types" },
          ...kinds.map((k) => ({ value: k, label: k })),
        ]}
        onChange={(v) => set("type", v)}
      />
      )}
      {aiView && !sample && (
        <Dropdown
          label="AI"
          icon="ai"
          value={aiView.engine}
          options={aiView.engines.map((e) => ({
            value: e.engine,
            label: e.label,
            logo: <AiLogo engine={e.engine} size={15} />,
            note: e.score === null ? "next check" : `${e.score}%`,
          }))}
          onChange={(v) => set("ai", v)}
        />
      )}
      {aiView && !sample && aiView.countries.length > 1 && (
        <Dropdown
          label="Country"
          icon="globe"
          value={aiView.country}
          options={aiView.countries.map((c) => ({ value: c, label: `${countryOf(c).flag} ${countryOf(c).name}` }))}
          onChange={(v) => set("country", v)}
        />
      )}
      {aiView?.missing && (params.get("ai") || params.get("country")) && (
        <span className="text-body-13 text-ink-muted">No answers there yet. They start with the next check, so this shows ChatGPT.</span>
      )}
      {aiView && !sample && (
        <Hint
          label="About the AIs"
          text="Every question is asked in the real ChatGPT, Google AI Mode and Gemini apps, logged out, from the country you chose. The % is how many answers name you in the latest check."
        />
      )}
      {!aiView && (
      <span className="inline-flex min-h-9 items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.02] px-3 text-body-13 text-ink-secondary">
        <span aria-hidden className="relative flex h-2 w-2">
          <span className="absolute inset-0 rounded-full bg-accent/60 motion-safe:animate-ping" />
          <span className="relative h-2 w-2 rounded-full bg-accent" />
        </span>
        {sample ? "Sample data · fictional brand" : live ? "ChatGPT · real answers" : "Includes older simulated answers"}
        <Hint
          label="About the engine"
          text={
            sample
              ? "This sample uses a made-up brand and made-up answers, to show what a report looks like. Your own scans show real ChatGPT answers."
              : live
              ? "Every answer here was collected from the real ChatGPT app at scan time, logged out, from the market you chose — the answer a buyer sees."
              : "Scans saved before 11 Oct were answered by Prominelle's own model from a live web search, not by ChatGPT. Newer scans are real ChatGPT answers."
          }
        />
      </span>
      )}

      <span className="ml-auto flex items-center gap-2 text-body-13 text-ink-muted">
        {pending && (
          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
            <span aria-hidden className="h-3 w-3 animate-spin rounded-full border-2 border-white/15 border-t-accent" />
            Updating
          </span>
        )}
        {!pending && summary}
      </span>
    </div>
  );
}

function Dropdown({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: "calendar" | "tag" | "ai" | "globe";
  value: string;
  options: { value: string; label: string; note?: string; logo?: ReactNode }[];
  onChange: (value: string) => void;
}) {
  const menu = useMenu();
  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={menu.rootRef} className="relative">
      <button
        {...menu.buttonProps}
        className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 text-body-13 font-[500] text-ink transition-colors duration-150 hover:border-white/[0.16] hover:bg-white/[0.05] ${focusRing}`}
      >
        {current.logo ?? <FilterIcon name={icon} />}
        <span className="sr-only">{label}: </span>
        {current.label}
        <Icon name="chevronsUpDown" size={14} className="text-ink-muted" />
      </button>
      {menu.open && (
        <div
          {...menu.menuProps}
          className="rr-fade absolute left-0 top-full z-40 mt-1.5 min-w-[13rem] rounded-xl border border-white/[0.1] bg-surface-raised p-1 shadow-float [--d:0ms]"
        >
          {options.map((o) => {
            const checked = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => {
                  menu.close();
                  if (!checked) onChange(o.value);
                }}
                className={`flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-body-13 transition-colors duration-150 hover:bg-white/[0.06] focus:bg-white/[0.06] ${
                  checked ? "font-[550] text-ink" : "text-ink-secondary"
                } ${focusRingInset}`}
              >
                {o.logo}
                <span className="flex-1">{o.label}</span>
                {o.note && <span className="numeric text-body-13 text-ink-muted">{o.note}</span>}
                {checked && <Icon name="check" size={15} className="text-accent" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterIcon({ name }: { name: "calendar" | "tag" | "ai" | "globe" }) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-ink-muted"
    >
      {name === "ai" ? (
        <path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9zM18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" />
      ) : name === "globe" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5z" />
        </>
      ) : name === "calendar" ? (
        <>
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </>
      ) : (
        <>
          <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-5.9 5.9a1.4 1.4 0 0 1-2 0z" />
          <circle cx="8" cy="8" r="1.4" />
        </>
      )}
    </svg>
  );
}
