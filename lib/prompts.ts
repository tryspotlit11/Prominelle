import type { BrandInfo } from "./derive";

export type QuestionSlot =
  | "discovery"
  | "audience"
  | "usecase_a"
  | "problem_a"
  | "problem_b"
  | "comparison"
  | "alternatives"
  | "branded";

export type QuestionIntent =
  | "commercial"
  | "natural"
  | "transactional"
  | "branded";

export interface ScanQuestion {
  question: string;
  type: "category" | "brand";
  /** Template slot, or custom_N for a question the user added. Stable
      across scans: the dashboard keys questions by it. */
  slot: QuestionSlot | `custom_${number}` | `g_${number}`;
  /** Topic (a report question type: Discovery, Use case, …). Set on
      generated questions; older sets fall back to the slot. */
  kind?: string;
  intent: QuestionIntent;
  /** Market the question is asked in (lib/markets). Stored on the frozen
      prompt set, so weekly re-scans ask in the same country + language. */
  country?: string;
  language?: string;
}

export interface BrandProfile {
  nounPhrase: string;
  audience: string;
  useCases: [string, string];
  problems: [string, string];
  attribute: string;
  context: string;
}

function buildCategoryQuestions(
  p: BrandProfile,
  competitors: string[],
): ScanQuestion[] {
  const comp1 = competitors[0] || "";
  const comp2 = competitors[1] || "";

  const questions: ScanQuestion[] = [
    {
      question: `best ${p.nounPhrase} 2026`,
      type: "category",
      slot: "discovery",
      intent: "commercial",
    },
    {
      question: `best ${p.nounPhrase} for ${p.audience}`,
      type: "category",
      slot: "audience",
      intent: "commercial",
    },
    {
      question: `best ${p.nounPhrase} for ${p.useCases[0]}`,
      type: "category",
      slot: "usecase_a",
      intent: "commercial",
    },
  ];

  if (p.problems[0]) {
    questions.push({
      question: `How do I ${p.problems[0]}?`,
      type: "category",
      slot: "problem_a",
      intent: "natural",
    });
  }

  if (p.problems[1]) {
    questions.push({
      question: `What tools help me ${p.problems[1]}?`,
      type: "category",
      slot: "problem_b",
      intent: "natural",
    });
  }

  if (comp1 && comp2) {
    questions.push({
      question: `${comp1} vs ${comp2} for ${p.useCases[0]}`,
      type: "category",
      slot: "comparison",
      intent: "commercial",
    });
  }

  if (comp1) {
    questions.push({
      question: p.context ? `alternatives to ${comp1} for ${p.context}` : `alternatives to ${comp1}`,
      type: "category",
      slot: "alternatives",
      intent: "transactional",
    });
  }

  return questions;
}

/* ── Validator ──────────────────────────────────────────────────
   A question must pass every check before it reaches Tavily.
   Failing questions are dropped — fewer good questions beats
   eight broken ones, and each rejected question saves a credit. */

const GENERIC_ONLY = /^(software|solutions?|products?|tools?|platforms?|services?)$/i;

interface Rejection {
  question: string;
  reason: string;
}

export function validateQuestions(
  questions: ScanQuestion[],
): { valid: ScanQuestion[]; rejected: Rejection[] } {
  const seen = new Set<string>();
  const valid: ScanQuestion[] = [];
  const rejected: Rejection[] = [];

  for (const q of questions) {
    const text = q.question;

    if (/(\b\w+)\s+\1\b/i.test(text)) {
      rejected.push({ question: text, reason: "repeated adjacent word" });
      continue;
    }

    if (/\{\w*\}/.test(text) || /\s{2,}/.test(text.trim())) {
      rejected.push({ question: text, reason: "unfilled template slot" });
      continue;
    }

    if (/\b(for|in|with|about|to)\s*$/i.test(text.trim())) {
      rejected.push({ question: text, reason: "modifier missing" });
      continue;
    }

    const words = text.split(/\s+/);
    if (words.every(w => GENERIC_ONLY.test(w))) {
      rejected.push({ question: text, reason: "all generic words" });
      continue;
    }

    if (text.length < 15 || text.length > 100) {
      rejected.push({ question: text, reason: `length ${text.length} outside 15-100` });
      continue;
    }

    const key = text.toLowerCase().trim();
    if (seen.has(key)) {
      rejected.push({ question: text, reason: "duplicate" });
      continue;
    }

    seen.add(key);
    valid.push(q);
  }

  return { valid, rejected };
}

/* ── Public API ─────────────────────────────────────────────── */

export function profileFromBrand(brand: BrandInfo): BrandProfile {
  return {
    nounPhrase: brand.nounPhrase,
    audience: brand.audience,
    useCases: brand.useCases,
    problems: brand.problems,
    attribute: brand.attribute,
    context: brand.context,
  };
}

export function categoryQuestions(
  brand: BrandInfo,
  competitors: string[] = [],
): ScanQuestion[] {
  const profile = profileFromBrand(brand);
  const raw = buildCategoryQuestions(profile, competitors);
  const { valid, rejected } = validateQuestions(raw);

  if (rejected.length > 0) {
    console.warn(
      `[prompts] ${rejected.length} question(s) rejected for ${brand.brandName}:`,
      rejected.map(r => `"${r.question}" — ${r.reason}`).join("; "),
    );
  }

  return valid;
}

export function discoveryQuestion(nounPhrase: string): string {
  return `best ${nounPhrase} 2026`;
}

export function brandQuestions(
  brandName: string,
  nounPhrase: string,
  competitors: string[],
): ScanQuestion[] {
  const versus =
    competitors.length > 0
      ? ` How does it compare to ${competitors.slice(0, 3).join(", ")}?`
      : "";

  return [
    {
      question: `What do you know about ${brandName}? Who would you recommend it to for ${nounPhrase}, and what are the alternatives?${versus}`,
      type: "brand",
      slot: "branded",
      intent: "branded",
    },
  ];
}
