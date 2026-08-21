import type { BrandInfo } from "./derive";

export type QuestionSlot =
  | "discovery"
  | "audience"
  | "usecase_a"
  | "usecase_b"
  | "attribute"
  | "comparison"
  | "alternatives"
  | "branded";

export type QuestionIntent =
  | "commercial"
  | "transactional"
  | "branded";

export interface ScanQuestion {
  question: string;
  type: "category" | "brand";
  slot: QuestionSlot;
  intent: QuestionIntent;
}

export interface BrandProfile {
  nounPhrase: string;
  audience: string;
  useCases: [string, string];
  attribute: string;
  context: string;
}

function buildUnbranded(p: BrandProfile): ScanQuestion[] {
  return [
    {
      question: `best ${p.nounPhrase} 2026`,
      type: "category",
      slot: "discovery",
      intent: "commercial",
    },
    {
      question: `top rated ${p.nounPhrase} for ${p.audience}`,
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
    {
      question: `best ${p.nounPhrase} for ${p.useCases[1]}`,
      type: "category",
      slot: "usecase_b",
      intent: "commercial",
    },
    {
      question: `best ${p.attribute} ${p.nounPhrase} for ${p.context}`,
      type: "category",
      slot: "attribute",
      intent: "commercial",
    },
    {
      question: `compare leading ${p.nounPhrase} for ${p.useCases[0]}`,
      type: "category",
      slot: "comparison",
      intent: "commercial",
    },
    {
      question: `top alternatives for ${p.nounPhrase} in ${p.context}`,
      type: "category",
      slot: "alternatives",
      intent: "transactional",
    },
  ];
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

    const words = text.split(/\s+/);
    if (words.every(w => GENERIC_ONLY.test(w))) {
      rejected.push({ question: text, reason: "all generic words" });
      continue;
    }

    if (text.length < 20 || text.length > 90) {
      rejected.push({ question: text, reason: `length ${text.length} outside 20-90` });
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
    attribute: brand.attribute,
    context: brand.context,
  };
}

export function categoryQuestions(brand: BrandInfo): ScanQuestion[] {
  const profile = profileFromBrand(brand);
  const raw = buildUnbranded(profile);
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
