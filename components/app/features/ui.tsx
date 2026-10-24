import type { ReactNode } from "react";
import Favicon from "@/components/home/Favicon";
import {
  AlertIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  CrossIcon,
  MinusIcon,
} from "./icons";

/* Shared building blocks for the signed-in feature pages (Visibility,
   Recommendations, Fix results, Site check, Tracking, Scan history, Brands,
   Account).

   One calm vocabulary: flat panels, sentence-case labels, status as icon +
   text, and no motion. Everything here is server-safe (no hooks), so server
   pages and client components can both use it. */

/* ── Class recipes ─────────────────────────────────────────────────────── */

/* The global focus ring is a 22%-alpha accent — too faint to meet the 3:1
   non-text contrast bar on near-black. The global rule is unlayered, so a
   plain utility can't beat it; `!` (important) can. */
export const FOCUS =
  "focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-accent!";
export const FOCUS_INSET =
  "focus-visible:outline-2! focus-visible:-outline-offset-2! focus-visible:outline-accent!";

export const PANEL = "rounded-[16px] border border-white/[0.07] bg-white/[0.02]";

/* Buttons are at least 40px tall. `duration-150!` caps the global button
   transition (180ms) at the app's 150ms limit. */
export const BTN_PRIMARY = `btn-primary inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-body-13 font-[500] duration-150! ${FOCUS}`;
export const BTN_SECONDARY = `btn-ghost inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-body-13 font-[500] duration-150! ${FOCUS}`;
export const BTN_QUIET = `inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-3 text-body-13 font-[500] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.04] hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;
export const LINK = `rounded-[4px] font-[500] text-accent underline-offset-4 transition-colors duration-150 hover:text-accent-hover hover:underline ${FOCUS}`;

/* ── Formatting ────────────────────────────────────────────────────────── */

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/* ── Section: the one panel shape ──────────────────────────────────────── */

export function Section({
  id,
  title,
  description,
  hint,
  actions,
  children,
  className = "",
  as: Heading = "h2",
}: {
  /** Unique on the page — used to label the section by its heading. */
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Optional help control (e.g. <Hint />) shown beside the heading. */
  hint?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  const headingId = `${id}-heading`;
  return (
    <section aria-labelledby={headingId} className={`${PANEL} min-w-0 ${className}`}>
      <div className="flex flex-col gap-3 px-5 pt-5 pb-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Heading id={headingId} className="text-title-20 text-ink">
              {title}
            </Heading>
            {hint}
          </div>
          {description && (
            <p className="mt-1 max-w-[68ch] text-body-13 text-ink-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/* A headed group without a panel of its own — for lists whose items are
   already panels (fix cards, result cards). */
export function Group({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  const headingId = `${id}-heading`;
  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-3">
      <div>
        <h2 id={headingId} tabIndex={-1} className="text-title-20 text-ink focus:outline-none">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-[68ch] text-body-13 text-ink-muted">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

/* Padded body for prose inside a Section. Tables and lists sit flush. */
export function SectionBody({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`px-5 pb-5 sm:px-6 sm:pb-6 ${className}`}>{children}</div>;
}

/* ── Stats ─────────────────────────────────────────────────────────────── */

/* A row of headline numbers. Semantically a description list; visually a
   grid with hairlines only between cells (the outer edge is clipped). */
export function StatGrid({
  children,
  label,
  columns = 4,
}: {
  children: ReactNode;
  /** Accessible name for the group, e.g. "Latest scan". */
  label: string;
  columns?: 2 | 3 | 4;
}) {
  const cols =
    columns === 4
      ? "grid-cols-2 lg:grid-cols-4"
      : columns === 3
        ? "grid-cols-2 lg:grid-cols-3"
        : "grid-cols-2";
  return (
    <div className={`${PANEL} overflow-hidden`} role="group" aria-label={label}>
      <dl className={`-mr-px -mb-px grid ${cols}`}>{children}</dl>
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  detail,
  hint,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  detail?: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="min-w-0 border-r border-b border-white/[0.06] px-4 py-4 sm:px-6">
      <dt className="flex items-center gap-2 text-body-13 text-ink-muted">
        <span>{label}</span>
        {hint}
      </dt>
      <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="numeric text-title-24 text-ink">{value}</span>
        {unit && <span className="text-body-13 text-ink-muted">{unit}</span>}
      </dd>
      {detail && <dd className="mt-1 text-body-13 text-ink-muted">{detail}</dd>}
    </div>
  );
}

/* ── Status ────────────────────────────────────────────────────────────── */

export type Tone = "good" | "warn" | "bad" | "neutral";

const TONE_CLASS: Record<Tone, string> = {
  good: "bg-accent/[0.12] text-accent",
  warn: "border border-white/[0.12] text-ink-secondary",
  bad: "bg-danger/[0.12] text-danger",
  neutral: "border border-white/[0.08] text-ink-muted",
};

export function ToneIcon({ tone, size = 11 }: { tone: Tone; size?: number }) {
  if (tone === "good") return <CheckIcon size={size} />;
  if (tone === "bad") return <CrossIcon size={size} />;
  if (tone === "warn") return <AlertIcon size={size + 1} />;
  return <MinusIcon size={size} />;
}

/* Status is always icon + words. Colour only reinforces. */
export function StatusPill({
  tone,
  children,
  className = "",
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] leading-none font-[500] ${TONE_CLASS[tone]} ${className}`}
    >
      <ToneIcon tone={tone} />
      {children}
    </span>
  );
}

/* A plain label pill (a type, an intent). Not a status. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[12px] leading-none font-[500] text-ink-secondary">
      {children}
    </span>
  );
}

/* Score change between two scans. Direction is carried by an arrow AND by
   words for screen readers; colour is secondary. */
export function Change({
  value,
  emptyLabel = "No earlier scan to compare",
  size = "sm",
}: {
  value: number | null | undefined;
  emptyLabel?: string;
  size?: "sm" | "lg";
}) {
  const text = size === "lg" ? "text-title-24" : "text-body-13";
  const icon = size === "lg" ? 18 : 12;
  if (value == null) {
    return (
      <span className={`numeric ${text} text-ink-muted`}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">{emptyLabel}</span>
      </span>
    );
  }
  if (value === 0) {
    return <span className={`${text} text-ink-muted`}>No change</span>;
  }
  const up = value > 0;
  return (
    <span
      className={`numeric inline-flex items-center gap-1 ${text} ${up ? "text-accent" : "text-ink-secondary"}`}
    >
      {up ? <ArrowUpIcon size={icon} /> : <ArrowDownIcon size={icon} />}
      <span aria-hidden="true">
        {up ? "+" : "−"}
        {Math.abs(value)}
      </span>
      <span className="sr-only">
        {up ? "Up" : "Down"} {Math.abs(value)} {Math.abs(value) === 1 ? "point" : "points"}
      </span>
    </span>
  );
}

/* ── Empty state ───────────────────────────────────────────────────────── */

export function EmptyState({
  title,
  children,
  action,
  as: Heading = "h2",
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <div className={`${PANEL} flex flex-col items-center px-6 py-12 text-center sm:py-16`}>
      <span
        aria-hidden="true"
        className="mb-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03]"
      >
        <span className="h-2 w-2 rounded-full bg-accent" />
      </span>
      <Heading className="text-title-20 text-ink">{title}</Heading>
      <div className="mt-2 max-w-[50ch] text-body-15 text-ink-secondary">{children}</div>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/* A quiet one-line note inside or under a section. */
export function Note({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={`text-body-13 text-ink-muted ${className}`}>{children}</p>;
}

/* ── Brand / domain cell ───────────────────────────────────────────────── */

export function DomainLabel({
  domain,
  name,
  meta,
  size = 20,
}: {
  domain: string;
  name?: ReactNode;
  /** Optional muted text after the domain, e.g. a category. */
  meta?: ReactNode;
  size?: number;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Favicon domain={domain} size={size} />
      <span className="min-w-0">
        <span className="block truncate text-body-13 font-[550] text-ink">{name ?? domain}</span>
        {(name || meta) && (
          <span className="block truncate text-body-13 text-ink-muted">
            {name ? domain : null}
            {name && meta ? " · " : null}
            {meta}
          </span>
        )}
      </span>
    </span>
  );
}

/* ── Tables ────────────────────────────────────────────────────────────── */

/* Wide tables scroll inside their own region so the page never scrolls
   sideways on a phone. The region is focusable so keyboard users can scroll
   it too. `relative` matters: it makes the region the containing block for
   absolutely positioned descendants (sr-only text), which would otherwise
   escape the clipping and widen the whole page. */
export function TableScroll({
  label,
  minWidth = "40rem",
  children,
}: {
  label: string;
  minWidth?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={`relative overflow-x-auto rounded-b-[16px] ${FOCUS_INSET}`}
    >
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

const CELL_X = "px-3 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6";

export function Th({
  children,
  align = "left",
  className = "",
  ariaSort,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
  ariaSort?: "ascending" | "descending" | "none";
}) {
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={`whitespace-nowrap border-y border-white/[0.07] bg-white/[0.015] py-2.5 text-body-13 font-[500] text-ink-muted ${CELL_X} ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
  colSpan,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={`border-b border-white/[0.06] py-3.5 align-middle text-body-13 text-ink-secondary ${CELL_X} ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </td>
  );
}

/* The first cell of a row names the row (a brand, a page, a crawler). */
export function RowTh({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <th
      scope="row"
      className={`border-b border-white/[0.06] py-3.5 text-left align-middle text-body-13 font-normal text-ink-secondary ${CELL_X} ${className}`}
    >
      {children}
    </th>
  );
}

/* tbody that drops the last row's rule so it doesn't double the panel edge. */
export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="[&>tr:last-child>*]:border-b-0">{children}</tbody>;
}

/* A thin bar for "how much" next to a number. Decorative. */
export function Bar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.max(4, Math.min(100, (value / max) * 100)) : 0;
  return (
    <span aria-hidden="true" className="block h-1 w-16 overflow-hidden rounded-full bg-white/[0.07]">
      <span className="block h-full rounded-full bg-accent/70" style={{ width: `${pct}%` }} />
    </span>
  );
}
