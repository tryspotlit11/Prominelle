import data from "./engine-study.json";
import rows from "./engine-study-rows.json";

/* Same buyer questions, three AI apps. Counted once from the answers saved by
   our own scans (Dec 21, 2026 to Jan 1, 2027) and frozen in
   lib/engine-study.json, so a published number never moves. Only our own
   brand's questions are used; customer scans are never touched.

   Known limits, which every page that quotes this must respect:
   - one category (AI visibility tools), 25 questions
   - Google AI Mode gives the site and page title, not the full address, and
     hides some sources behind "+1". So never claim anything about shared
     PAGES for AI Mode, and treat its source count as a minimum
   - tool names are matched against a list of 34 tools */

export const ENGINE_STUDY_PATH = "/research/chatgpt-vs-gemini-vs-ai-mode";
export const ENGINE_STUDY_PUBLISHED = "2027-01-02";

export type EngineKey = "chatgpt" | "google_ai_mode" | "gemini";
export const ENGINE_LABEL: Record<EngineKey, string> = { chatgpt: "ChatGPT", google_ai_mode: "Google AI Mode", gemini: "Gemini" };
export const ENGINE_KEYS: EngineKey[] = ["chatgpt", "google_ai_mode", "gemini"];

export type EngineCount = { name: string; n: number; pct: number };
export const ENGINE_STUDY = data;
export const engineData = (k: EngineKey) => data.engines[k];

/** share of answers from each app that named one tool */
export const toolShare = (tool: string) =>
  ENGINE_KEYS.map((k) => data.engines[k].topTools.find((t) => t.name === tool)?.pct ?? null);

/* "Peec" in the count, "Peec AI" on the page */
export const TOOL: Record<string, { label: string; domain: string }> = {
  Peec: { label: "Peec AI", domain: "peec.ai" },
  Otterly: { label: "OtterlyAI", domain: "otterly.ai" },
  Profound: { label: "Profound", domain: "tryprofound.com" },
  Semrush: { label: "Semrush", domain: "semrush.com" },
  Ahrefs: { label: "Ahrefs", domain: "ahrefs.com" },
  Scrunch: { label: "Scrunch", domain: "scrunch.com" },
  ZipTie: { label: "ZipTie", domain: "ziptie.ai" },
  HubSpot: { label: "HubSpot", domain: "hubspot.com" },
};

const cell = (v: string | number) => {
  const s = String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const csv = (r: (string | number)[][]) => `${r.map((x) => x.map(cell).join(",")).join("\n")}\n`;

export const engineSitesCsv = () => csv(rows.sites as (string | number)[][]);
export const engineToolsCsv = () => csv(rows.tools as (string | number)[][]);
