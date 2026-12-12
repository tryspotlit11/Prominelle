/* ── Which questions to write for ──────────────────────────────────────
   The Content page and the New screen offer the brand's tracked questions,
   the best opportunities first: questions where ChatGPT names rivals but
   not you come first, then ones you lose ground on. Each comes with the
   suggested page type and why, read from the pages its answers cite (by
   URL and title only; no fetch, so the screen opens at once).
   ───────────────────────────────────────────────────────────────────── */

import type { BrandReport } from "@/lib/brand-report";
import type { PromptStat } from "@/lib/report-metrics";
import { pageType } from "./pages";
import { keywordFor, suggestFormat } from "./research";
import type { Baseline, ContentFormat } from "./types";

export interface PromptOption {
  key: string;
  question: string;
  kind: string;
  runs: number;
  named: number;
  /** named in the newest answer */
  namedNow: boolean;
  /** brands ChatGPT names here, with their sites for real logos */
  rivals: { name: string; count: number; domain?: string }[];
  /** sites ChatGPT cites for it (logos) */
  sites: string[];
  format: ContentFormat;
  formatReason: string;
  keyword: string;
  /** one plain line on why this question is worth a page */
  why: string;
  score: number;
}

const KIND_WEIGHT: Record<string, number> = {
  Discovery: 1,
  Comparison: 0.95,
  Alternatives: 0.95,
  "Use case": 0.85,
  Audience: 0.85,
  Problem: 0.75,
  "Your questions": 0.8,
};

function quickBaselines(p: PromptStat, domain: string): Baseline[] {
  const seen = new Map<string, Baseline>();
  for (const r of p.history)
    for (const s of r.sources) {
      if (!s.url || (domain && s.domain.endsWith(domain))) continue;
      const b: Baseline = seen.get(s.url) ?? { url: s.url, title: s.title, description: "", domain: s.domain, type: pageType(s.url, s.title, []), words: 0, headings: [], cited: 0, source: "cited", selected: false, md: "" };
      b.cited += 1;
      seen.set(s.url, b);
    }
  return [...seen.values()].sort((a, b) => b.cited - a.cited).slice(0, 8);
}

export function promptOptions(report: BrandReport): PromptOption[] {
  const domain = report.model.you.domain ?? "";
  const youName = report.model.you.name;
  return report.model.prompts
    .filter((p) => p.kind !== "Your brand" && p.runs > 0)
    .map((p) => {
      const namedNow = p.history[0]?.youNamed ?? false;
      const rivals = p.competitors
        .filter((c) => c.name !== youName)
        .slice(0, 4)
        .map((c) => {
          const d = report.model.brands.find((b) => b.name === c.name)?.domain;
          return d ? { ...c, domain: d } : c;
        });
      const quick = quickBaselines(p, domain);
      const { format, reason } = suggestFormat(p, quick);
      const sites = [...new Set(quick.map((b) => b.domain).filter(Boolean))].slice(0, 8);
      const coverage = p.runs ? p.named / p.runs : 0;
      const score = (KIND_WEIGHT[p.kind] ?? 0.8) * ((namedNow ? 0.3 : 1) + (1 - coverage) * 0.6 + Math.min(rivals.length, 4) * 0.1);
      const why = !namedNow
        ? rivals.length
          ? `ChatGPT names ${rivals.slice(0, 2).map((r) => r.name).join(rivals.length > 2 ? ", " : " and ")}${rivals.length > 2 ? " and others" : ""}, not you.`
          : "ChatGPT doesn’t name you here yet."
        : coverage < 1
          ? `Named in ${p.named} of ${p.runs} answers. A strong page makes it steady.`
          : "You’re named. A page helps you stay first.";
      return {
        key: p.key,
        question: p.question,
        kind: p.kind,
        runs: p.runs,
        named: p.named,
        namedNow,
        rivals,
        sites,
        format,
        formatReason: reason,
        keyword: keywordFor(p, []),
        why,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}

/** The few to suggest first: best opportunities, at most two per topic,
    so the list isn't four comparisons in a row. */
export function pickIdeas(options: PromptOption[], n: number): PromptOption[] {
  const perKind = new Map<string, number>();
  const out: PromptOption[] = [];
  for (const o of options) {
    const k = perKind.get(o.kind) ?? 0;
    if (k >= 2) continue;
    perKind.set(o.kind, k + 1);
    out.push(o);
    if (out.length === n) break;
  }
  return out;
}
