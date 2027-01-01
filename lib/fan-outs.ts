/* ── Fan-outs (Visibility) ──────────────────────────────────────────────
   Before an AI assistant answers, it runs several web searches of its own
   ("query fan-out"). Those searches decide which pages it reads, so they
   are the content a brand should have.

   We can't read ChatGPT's real fan-outs yet (that arrives with real-app
   data). What we can do honestly: predict them for every tracked prompt in
   one LLM call, then check each one against the brand's own pages — the
   "Your page?" column. Every screen labels them "predicted".

   Storage reuses the audit's audit_queries table: one row per prompt
   (parent_query = the prompt). The newest row per prompt wins.
   ───────────────────────────────────────────────────────────────────── */

import { ungroundedQuery } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLatestRun, getRunPages } from "@/lib/audit";
import { mapSubQueriesToPages, type SubQuery } from "@/lib/audit/fan-out";
import { parseHtml, type PageStructure } from "@/lib/audit/parse";
import { safeFetch } from "@/lib/net-guard";

export interface PromptFanOut {
  question: string;
  searches: SubQuery[];
  createdAt: string;
}

/** Most prompts one prediction run covers (one LLM call). */
export const MAX_FANOUT_PROMPTS = 12;
const PER_PROMPT = 5;

/* ── Predict ───────────────────────────────────────────────────────── */

/** `strict` is for the public tool: an error instead of our stand-in list,
    because that page says the searches come from an AI model. */
export async function predictSearches(questions: string[], strict = false): Promise<string[][]> {
  const year = new Date().getFullYear();
  const list = questions.map((q, i) => `Q${i + 1}: ${q}`).join("\n");
  const prompt = `AI assistants such as ChatGPT, Perplexity and Google AI Mode answer a question by first running several short web searches of their own (query fan-out), then reading the pages those searches return.

For each numbered question below, write the ${PER_PROMPT} web searches an assistant would most likely run before answering it. Write them the way a search box is used: short, specific, no question marks. Include the variants assistants typically add when they fit: the year ${year}, "best", "vs", "alternatives", "pricing", "reviews", a use case or audience.

Questions:
${list}

Answer with exactly one line per question and nothing else, in this format:
Q1: search one | search two | search three | search four | search five`;

  try {
    const text = await ungroundedQuery(prompt);
    const out: string[][] = questions.map(() => []);
    for (const line of text.split("\n")) {
      const m = line.trim().match(/^\**Q(\d+)\**\s*[:.-]\s*(.+)$/i);
      if (!m) continue;
      const i = Number(m[1]) - 1;
      if (i < 0 || i >= questions.length) continue;
      out[i] = m[2]
        .split("|")
        .map((s) => s.trim().replace(/^["'`]+|["'`]+$/g, "").replace(/\?$/, ""))
        .filter((s) => s.length > 2)
        .slice(0, PER_PROMPT);
    }
    return strict ? out : out.map((s, i) => (s.length ? s : fallback(questions[i], year)));
  } catch (err) {
    if (strict) throw err;
    console.warn("[fan-outs] prediction failed, using fallback:", err instanceof Error ? err.message : err);
    return questions.map((q) => fallback(q, year));
  }
}

/* No model available: the variants assistants add most often. */
function fallback(question: string, year: number): string[] {
  const core = question
    .toLowerCase()
    .replace(/[?.!]+$/, "")
    .replace(/^(what|which|who|how|is|are|can|should|do|does)\b\s*(is|are|the|a|an)?\s*/i, "")
    .trim();
  return [`${core} ${year}`, `best ${core}`, `${core} reviews`, `${core} alternatives`, `${core} pricing`];
}

/* ── The brand's own pages ─────────────────────────────────────────── */

/* Pages from the latest site audit (up to 10), else the homepage. */
export async function loadSitePages(siteId: string, domain: string): Promise<{ url: string; structure: PageStructure }[]> {
  const pages: { url: string; structure: PageStructure }[] = [];
  const fetchPage = async (url: string) => {
    try {
      const { ok, body } = await safeFetch(url, {
        timeoutMs: 8000,
        maxBytes: 1_000_000,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0)", Accept: "text/html" },
      });
      if (ok) pages.push({ url, structure: parseHtml(body) });
    } catch {
      /* skip pages that fail to fetch */
    }
  };

  const run = await getLatestRun(siteId);
  if (run) {
    const rows = await getRunPages(run.id);
    await Promise.all(rows.slice(0, 10).map((p) => fetchPage(p.url)));
  }
  if (pages.length === 0) await fetchPage(`https://${domain}/`);
  return pages;
}

/* ── Store ─────────────────────────────────────────────────────────── */

export async function runPromptFanOuts(siteId: string, domain: string, questions: string[]): Promise<number> {
  const qs = questions.slice(0, MAX_FANOUT_PROMPTS);
  const [predicted, pages] = await Promise.all([predictSearches(qs), loadSitePages(siteId, domain)]);

  const rows = qs.map((question, i) => {
    const mapped = mapSubQueriesToPages(predicted[i], pages);
    const gaps = mapped.filter((q) => q.isGap).length;
    return {
      site_id: siteId,
      parent_query: question,
      sub_queries: mapped,
      gap_count: gaps,
      covered_count: mapped.length - gaps,
    };
  });

  const supabase = createAdminClient();
  const { error } = await supabase.from("audit_queries").insert(rows);
  if (error) {
    console.error("[fan-outs] save failed:", error.message);
    throw new Error("Could not save the predicted searches");
  }
  return rows.length;
}

/* Newest prediction per prompt. */
export async function listPromptFanOuts(siteId: string): Promise<PromptFanOut[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_queries")
    .select("parent_query, sub_queries, created_at")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(200);

  const seen = new Set<string>();
  const out: PromptFanOut[] = [];
  for (const row of data ?? []) {
    const question = String(row.parent_query ?? "");
    const k = normQuestion(question);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push({ question, searches: (row.sub_queries as SubQuery[]) ?? [], createdAt: row.created_at as string });
  }
  return out;
}

export function normQuestion(q: string) {
  return q.trim().toLowerCase().replace(/\s+/g, " ").replace(/[?.!]+$/, "");
}
