import type { CSSProperties, ReactNode } from "react";
import InView from "@/components/site/InView";
import { Window } from "@/components/site/fragments";
import { DEMO_SCAN } from "@/lib/demo-data";
import { FACTS } from "@/lib/site-data";

/* Pieces for /method. The scan log and the step list describe the real
   pipeline in lib/scan-engine.ts; the numbers in the log come from the same
   labelled fictional dataset as every other site visual (lib/demo-data.ts). */

const i = (n: number) => ({ "--i": n }) as CSSProperties;

export type Step = { title: string; body: string; chip: string };

export const STEPS: Step[] = [
  {
    title: "Read your site",
    chip: "Your homepage",
    body: "We read your homepage to find your brand, what you sell and who buys it. You check it and fix anything we got wrong.",
  },
  {
    title: "Pick buying questions",
    chip: FACTS.questionsPerScan,
    body: "Questions buyers ask in your category, plus one about your brand, in your country and language. They are saved, so every re-check asks the same ones.",
  },
  {
    title: "Ask all three AIs",
    chip: FACTS.engineShort,
    body: "Each question goes to the real ChatGPT, Google AI Mode and Gemini apps, logged out, from your chosen country. Nothing is written by us.",
  },
  {
    title: "Save the answer",
    chip: "Answer + sources",
    body: "We keep the full answer as the AI showed it, with every source it cited and every page it linked.",
  },
  {
    title: "Find brands and pages",
    chip: "Names · places · links",
    body: "We find every brand named, its place in the list, and every page cited, then check which of those pages mention you.",
  },
  {
    title: "Re-check on schedule",
    chip: "Same questions",
    body: "Answers change from run to run, so the same questions are asked again, every week on Pro and every day on Growth. Trust the trend more than one scan.",
  },
  {
    title: "Score and compare",
    chip: "0–100",
    body: "Names and places become a visibility score, next to your competitors on the same answers. Re-checks show what changed.",
  },
];

export function ScanLog() {
  const d = DEMO_SCAN;
  const rows: [string, string][] = [
    ["Read site", `${d.brandName} · ${d.category}`],
    ["Buying questions", `${d.questions.length} questions · Global · English`],
    ["Asked 3 AI apps", `${d.questions.length} questions each · live`],
    ["Answers written", `${d.questions.length} answers, ${d.sourceList.length} sites cited`],
    ["Brands and pages", `${d.competitors.length + 1} brands · ${d.gaps.length} gaps`],
    ["Next re-check", "in 7 days, same questions"],
  ];
  return (
    <InView>
      <Window
        title={
          <>
            Scan log<span className="hidden sm:inline"> · {d.domain}</span>
          </>
        }
        bodyClassName="p-0"
      >
        <ol className="divide-y divide-white/[0.05]">
          {rows.map(([k, v], n) => (
            <li
              key={k}
              className="fx-rise grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:grid-cols-[2.5rem_11rem_minmax(0,1fr)_auto] sm:px-5"
              style={i(n)}
            >
              <span className="font-mono text-[11px] text-ink-faint">{String(n + 1).padStart(2, "0")}</span>
              <span className="truncate text-body-13 font-[500] text-ink">{k}</span>
              <span className="hidden truncate text-body-13 text-ink-muted sm:block">{v}</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                Done
              </span>
            </li>
          ))}
          <li
            className="fx-rise grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 bg-accent/[0.06] px-4 py-3.5 sm:grid-cols-[2.5rem_11rem_minmax(0,1fr)_auto] sm:px-5"
            style={i(rows.length)}
          >
            <span className="font-mono text-[11px] text-accent">07</span>
            <span className="text-body-13 font-[550] text-ink">Visibility score</span>
            <span className="hidden text-body-13 text-ink-muted sm:block">
              #{d.rank} of {d.totalInCategory} brands on the same answers
            </span>
            <span className="numeric text-title-24 text-accent">{d.score}</span>
          </li>
        </ol>
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-2.5 text-[11px] text-ink-faint sm:px-5">
          <span>Typical time: {FACTS.scanTime}</span>
          <span className="hidden sm:inline">Every page saved with its link</span>
        </div>
      </Window>
    </InView>
  );
}

export function StepList() {
  return (
    <InView as="ol" className="relative" amount={0.1}>
      <span aria-hidden className="fx-grow-y absolute bottom-6 left-[15px] top-4 w-px bg-gradient-to-b from-accent/50 via-white/10 to-white/5" style={i(0)} />
      {STEPS.map((s, n) => (
        <li key={s.title} className="fx-rise relative grid grid-cols-[2rem_minmax(0,1fr)] gap-4 pb-9 last:pb-0 sm:gap-5" style={i(n + 1)}>
          <span
            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px] ${
              n === STEPS.length - 1 ? "border-accent/50 bg-[#181818] text-accent" : "border-white/[0.12] bg-[#101010] text-ink-secondary"
            }`}
          >
            {String(n + 1).padStart(2, "0")}
          </span>
          <div className="pt-1">
            <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-title-20 text-ink">
              {s.title}
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10.5px] font-normal tracking-[0.02em] text-ink-muted">
                {s.chip}
              </span>
            </h3>
            <p className="mt-2 max-w-[52ch] text-body-15 text-ink-secondary">{s.body}</p>
          </div>
        </li>
      ))}
    </InView>
  );
}

/* One metric, defined three ways: what it means, how it's counted, an example. */
export function MetricCard({
  index,
  name,
  def,
  how,
  example,
  extra,
}: {
  index: string;
  name: string;
  def: string;
  how: ReactNode;
  example?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-[20px] border border-white/[0.08] bg-gradient-to-b from-white/[0.035] to-white/[0.01] p-6 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">
        <span className="text-accent">{index}</span> · Metric
      </p>
      <h3 className="mt-3 text-title-24 text-ink">{name}</h3>
      <p className="mt-2 text-body-17 text-ink-secondary">{def}</p>
      <div className="mt-5 border-t border-white/[0.06] pt-5 text-body-15 text-ink-muted">
        <p className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-faint">How it&apos;s counted</p>
        {how}
      </div>
      {extra}
      {example && (
        <p className="mt-auto pt-5">
          <span className="block rounded-xl border border-white/[0.06] bg-black/25 px-4 py-3 text-body-13 text-ink-secondary">
            <span className="mr-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-faint">Example</span>
            {example}
          </span>
        </p>
      )}
    </article>
  );
}

/* The visibility score's points table, straight from lib/scoring.ts. */
export function PointsTable() {
  const rows: [string, string][] = [
    ["Top 3", "10"],
    ["4th to 10th", "6"],
    ["11th or lower", "3"],
    ["Named, no clear place", "2"],
    ["Not named", "0"],
  ];
  return (
    <table className="mt-4 w-full border-separate border-spacing-0 overflow-hidden rounded-xl border border-white/[0.07] text-body-13">
      <caption className="sr-only">Points per question by place in the answer</caption>
      <thead>
        <tr className="bg-white/[0.03]">
          <th scope="col" className="px-3.5 py-2 text-left font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-ink-faint">
            Your place in the answer
          </th>
          <th scope="col" className="px-3.5 py-2 text-right font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-ink-faint">
            Points
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="border-t border-white/[0.06] px-3.5 py-2 text-left font-normal text-ink-secondary">
              {k}
            </th>
            <td className="numeric border-t border-white/[0.06] px-3.5 py-2 text-right text-ink">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
