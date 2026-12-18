/* ── Prompt research (18 Dec, step 2) ─────────────────────────────────
   Otterly's prompt research, made honest for SaaS: from your site (or a
   keyword, a page, or a rival) suggest the questions a B2B / SaaS buyer
   asks ChatGPT before buying: best X for Y, alternatives to Rival,
   You vs Rival, X with a free plan, X that integrates with Slack, how to
   solve the problem.

   Demand: no made-up "AI search volume" (nobody can see ChatGPT's query
   logs). Instead a real, checkable hint: whether Google autocompletes the
   question's short search form, and what it suggests. With Search
   Console connected, your own Google queries are used as seeds too. */

import { ungroundedQuery } from "@/lib/gemini";
import { safeFetch } from "@/lib/net-guard";

export const RESEARCH_TOPICS = ["Discovery", "Use case", "Audience", "Problem", "Comparison", "Alternatives"] as const;
export type ResearchTopic = (typeof RESEARCH_TOPICS)[number];

export interface PromptIdea {
  question: string;
  topic: ResearchTopic;
  /** pricing · integration · free plan · switching … (display only) */
  angle: string;
  why: string;
  /** the short Google search form of the question */
  keyword: string;
  /** Google autocomplete suggestions for the keyword: real searches */
  suggest: string[];
  demand: "searched" | "not_seen" | "unknown";
  tracked: boolean;
}

export interface ResearchInput {
  brand: string;
  domain: string;
  nounPhrase: string;
  audience: string;
  useCases: string[];
  problems: string[];
  rivals: string[];
  tracked: string[];
  /** keyword, page URL or rival name the founder typed (optional) */
  seed?: string;
  /** the site's own Google queries (Search Console), when connected */
  gscQueries?: string[];
  /** market language for the questions (default English) */
  language?: string;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Google autocomplete: the searches people really type. Empty = none or blocked. */
export async function googleSuggest(keyword: string, lang = "en"): Promise<string[] | null> {
  const q = keyword.trim().slice(0, 80);
  if (!q) return [];
  try {
    const res = await safeFetch(`https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(lang)}&q=${encodeURIComponent(q)}`, { timeoutMs: 4000, maxBytes: 100_000 });
    if (!res.ok) return null;
    const data = JSON.parse(res.body) as [string, string[]];
    return Array.isArray(data?.[1]) ? data[1].map(String).slice(0, 5) : [];
  } catch {
    return null;
  }
}

interface Raw {
  ideas?: { question?: string; topic?: string; angle?: string; why?: string; keyword?: string }[];
}

export async function researchPrompts(input: ResearchInput): Promise<PromptIdea[]> {
  const seed = (input.seed ?? "").trim().slice(0, 200);
  const prompt = `You help a B2B / SaaS company find the questions its buyers ask ChatGPT before buying, so it can track whether ChatGPT recommends it.

COMPANY: ${input.brand} (${input.domain})
WHAT IT IS: ${input.nounPhrase || "(unknown)"}
FOR: ${input.audience || "(unknown)"}
USE CASES: ${input.useCases.filter(Boolean).join("; ") || "(unknown)"}
PROBLEMS IT SOLVES: ${input.problems.filter(Boolean).join("; ") || "(unknown)"}
COMPETITORS: ${input.rivals.join(", ") || "(unknown)"}
${seed ? `FOCUS ON: ${seed}\n` : ""}${input.gscQueries?.length ? `THEIR REAL GOOGLE SEARCHES (Search Console): ${input.gscQueries.slice(0, 25).join(" | ")}\n` : ""}ALREADY TRACKED (don't repeat): ${input.tracked.slice(0, 30).join(" | ") || "none"}

Write 12 questions a real buyer would type into ChatGPT, mixing:
- discovery: "best <category> for <audience/use case>"
- alternatives: "<competitor> alternatives for <audience>" (use the named competitors)
- comparison: "<competitor A> vs <competitor B> for <use case>" (never ${input.brand} itself)
- buying angles SaaS buyers care about: free plan or trial, pricing for small teams, integrations (e.g. with Slack, HubSpot, Shopify — only ones that fit), security/compliance, switching from a competitor
- problem: "how do I <solve the problem>" (no product named)
Rules: never name ${input.brand}; plain buyer words, 5–14 words; ${input.language && input.language !== "en" ? `write in the language with code "${input.language}"` : "English"}.
topic is one of: ${RESEARCH_TOPICS.join(", ")}. angle is 1–2 words (e.g. "free plan", "integration", "switching", "pricing", "use case"). why = one short line on why this question matters for this company. keyword = the 2–5 word Google search a person would type for it.

Return ONLY JSON: {"ideas":[{"question":"","topic":"","angle":"","why":"","keyword":""}]}`;
  const raw = await ungroundedQuery(prompt, { maxTokens: 2500, temperature: 0.5, timeoutMs: 45_000, maxAttempts: 2 });
  const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Raw;
  const tracked = new Set(input.tracked.map(norm));
  const brandKey = norm(input.brand);
  const seen = new Set<string>();
  const ideas: Omit<PromptIdea, "suggest" | "demand">[] = [];
  for (const i of parsed.ideas ?? []) {
    const question = String(i.question ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
    const k = norm(question);
    if (question.length < 12 || seen.has(k) || (brandKey.length >= 3 && k.includes(brandKey))) continue;
    seen.add(k);
    const topic = (RESEARCH_TOPICS as readonly string[]).includes(String(i.topic)) ? (i.topic as ResearchTopic) : "Discovery";
    ideas.push({
      question,
      topic,
      angle: String(i.angle ?? "").trim().slice(0, 24).toLowerCase(),
      why: String(i.why ?? "").trim().slice(0, 160),
      keyword: String(i.keyword ?? "").trim().slice(0, 60) || question.split(" ").slice(0, 5).join(" "),
      tracked: tracked.has(k),
    });
    if (ideas.length >= 12) break;
  }

  /* demand: Google autocomplete, a few at a time */
  const out: PromptIdea[] = [];
  for (let i = 0; i < ideas.length; i += 4) {
    const batch = ideas.slice(i, i + 4);
    const sug = await Promise.all(batch.map((x) => googleSuggest(x.keyword, input.language || "en")));
    batch.forEach((x, j) => {
      const s = sug[j];
      const head = norm(x.keyword).split(" ").slice(0, 2).join(" ");
      const hits = (s ?? []).filter((t) => norm(t).includes(head));
      out.push({ ...x, suggest: hits.slice(0, 3), demand: s === null ? "unknown" : hits.length ? "searched" : "not_seen" });
    });
  }
  /* searched first, then the rest; tracked ones last */
  const rank = (x: PromptIdea) => (x.tracked ? 3 : x.demand === "searched" ? 0 : x.demand === "unknown" ? 1 : 2);
  return out.sort((a, b) => rank(a) - rank(b));
}
