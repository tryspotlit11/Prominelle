"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Segmented } from "./PromptsView";
import { promptHref } from "./format";
import { RefreshIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_SECONDARY, FOCUS_INSET } from "@/components/app/features/ui";
import type { ThemeStat } from "@/lib/sentiment-metrics";

/* Sentiment — the client pieces: the "Analyse" button for scans saved
   before sentiment existed, and the themes list (filter + expand). */

export const POL_STYLE = {
  positive: { label: "Positive", dot: "bg-[#4fd1a5]", pill: "bg-[#4fd1a5]/[0.1] text-[#4fd1a5]" },
  mixed: { label: "Mixed", dot: "bg-[#e0b25c]", pill: "bg-[#e0b25c]/[0.1] text-[#e0b25c]" },
  negative: { label: "Negative", dot: "bg-danger", pill: "bg-danger/[0.1] text-danger" },
  neutral: { label: "Neutral", dot: "bg-white/40", pill: "bg-white/[0.06] text-ink-secondary" },
} as const;

export function AnalyzeSentiment({ domain, again }: { domain: string; again: boolean }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/sentiment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || `HTTP ${res.status}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <button type="button" onClick={run} disabled={running} className={`${again ? BTN_SECONDARY : BTN_PRIMARY} disabled:opacity-60`}>
        {again ? <RefreshIcon size={15} className={running ? "animate-spin" : ""} /> : <SparkIcon size={15} />}
        {running ? "Reading the answers…" : again ? "Analyse the rest" : "Analyse sentiment"}
      </button>
      <p role="status" aria-live="polite" className="text-[12px] text-ink-muted">
        {running ? "About 20 seconds." : ""}
      </p>
      {error && (
        <p role="alert" className="text-[12px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type Filter = "all" | "positive" | "mixed" | "negative";

export default function ThemeList({ themes }: { themes: ThemeStat[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(themes.find((t) => t.polarity === "negative")?.theme ?? null);
  const n = (f: Filter) => (f === "all" ? themes.length : themes.filter((t) => t.polarity === f).length);
  const rows = themes.filter((t) => filter === "all" || t.polarity === filter);
  const max = Math.max(1, ...themes.map((t) => t.count));

  return (
    <div className="flex flex-col">
      <div className="px-5 pb-3 sm:px-6">
        <Segmented
          label="Show themes"
          value={filter}
          onChange={setFilter}
          items={[
            { id: "all", label: "All", count: n("all") },
            { id: "positive", label: "Positive", count: n("positive") },
            { id: "mixed", label: "Mixed", count: n("mixed") },
            { id: "negative", label: "Negative", count: n("negative") },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <p className="border-t border-white/[0.06] px-5 py-8 text-center text-body-13 text-ink-muted sm:px-6">No themes here.</p>
      ) : (
        <ul className="border-t border-white/[0.06]">
          {rows.map((t, i) => {
            const on = open === t.theme;
            const st = POL_STYLE[t.polarity];
            return (
              <li key={t.theme} className="rr-card-in border-b border-white/[0.06] last:border-b-0" style={{ ["--i" as string]: Math.min(i, 8) }}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setOpen(on ? null : t.theme)}
                  className={`flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/[0.025] sm:px-6 ${FOCUS_INSET}`}
                >
                  <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${st.dot}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-13 font-[550] text-ink">{t.theme}</span>
                    <span className="block truncate text-[12px] text-ink-muted">&ldquo;{t.examples[0]?.text}&rdquo;</span>
                  </span>
                  <span aria-hidden className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.07] sm:block">
                    <span className={`block h-full rounded-full ${st.dot}`} style={{ width: `${(t.count / max) * 100}%` }} />
                  </span>
                  <span className="numeric w-8 text-right text-[12px] text-ink-secondary">×{t.count}</span>
                  <span className={`hidden rounded-full px-2 py-0.5 text-[11px] font-[550] sm:inline ${st.pill}`}>{st.label}</span>
                </button>
                {on && (
                  <div className="rr-fade px-5 pb-4 pl-10 sm:px-6 sm:pl-11 [--d:0ms]">
                    <ul className="flex flex-col gap-2">
                      {t.examples.map((e) => (
                        <li key={e.text} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-13">
                          <span className="text-ink">&ldquo;{e.text}&rdquo;</span>
                          <Link href={promptHref(e.key)} className="max-w-[18rem] truncate rounded-full border border-white/[0.08] px-2 py-0.5 text-[11px] text-ink-secondary hover:text-ink" title={e.question}>
                            {e.question}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {t.polarity !== "positive" && (
                      <p className="mt-3 rounded-[10px] border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[12px] text-ink-secondary">
                        <span className="font-[550] text-ink">What to do: </span>
                        answer this on your own site in plain words (a clear page or FAQ about &ldquo;{t.theme.toLowerCase()}&rdquo;), and ask happy customers to mention it in reviews. AI repeats what the pages it reads say.
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
