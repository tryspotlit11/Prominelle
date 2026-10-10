"use client";

import { useMemo, useState } from "react";
import BrandLogo from "./BrandLogo";
import { CARD } from "./Card";
import Delta from "./Delta";
import Modal from "./Modal";
import { metricValue } from "./format";
import Hint from "@/components/app/features/Hint";
import { ArrowRightIcon, ExternalIcon } from "@/components/app/features/icons";
import { FOCUS } from "@/components/app/features/ui";
import { METRICS, rankBy, type BrandDelta, type BrandStat, type MetricKey } from "@/lib/report-metrics";

/* RadarKit's best pattern — "your number + where you rank among everyone"
   — as one card: pick a metric, see your place (#N of M), the top five
   with their change since the last scan, and View all for the rest. */

const HINTS: Record<MetricKey, string> = {
  coverage: "Ranked by visibility rate: the share of AI answers that named each brand.",
  share: "Ranked by share of voice: of every brand mention in these answers, the share each brand got.",
  avgPosition:
    "Ranked by average place in the answers' lists (#1 = named first). Only brands placed in at least two answers get a rank; one lucky #1 is not a rank.",
};

function deltaOf(d: BrandDelta | undefined, m: MetricKey) {
  return d ? d[m] : null;
}

export default function RankingCard({
  brands,
  deltas,
  answers,
}: {
  brands: BrandStat[];
  deltas: Record<string, BrandDelta>;
  answers: number;
}) {
  const [metric, setMetric] = useState<MetricKey>("coverage");
  const [all, setAll] = useState(false);
  const order = useMemo(() => rankBy(brands, metric), [brands, metric]);
  const place = order.findIndex((b) => b.isYou) + 1;
  const top = order.slice(0, 5);
  const youRow = place > 5 ? order[place - 1] : null;
  const label = METRICS.find((m) => m.key === metric)!.label;

  return (
    <section aria-labelledby="ranking-card-title" className={`${CARD} rr-card-in flex flex-col`}>
      <header className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="flex items-center gap-1.5">
          <h2 id="ranking-card-title" className="text-[14px] leading-6 font-[550] tracking-[-0.01em] text-ink">
            Brand ranking
          </h2>
          <Hint label="About the brand ranking" text={HINTS[metric]} />
        </div>
      </header>

      <div className="px-5 pt-3 sm:px-6">
        <MetricSwitch value={metric} onChange={setMetric} />
      </div>

      <div className="flex items-end justify-between gap-3 px-5 pt-4 sm:px-6">
        <p className="flex items-baseline gap-1.5">
          <span key={metric} className="rr-pop text-[30px] leading-none font-[600] tracking-[-0.03em] text-ink [--d:0ms]">
            #{place}
          </span>
          <span className="text-body-13 text-ink-muted">of {order.length} brands</span>
        </p>
        <p className="pb-1 text-right text-[12px] text-ink-muted">Your place by {label.toLowerCase()}</p>
      </div>

      <ol className="mt-3 flex flex-col" aria-label={`Top brands by ${label.toLowerCase()}`}>
        {top.map((b, i) => (
          <Row key={`${metric}-${b.name}`} b={b} i={i} place={i + 1} metric={metric} delta={deltaOf(deltas[b.name], metric)} />
        ))}
        {youRow && (
          <>
            <li aria-hidden className="px-5 text-center text-[12px] leading-4 text-ink-faint sm:px-6">
              ⋯
            </li>
            <Row b={youRow} i={5} place={place} metric={metric} delta={deltaOf(deltas[youRow.name], metric)} />
          </>
        )}
      </ol>

      <div className="mt-auto border-t border-white/[0.06] px-5 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => setAll(true)}
          aria-haspopup="dialog"
          className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md text-body-13 font-[500] text-accent transition-colors duration-150 hover:text-accent-hover ${FOCUS}`}
        >
          View all {order.length} brands
          <ArrowRightIcon size={13} />
        </button>
      </div>

      {all && (
        <RankingModal
          brands={brands}
          deltas={deltas}
          answers={answers}
          initial={metric}
          onClose={() => setAll(false)}
        />
      )}
    </section>
  );
}

function Row({
  b,
  i,
  place,
  metric,
  delta,
}: {
  b: BrandStat;
  i: number;
  place: number;
  metric: MetricKey;
  delta: number | null;
}) {
  return (
    <li
      className={`rr-card-in flex items-center gap-3 border-t border-white/[0.06] px-5 py-2.5 sm:px-6 ${b.isYou ? "bg-spot/[0.05]" : ""}`}
      style={{ ["--i" as string]: i }}
    >
      <span className="numeric w-5 text-[12px] text-ink-muted">{place}</span>
      <BrandLogo name={b.name} domain={b.domain} size={20} you={b.isYou} />
      <span className={`min-w-0 flex-1 truncate text-body-13 ${b.isYou ? "font-[550] text-spot" : "text-ink"}`}>
        {b.name}
        {b.isYou && <span className="ml-1.5 rounded-full bg-spot/15 px-1.5 py-px text-[10px] font-[600] text-spot">You</span>}
      </span>
      <Delta value={delta} lowerIsBetter={metric === "avgPosition"} />
      <span className="numeric w-12 text-right text-body-13 text-ink-secondary">{metricValue(b, metric)}</span>
    </li>
  );
}

export function MetricSwitch({ value, onChange }: { value: MetricKey; onChange: (m: MetricKey) => void }) {
  return (
    <div role="group" aria-label="Rank by" className="grid grid-cols-3 rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-0.5">
      {METRICS.map((m) => (
        <button
          key={m.key}
          type="button"
          aria-pressed={value === m.key}
          onClick={() => onChange(m.key)}
          className={`min-h-8 cursor-pointer truncate rounded-[8px] px-2 text-[12px] font-[500] transition-colors duration-150 ${
            value === m.key ? "bg-white/[0.09] text-ink shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)]" : "text-ink-muted hover:text-ink"
          } ${FOCUS}`}
        >
          {m.short}
        </button>
      ))}
    </div>
  );
}

/* ── View all ─────────────────────────────────────────────────────── */

const PAGE = 8;

function RankingModal({
  brands,
  deltas,
  answers,
  initial,
  onClose,
}: {
  brands: BrandStat[];
  deltas: Record<string, BrandDelta>;
  answers: number;
  initial: MetricKey;
  onClose: () => void;
}) {
  const [metric, setMetric] = useState<MetricKey>(initial);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const order = useMemo(() => rankBy(brands, metric), [brands, metric]);
  const total = brands.reduce((s, b) => s + b.mentions, 0);
  const q = query.trim().toLowerCase();
  const rows = order.map((b, i) => ({ b, place: i + 1 })).filter(({ b }) => !q || b.name.toLowerCase().includes(q) || (b.domain ?? "").includes(q));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = rows.slice(current * PAGE, current * PAGE + PAGE);
  const label = METRICS.find((m) => m.key === metric)!.label;

  return (
    <Modal
      title={`${label} ranking`}
      eyebrow={
        <>
          <span className="numeric">{total} brand mentions</span>
          <span aria-hidden>·</span>
          <span className="numeric">{answers} answers</span>
        </>
      }
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-muted">
          <span className="numeric">
            {rows.length === 0 ? "No brands match" : `Showing ${current * PAGE + 1}–${Math.min(rows.length, (current + 1) * PAGE)} of ${rows.length}`}
          </span>
          <div className="flex items-center gap-1">
            <PageBtn disabled={current === 0} onClick={() => setPage(current - 1)}>
              Previous
            </PageBtn>
            {Array.from({ length: pages }, (_, i) => (
              <PageBtn key={i} on={i === current} onClick={() => setPage(i)}>
                {i + 1}
              </PageBtn>
            ))}
            <PageBtn disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              Next
            </PageBtn>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-5 pt-4 sm:px-6">
        <p className="text-body-13 text-ink-muted">{HINTS[metric]}</p>
        <MetricSwitch value={metric} onChange={(m) => (setMetric(m), setPage(0))} />
        <label className="relative">
          <span className="sr-only">Search brands</span>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => (setQuery(e.target.value), setPage(0))}
            placeholder="Search brands"
            className={`min-h-9 w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] pl-8 pr-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/60 ${FOCUS}`}
          />
        </label>
      </div>
      <ol className="flex flex-col gap-2 px-5 py-4 sm:px-6">
        {shown.map(({ b, place }, i) => (
          <li
            key={`${metric}-${b.name}`}
            className={`rr-card-in flex items-center gap-3 rounded-[14px] border px-4 py-3 ${
              b.isYou ? "border-spot/30 bg-spot/[0.06]" : "border-white/[0.07] bg-white/[0.02]"
            }`}
            style={{ ["--i" as string]: i }}
          >
            <span className="numeric w-7 text-body-13 font-[550] text-ink-muted">#{place}</span>
            <BrandLogo name={b.name} domain={b.domain} size={30} you={b.isYou} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className={`truncate text-body-15 font-[550] ${b.isYou ? "text-spot" : "text-ink"}`}>{b.name}</span>
                {b.isYou && <span className="rounded-full bg-spot/15 px-1.5 py-px text-[10px] font-[600] text-spot">You</span>}
                {b.tracked === false && <span className="whitespace-nowrap rounded-full border border-white/[0.1] px-1.5 py-px text-[10px] text-ink-muted">Found in answers</span>}
                {b.domain && (
                  <a href={`https://${b.domain}`} target="_blank" rel="noopener noreferrer" aria-label={`${b.domain} (opens in a new tab)`} className={`text-ink-faint hover:text-ink ${FOCUS}`}>
                    <ExternalIcon size={12} />
                  </a>
                )}
              </span>
              <span className="numeric mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-muted">
                {b.mentions} {b.mentions === 1 ? "mention" : "mentions"}
                <Delta value={deltas[b.name]?.coverage ?? null} unit=" pts" />
              </span>
            </span>
            <span className="text-right">
              <span className="numeric block text-title-20 text-ink">{metricValue(b, metric)}</span>
              <span className="block text-[11px] text-ink-muted">{label.toLowerCase()}</span>
            </span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}

function PageBtn({
  on = false,
  disabled = false,
  onClick,
  children,
}: {
  on?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-current={on ? "page" : undefined}
      onClick={onClick}
      className={`numeric inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-[8px] px-2 text-[12px] font-[500] transition-colors duration-150 disabled:cursor-default disabled:opacity-40 ${
        on ? "bg-white/[0.09] text-ink" : "text-ink-muted hover:bg-white/[0.05] hover:text-ink"
      } ${FOCUS}`}
    >
      {children}
    </button>
  );
}
