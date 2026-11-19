/* ── Prompt engine ──────────────────────────────────────────────────────
   The 25 questions a brand is tracked on. Everything downstream (every
   visibility number, every gap, every fix) is only as real as these
   questions, so they are built from three kinds of evidence, not from a
   template:

     1. The brand's own site, read deeply: homepage plus up to six pages
        (features, use cases, pricing, customers, integrations,
        comparisons). It tells us what is really on offer, so a question
        never asks for something the brand doesn't do.
     2. Real demand: Google's search suggestions for the category, the
        rivals and the problems (lib/demand.ts). These are phrases many
        people actually typed, so the modifiers come from buyers, not from
        us.
     3. The confirmed rivals, for the comparison and alternatives questions.

   One model call (Gemini 3.6 Flash, Flash-Lite as the fallback) turns the
   evidence into questions written the way people type into ChatGPT. Code
   then checks every question:
     - the brand is never named in a tracked question
     - rivals appear only where they belong
     - no near-duplicates
     - every topic gets its share
   Templates fill any gap, so the step never fails.

   Topic mix (25): Discovery 5 · Use case 5 · Audience 5 · Problem 4 ·
   Comparison 3 · Alternatives 3. That is broad enough to measure
   visibility, and still mostly buying questions.
   ───────────────────────────────────────────────────────────────────── */

import { searchDemand } from "@/lib/demand";
import { ungroundedQuery } from "@/lib/gemini";
import { countryOf, languageOf, type Market } from "@/lib/markets";
import { assertPublicHost } from "@/lib/net-guard";
import { brandQuestions } from "@/lib/prompts";
import { fetchSiteSignal, signalText } from "@/lib/site";
import {
  MAX_PROMPTS,
  PROMPT_TOPICS,
  clean,
  templatePrompts,
  tidyQuestion,
  type PromptItem,
  type SetupBrand,
} from "@/lib/scan-setup";

type Topic = (typeof PROMPT_TOPICS)[number];

const QUOTA: Record<Topic, number> = {
  Discovery: 5,
  "Use case": 5,
  Audience: 5,
  Problem: 4,
  Comparison: 3,
  Alternatives: 3,
};

/* Template slots map onto topics, for the fallback. */
const SLOT_TOPIC: Record<string, Topic> = {
  discovery: "Discovery",
  audience: "Audience",
  usecase_a: "Use case",
  usecase_b: "Use case",
  problem_a: "Problem",
  problem_b: "Problem",
  comparison: "Comparison",
  alternatives: "Alternatives",
};

export interface PromptPlan {
  prompts: PromptItem[];
  brandQuestion: string;
  /** One line on who buys this, from the model, shown above the questions. */
  buyer?: string;
  /** How many real search phrases fed the questions (0 = site only). */
  demandCount: number;
}

const key = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
const STOP = new Set(["the", "and", "for", "with", "what", "which", "best", "are", "is", "how", "can", "you", "that", "your", "top", "2026", "2025"]);

/* Same question in other words: most of the meaningful words overlap. */
function nearDuplicate(a: string, b: string) {
  const A = new Set(key(a));
  const B = new Set(key(b));
  if (!A.size || !B.size) return false;
  let both = 0;
  for (const w of A) if (B.has(w)) both++;
  return both / Math.min(A.size, B.size) >= 0.8;
}

function mentions(text: string, name: string) {
  const n = name.toLowerCase().trim();
  if (n.length < 3) return false;
  const t = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  return t.includes(` ${n.replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `);
}

export async function planPrompts(input: {
  domain: string;
  brand: SetupBrand;
  competitors: string[];
  market: Market;
}): Promise<PromptPlan> {
  const { brand, competitors, market } = input;
  const language = languageOf(market.language);
  const country = countryOf(market.country);
  const names = [brand.brandName, ...competitors];
  const templateBrand = brandQuestions(brand.brandName, brand.nounPhrase, competitors)[0].question;

  /* ── evidence, gathered in parallel ─────────────────────────── */
  let siteText = "";
  const [site, demand] = await Promise.all([
    (async () => {
      try {
        await assertPublicHost(input.domain);
        return await fetchSiteSignal(input.domain);
      } catch {
        return null;
      }
    })(),
    /* suggestions are language-specific; seeds are English, so only use
       them for English markets rather than mix languages */
    market.language === "en"
      ? searchDemand({
          brandName: brand.brandName,
          nounPhrase: brand.nounPhrase,
          category: brand.category,
          competitors,
          problems: [...brand.problems],
          language: "en",
          country: market.country,
        })
      : Promise.resolve([] as string[]),
  ]);
  if (site?.ok) siteText = signalText(site, input.domain).slice(0, 7000);

  /* ── one model call ─────────────────────────────────────────── */
  const where = country.code === "global" ? "anywhere in the world" : `in ${country.name}`;
  /* one spare per topic: a question the checks drop is replaced by the
     model's own next-best one, not by a weaker template */
  const quotaLines = PROMPT_TOPICS.map((t) => `- ${t} (${QUOTA[t] + 1}): ${TOPIC_BRIEF[t]}`).join("\n");
  const prompt = `You are a senior search-marketing strategist. Choose the questions real buyers are MOST likely to ask an AI assistant such as ChatGPT when they look for what this company sells. Each question will be asked to ChatGPT every week to see whether it recommends the company, so every question must be:
(a) something many real people actually ask, and
(b) a question where this company is a genuinely good answer.

COMPANY
- Brand: ${brand.brandName} (${input.domain}). Never put this name in a question.
- Sells: ${brand.nounPhrase} (category: ${brand.category})
- Serves: ${brand.audience ? `${brand.audience}${brand.context && brand.context !== brand.audience ? `; setting: ${brand.context}` : ""} (a guess from the site; the WEBSITE text below wins if it shows other buyers)` : "work it out from the WEBSITE text below"}
- Jobs it does: ${brand.useCases.filter(Boolean).join("; ") || "see website"}
- Problems it solves: ${brand.problems.filter(Boolean).join("; ") || "see website"}
- Known rivals: ${competitors.join(", ") || "none confirmed; use rivals the website or the search phrases name, if any"}
- Buyers are ${where} and write in ${language.name}.

WEBSITE (the company's own pages):
${siteText || `(could not be read; use the fields above)`}

REAL SEARCHES PEOPLE TYPE (search-engine suggestions, real demand):
${demand.length ? demand.map((d) => `- ${d}`).join("\n") : "(none available; rely on the website)"}

Think first (do not output): who buys this, the situations they are in, what they compare, what worries them, and which of the real searches match what this company offers.

Then write ${MAX_PROMPTS + PROMPT_TOPICS.length} questions in ${language.name}, grouped by topic, exactly this many per topic (best first within each topic):
${quotaLines}

Rules:
- Never name ${brand.brandName}. Name rivals only in Comparison and Alternatives, and only real ones from the list or the searches.
- Write the way a person types into ChatGPT, not ad copy. Mix roughly half short questions (4–9 words, like a search) with half conversational ones that carry one real constraint (team size, budget, industry, a tool it must work with, location), 10–22 words.
- Prefer the modifiers that appear in the real searches (audiences, industries, use cases, price words) when the website supports them. Turn search phrases into natural questions; do not copy them word for word.
- Stay inside what the website shows the company offers. No audience, feature or use the site does not support.
- Every question must be different in what it asks, not just in wording. Each Comparison question compares a different pair, and each Alternatives question a different rival where possible.
- If the business serves a place (a city, a region, near me), ask the way locals do ("best plumber in Austin", "emergency plumber near me open now").
- The current year is ${new Date().getFullYear()}. Put a year in at most 3 questions, and only that year. No questions about logging in, support or the company's own pricing page.
- Each under 140 characters, normal sentence capitalization, brand names spelled as given.

Also write one question about the brand itself in ${language.name}: what ChatGPT knows about ${brand.brandName}, who it suits, and its alternatives.

Respond with ONLY this JSON:
{"buyer":"one sentence: who buys this and why","questions":[{"topic":"Discovery","text":"..."}],"brand":"..."}`;

  type Raw = { buyer?: unknown; questions?: unknown; brand?: unknown };
  let parsed: Raw | null = null;
  /* Time budget. The route is cut off at 120 s and the evidence above takes
     up to ~15 s. Gemini 3.6 Flash thinks before it writes: on 19 Nov 2026 it
     took ~54 s for this prompt and spent ~1,900 of the 4,096 tokens on
     thinking. With no cap of its own it ran past the route's old 60 s limit,
     the request died, and the Questions step silently kept the 7 template
     questions (every new brand from ~13 Nov had 4–8 questions instead of 25).
     So: Flash gets 40 s and room to think (8,192 tokens), then Flash-Lite
     (~11 s) gets two 25 s tries. Worst case stays under the route limit. */
  const tries: { model?: string; timeoutMs: number; maxAttempts: number }[] = [
    { model: "gemini-3.6-flash", timeoutMs: 40_000, maxAttempts: 1 },
    { model: undefined, timeoutMs: 25_000, maxAttempts: 2 },
  ];
  for (const { model, timeoutMs, maxAttempts } of tries) {
    try {
      const raw = await ungroundedQuery(prompt, { model, temperature: 0.4, maxTokens: 8192, timeoutMs, maxAttempts });
      const json = raw.match(/\{[\s\S]*\}/);
      if (json) {
        parsed = JSON.parse(json[0]) as Raw;
        if (Array.isArray(parsed.questions) && parsed.questions.length >= 10) break;
      }
    } catch (err) {
      console.warn(`[prompt-engine] ${model ?? "default model"} failed:`, err instanceof Error ? err.message : err);
    }
  }

  /* ── check every question, keep the best per topic ──────────── */
  const kept: { topic: Topic; text: string }[] = [];
  const spare: { topic: Topic; text: string }[] = [];
  const rivalAllowed = new Set<Topic>(["Comparison", "Alternatives"]);
  const accept = (topic: Topic, rawText: unknown, into: { topic: Topic; text: string }[]) => {
    const text = tidyQuestion(clean(rawText, 160), names);
    if (text.length < 12 || text.length > 160) return;
    if (mentions(text, brand.brandName)) return;
    if (!rivalAllowed.has(topic) && competitors.some((c) => mentions(text, c))) return;
    if ([...kept, ...spare].some((k) => nearDuplicate(k.text, text))) return;
    into.push({ topic, text });
  };

  const items = Array.isArray(parsed?.questions) ? (parsed!.questions as unknown[]) : [];
  const counts = new Map<Topic, number>();
  for (const it of items) {
    const q = (it ?? {}) as { topic?: unknown; text?: unknown };
    const topic = PROMPT_TOPICS.find((t) => t === q.topic);
    if (!topic) continue;
    const n = counts.get(topic) ?? 0;
    if (n < QUOTA[topic]) {
      const before = kept.length;
      accept(topic, q.text, kept);
      if (kept.length > before) counts.set(topic, n + 1);
    } else {
      accept(topic, q.text, spare);
    }
  }

  /* Short topics borrow from the model's extras, then from the templates. */
  if (kept.length < MAX_PROMPTS) {
    for (const s of spare) {
      if (kept.length >= MAX_PROMPTS) break;
      kept.push(s);
    }
  }
  if (kept.length < MAX_PROMPTS) {
    for (const t of templatePrompts(brand, competitors)) {
      if (kept.length >= MAX_PROMPTS) break;
      accept(SLOT_TOPIC[t.slot] ?? "Discovery", t.text, kept);
    }
  }

  /* ── order by topic; the first Discovery question is the "discovery"
     slot (the competitor read and the broad score key off it) ─── */
  const ordered = PROMPT_TOPICS.flatMap((t) => kept.filter((k) => k.topic === t)).slice(0, MAX_PROMPTS);
  let n = 0;
  let discoveryUsed = false;
  const prompts: PromptItem[] = ordered.map((k) => {
    let slot: string;
    if (k.topic === "Discovery" && !discoveryUsed) {
      discoveryUsed = true;
      slot = "discovery";
    } else {
      slot = `g_${++n}`;
    }
    return { text: k.text, slot, on: true, topic: k.topic };
  });

  const brandText = tidyQuestion(clean(parsed?.brand, 400), names);
  return {
    prompts,
    brandQuestion: brandText.length >= 20 && mentions(brandText, brand.brandName) ? brandText : templateBrand,
    buyer: typeof parsed?.buyer === "string" ? clean(parsed.buyer, 200) : undefined,
    demandCount: demand.length,
  };
}

const TOPIC_BRIEF: Record<Topic, string> = {
  Discovery: "the head questions, broad and high volume: \"best X\", \"top X for small teams\", \"what is the best X right now\".",
  "Use case": "one specific job the product does: \"best X for [job]\", \"what X should I use to [job]\".",
  Audience: "a specific buyer group, industry, company size or role, weighted by how many real buyers each is: at least 3 for the MAIN buyers (homeowners for a home service, small teams for most software), the rest for other segments the site or the searches name: \"X for real estate agents\", \"X for a 10-person team\", \"X for renters\".",
  Problem: "the pain in the buyer's own words, before they know the category: \"How do I …?\", \"What's the easiest way to …?\".",
  Comparison: "head-to-head between leading options, or \"which is better for …\": \"[Rival A] vs [Rival B] for [situation]\".",
  Alternatives: "\"alternatives to [leading rival]\", \"cheaper alternative to [rival]\", \"[rival] alternative for [situation]\".",
};
