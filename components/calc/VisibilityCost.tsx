"use client";

import { useMemo, useState } from "react";
import Favicon from "@/components/home/Favicon";
import { APPS, answersFor, compare, money, type App } from "@/lib/calc/visibility";
import { Chips, NumberField } from "./ui";

const HOW_OFTEN = [["weekly", "Weekly"], ["daily", "Daily"]] as const;

/* Say what you need, see what each tool costs for it, cheapest first.
   Ours sits wherever its price puts it. */
export default function VisibilityCost() {
  const [questions, setQuestions] = useState(25);
  const [daily, setDaily] = useState(false);
  const [apps, setApps] = useState<App[]>(["chatgpt", "gemini"]);
  const need = useMemo(() => ({ questions: Math.max(1, questions), daily, apps }), [questions, daily, apps]);
  const { fits, misses } = useMemo(() => compare(need), [need]);
  const top = Math.max(...fits.map((f) => f.price), 1);

  return (
    <div className="grid gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="surface-premium flex flex-col gap-8 rounded-[20px] p-6 sm:p-8 lg:self-start">
        <h2 className="text-title-24 text-ink">What do you need?</h2>
        <NumberField label="Buyer questions to track" value={questions} onChange={setQuestions} min={5} max={1000} sliderMax={300} step={5} />
        <Chips label="How often" options={HOW_OFTEN} on={(id) => (id === "daily") === daily} toggle={(id) => setDaily(id === "daily")} />
        <Chips
          label="AI apps you need"
          options={APPS}
          on={(id) => apps.includes(id)}
          toggle={(id) => setApps((a) => (a.includes(id) ? (a.length > 1 ? a.filter((x) => x !== id) : a) : [...a, id]))}
        />
        <p className="border-t border-white/[0.07] pt-5 text-body-13 text-ink-muted">
          That is about <span className="numeric text-ink">{answersFor(need).toLocaleString("en-US")}</span> AI answers a month.
        </p>
      </div>

      <div className="rounded-[20px] border border-white/[0.08] bg-surface p-6 sm:p-8">
        <p role="status" className="text-title-24 text-ink">
          {fits.length ? `${fits.length} ${fits.length === 1 ? "tool fits" : "tools fit"}, cheapest first` : "No public plan fits this"}
        </p>
        <ul className="mt-5">
          {fits.map((f) => (
            <li key={f.tool.id} className="border-t border-white/[0.07] py-4">
              <div className="flex items-center gap-3">
                <Favicon domain={f.tool.domain} size={28} className="!rounded-[8px]" />
                <div className="min-w-0 flex-1">
                  <a href={f.tool.url} {...(f.tool.ours ? {} : { rel: "nofollow noopener", target: "_blank" })} className="text-body-15 font-[500] text-ink underline-offset-4 hover:underline">
                    {f.tool.name}
                  </a>
                  {f.tool.ours && <span className="ml-2 rounded-full bg-white/[0.08] px-2 py-0.5 text-[12px] text-ink-secondary">Ours</span>}
                  <span className="block text-body-13 text-ink-muted">{f.plan}</span>
                </div>
                <p className="numeric shrink-0 text-title-20 text-ink">{f.tool.estimate && <span className="text-body-13 font-[400] text-ink-muted">about </span>}{money(f.price)}<span className="text-body-13 font-[400] text-ink-muted">/mo</span></p>
              </div>
              <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div className={`h-full rounded-full transition-[width] duration-300 ${f.tool.ours ? "bg-accent" : "bg-white/40"}`} style={{ width: `${Math.max(2, (f.price / top) * 100)}%` }} />
              </div>
              <p className="mt-2 text-body-13 text-ink-muted">{f.tool.note}</p>
            </li>
          ))}
        </ul>
        {misses.length > 0 && (
          <details className="group border-t border-white/[0.07] pt-4">
            <summary className="flex min-h-10 cursor-pointer items-center text-body-15 text-ink-secondary hover:text-ink">
              {misses.length} {misses.length === 1 ? "tool does" : "tools do"} not fit. See why
            </summary>
            <ul className="mt-2 space-y-3 pb-1">
              {misses.map((x) => (
                <li key={x.tool.id} className="flex flex-col text-body-13 sm:flex-row sm:justify-between sm:gap-6">
                  <span className="text-ink">{x.tool.name}</span>
                  <span className="text-ink-muted sm:text-right">{x.why}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
