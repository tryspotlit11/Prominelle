import Link from "next/link";
import { CARD } from "./Card";
import { pct } from "./format";
import type { KindCoverage, QuestionKind } from "@/lib/report-metrics";

/* Peec's topic column: every kind of buyer question with how many prompts
   it holds and how often AI names you in it. Selecting one filters the
   whole page — the same ?type= the filter row writes, so every view and
   link agrees. */
export default function TopicsNav({
  byKind,
  active,
  you,
  range,
}: {
  byKind: KindCoverage[];
  active: QuestionKind | "all";
  you: string;
  /** The date range in the URL, kept when switching topic. */
  range: string | null;
}) {
  const total = byKind.reduce((s, k) => s + k.prompts, 0);
  const answers = byKind.reduce((s, k) => s + k.answers, 0);
  const named = byKind.reduce((s, k) => s + ((k.values[you] ?? 0) / 100) * k.answers, 0);
  const href = (kind: QuestionKind | "all") => {
    const q = new URLSearchParams();
    if (range) q.set("range", range);
    if (kind !== "all") q.set("type", kind);
    const s = q.toString();
    return `/app/prompts${s ? `?${s}` : ""}`;
  };

  const items: { kind: QuestionKind | "all"; label: string; prompts: number; rate: number }[] = [
    { kind: "all", label: "All topics", prompts: total, rate: answers ? (named / answers) * 100 : 0 },
    ...byKind.map((k) => ({ kind: k.kind, label: k.kind, prompts: k.prompts, rate: k.values[you] ?? 0 })),
  ];

  return (
    <nav aria-label="Topics" className={`${CARD} rr-card-in self-start p-2 lg:sticky lg:top-6`}>
      <p className="px-3 pb-1.5 pt-2 text-[12px] font-[550] tracking-wide text-ink-muted uppercase">Topics</p>
      <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((it) => {
          const on = it.kind === active;
          return (
            <li key={it.kind} className="shrink-0">
              <Link
                href={href(it.kind)}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={`group relative flex min-h-11 flex-col justify-center gap-1 rounded-[10px] px-3 py-2 transition-colors duration-150 ${
                  on ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"
                }`}
              >
                {on && <span aria-hidden className="absolute left-0 top-1/2 hidden h-5 w-[3px] -translate-y-1/2 rounded-full bg-accent lg:block" />}
                <span className="flex items-center justify-between gap-3">
                  <span className={`truncate text-body-13 ${on ? "font-[550] text-ink" : "text-ink-secondary group-hover:text-ink"}`}>{it.label}</span>
                  <span className="numeric text-[11px] text-ink-faint">{it.prompts}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="block h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06] lg:w-auto">
                    <span
                      className={`block h-full rounded-full ${it.rate > 0 ? "bg-accent" : ""}`}
                      style={{ width: `${Math.max(it.rate > 0 ? 6 : 0, it.rate)}%` }}
                    />
                  </span>
                  <span className={`numeric w-9 text-right text-[11px] ${it.rate > 0 ? "text-ink-muted" : "text-danger/80"}`}>{pct(it.rate)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
