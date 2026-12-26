/* ── Gap packs from the brand's own scans (server) ────────────────────
   Uses the newest scan's answers from every AI it asked (the main country),
   not only the AI currently selected in the report. No new scan, no cost.
   ───────────────────────────────────────────────────────────────────── */

import { AI_LABEL, type BrandReport } from "@/lib/brand-report";
import { namesYou } from "@/lib/report-metrics";
import { listDashboardScans, type AnswerEngine, type DashboardScanSummary, type QuestionData } from "@/lib/store";
import { PACKS, type Pack, type PackId } from "./types";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function packOf(question: string, kind: string | undefined): PackId | null {
  if (kind === "Your brand" || kind === "Branded") return null;
  if (kind === "Alternatives") return "alternatives";
  if (kind === "Comparison") return "compare";
  if (kind === "Use case") return "howto";
  if (kind === "Problem") return "fix";
  const q = question.toLowerCase();
  if (/alternative|instead of/.test(q)) return "alternatives";
  if (/\bvs\.?\b|versus|which .* (is|has) better/.test(q)) return "compare";
  if (/^how (do|can|to)\b/.test(q)) return "howto";
  return "best";
}

/** One scan as a list of answers per AI, main country only. */
function answers(s: DashboardScanSummary): { engine: AnswerEngine; questions: QuestionData[] }[] {
  const out: { engine: AnswerEngine; questions: QuestionData[] }[] = [{ engine: "chatgpt", questions: s.questions }];
  for (const v of s.views ?? []) {
    if (v.engine !== "chatgpt" && !out.some((o) => o.engine === v.engine)) out.push({ engine: v.engine, questions: v.questions });
  }
  return out;
}

export async function loadPacks(report: BrandReport): Promise<Pack[]> {
  const domain = report.model.you.domain ?? "";
  const scans = (await listDashboardScans()).filter((s) => s.domain === domain);
  const latest = scans[0];
  if (!latest) return [];
  const keys = new Map(report.model.prompts.map((p) => [norm(p.question), p]));

  return (Object.keys(PACKS) as PackId[])
    .map((id): Pack => {
      const questions = new Map<string, { key: string; question: string; missing: string[]; asked: number }>();
      const rivals = new Map<string, number>();
      const pages = new Map<string, { url: string; title: string; domain: string; cited: number }>();
      const byAi: Pack["byAi"] = [];
      for (const { engine, questions: list } of answers(latest)) {
        const ai = AI_LABEL[engine];
        let named = 0;
        let total = 0;
        for (const q of list) {
          const known = keys.get(norm(q.question));
          if (q.type === "brand" || !known || packOf(q.question, known.kind) !== id) continue;
          total += 1;
          const row = questions.get(known.key) ?? { key: known.key, question: known.question, missing: [], asked: 0 };
          row.asked += 1;
          questions.set(known.key, row);
          if (namesYou(latest, q)) {
            named += 1;
            continue;
          }
          row.missing.push(ai);
          for (const c of q.citations ?? []) {
            let url: URL;
            try {
              url = new URL(c.url);
            } catch {
              continue;
            }
            const host = url.hostname.replace(/^www\./, "");
            /* a bare site link names no page */
            if (host === domain || host.endsWith(`.${domain}`) || url.pathname === "/") continue;
            url.hash = "";
            const key = `${host}${url.pathname.replace(/\/+$/, "")}`;
            const page = pages.get(key) ?? { url: url.toString(), title: c.title || host, domain: host, cited: 0 };
            page.cited += 1;
            pages.set(key, page);
          }
        }
        if (total) byAi.push({ ai, named, total });
      }
      for (const row of questions.values()) {
        for (const c of report.model.prompts.find((p) => p.key === row.key)?.competitors ?? []) {
          if (c.name !== report.model.you.name) rivals.set(c.name, (rivals.get(c.name) ?? 0) + c.count);
        }
      }
      const trend = [...scans].reverse().map((s) => {
        let named = 0;
        let total = 0;
        for (const { questions: list } of answers(s))
          for (const q of list) {
            const known = keys.get(norm(q.question));
            if (q.type === "brand" || !known || packOf(q.question, known.kind) !== id) continue;
            total += 1;
            if (namesYou(s, q)) named += 1;
          }
        return { date: s.createdAt, share: total ? Math.round((named / total) * 100) : 0 };
      });
      const rows = [...questions.values()];
      return {
        id,
        title: PACKS[id].title,
        questions: rows.map(({ asked: _a, ...r }) => r),
        unnamed: rows.filter((r) => r.missing.length === r.asked).length,
        byAi,
        trend,
        rivals: [...rivals].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5),
        pages: [...pages.values()].sort((a, b) => b.cited - a.cited).slice(0, 12),
      };
    })
    .filter((p) => p.questions.length > 0)
    .sort((a, b) => b.unnamed - a.unnamed);
}
