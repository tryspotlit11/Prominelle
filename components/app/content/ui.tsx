"use client";

import { useId, useState, type ReactNode } from "react";
import { FOCUS } from "@/components/app/features/ui";
import { REASON_HINT, REASON_LABEL, type ReasonType } from "@/lib/content/types";

/* Small pieces the Content screens share. */

export function Switch({ checked, onChange, label, small = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; small?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${FOCUS} ${small ? "h-[18px] w-8" : "h-[22px] w-10"} ${
        checked ? "bg-spot" : "bg-white/[0.14]"
      }`}
    >
      <span
        className={`absolute top-[3px] rounded-full bg-white shadow transition-transform duration-200 ${small ? "left-[3px] h-3 w-3" : "left-[3px] h-4 w-4"} ${
          checked ? (small ? "translate-x-[14px]" : "translate-x-[18px]") : ""
        }`}
      />
    </button>
  );
}

/** A tag with a hover/focus card saying exactly why (RadarKit's "Based on search queries: …"). */
export function ReasonTag({ type, items }: { type: ReasonType; items: string[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const label = type === "entity" ? `${REASON_LABEL.entity} (${items.join(",").split(",").filter(Boolean).length})` : REASON_LABEL[type];
  const tone =
    type === "search"
      ? "border-[rgb(214_227_255/0.28)] bg-[rgb(214_227_255/0.06)] text-[rgb(214_227_255)]"
      : type === "fact"
        ? "border-spot/30 bg-spot/[0.07] text-spot"
        : type === "entity"
          ? "border-white/[0.16] bg-white/[0.06] text-ink"
          : type === "question" || type === "faq"
            ? "border-[rgb(214_227_255/0.18)] bg-transparent text-[rgb(214_227_255/0.85)]"
            : "border-white/[0.12] bg-white/[0.04] text-ink-secondary";
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[10px] font-[600] tracking-[0.06em] uppercase ${tone} ${FOCUS}`}
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute right-0 top-[calc(100%+6px)] z-30 w-64 rounded-[12px] border border-white/[0.1] bg-[#1a1a1a] p-3 text-left shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)] transition-opacity ${
          open ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="block text-[10px] font-[600] tracking-[0.1em] text-ink-muted uppercase">{REASON_HINT[type]}</span>
        {items.filter(Boolean).slice(0, 4).map((t) => (
          <span key={t} className="mt-1.5 block text-[12px] leading-snug text-ink">
            “{t}”
          </span>
        ))}
      </span>
    </span>
  );
}

/** RadarKit's semicircle content-score gauge, with Avg and Top markers. */
export function Gauge({ score, avg, top, size = 168, label = "Content score" }: { score: number; avg?: number; top?: number; size?: number; label?: string }) {
  const gid = `gauge-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const r = size / 2 - 12;
  const cx = size / 2;
  const cy = size / 2 + 4;
  /* rounded: server and browser trig differ in the last digit (hydration) */
  const f = (n: number) => Math.round(n * 100) / 100;
  const arc = (from: number, to: number) => {
    const a0 = Math.PI * (1 - from / 100);
    const a1 = Math.PI * (1 - to / 100);
    return `M ${f(cx + r * Math.cos(a0))} ${f(cy - r * Math.sin(a0))} A ${r} ${r} 0 0 1 ${f(cx + r * Math.cos(a1))} ${f(cy - r * Math.sin(a1))}`;
  };
  const tick = (v: number) => {
    const a = Math.PI * (1 - v / 100);
    return { x1: f(cx + (r - 9) * Math.cos(a)), y1: f(cy - (r - 9) * Math.sin(a)), x2: f(cx + (r + 9) * Math.cos(a)), y2: f(cy - (r + 9) * Math.sin(a)) };
  };
  const s = Math.max(0, Math.min(100, score));
  const color = s >= 80 ? "var(--accent)" : s >= 60 ? "var(--spot)" : "var(--danger)";
  return (
    <div className="flex flex-col items-center" role="img" aria-label={`${label} ${score} of 100${avg != null ? `, average of the pages it learned from ${avg}` : ""}${top != null ? `, best ${top}` : ""}`}>
      <svg width={size} height={size / 2 + 16} viewBox={`0 0 ${size} ${size / 2 + 16}`} aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="1">
            <stop offset="0%" stopColor="#f0706a" />
            <stop offset="55%" stopColor="#ecd08c" />
            <stop offset="100%" stopColor="#fafafa" />
          </linearGradient>
        </defs>
        <path d={arc(0, 100)} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth={12} strokeLinecap="round" />
        <path d={arc(0, Math.max(0.5, s))} fill="none" stroke={`url(#${gid})`} strokeWidth={12} strokeLinecap="round" style={{ transition: "d 600ms ease" }} />
        {avg != null && <line {...tick(avg)} stroke="rgb(255 255 255 / 0.55)" strokeWidth={2} />}
        {top != null && <line {...tick(top)} stroke="var(--spot)" strokeWidth={2} />}
      </svg>
      <span className="numeric leading-none font-[600]" style={{ color, fontSize: Math.round(size * 0.22), marginTop: -Math.round(size * 0.29) }}>
        {score}
      </span>
      {(avg != null || top != null) && (
        <span className="mt-2 flex gap-4 text-[11px] text-ink-muted">
          {avg != null && (
            <span>
              Avg <span className="numeric text-ink-secondary">{avg}</span>
            </span>
          )}
          {top != null && (
            <span>
              Top <span className="numeric text-spot">{top}</span>
            </span>
          )}
        </span>
      )}
    </div>
  );
}

export function Pill({ tone = "neutral", children }: { tone?: "good" | "warn" | "bad" | "neutral"; children: ReactNode }) {
  const cls =
    tone === "good"
      ? "border-white/[0.18] bg-white/[0.07] text-ink"
      : tone === "warn"
        ? "border-spot/30 bg-spot/[0.08] text-spot"
        : tone === "bad"
          ? "border-danger/30 bg-danger/[0.08] text-danger"
          : "border-white/[0.1] bg-white/[0.04] text-ink-muted";
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-[600] tracking-wide uppercase ${cls}`}>{children}</span>;
}

/** Underlined tabs with counts (Terms 98 · Topics 5 · Entities 15). */
export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number }[] }) {
  return (
    <div role="tablist" className="flex gap-4 border-b border-white/[0.07]">
      {items.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 pb-2 text-[12px] font-[550] transition-colors ${FOCUS} ${
            value === t.id ? "border-spot text-ink" : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          {t.label}
          {t.count !== undefined && <span className="numeric rounded-full bg-white/[0.07] px-1.5 text-[10px] text-ink-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
