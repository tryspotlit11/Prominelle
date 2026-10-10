import { NextRequest, NextResponse } from "next/server";
import { ungroundedQuery } from "@/lib/gemini";
import { brandQuestions } from "@/lib/prompts";
import { countryOf, languageOf, cleanMarket } from "@/lib/markets";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  clean,
  cleanCompetitors,
  parseSetup,
  templatePrompts,
  tidyQuestion,
  type PromptItem,
} from "@/lib/scan-setup";

/* The Questions step: the questions a scan will ask, written for the
   chosen market. Template questions (validated, one per slot) are kept and,
   for a non-English market, translated; four extra buyer questions are
   suggested, switched off until the person picks them. One model call, no
   search credits. Any failure falls back to the English templates, so the
   step never blocks. */

export const maxDuration = 30;

const LIMIT = 30;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const gate = rateLimit(`scan-prompts:${clientIp(req.headers)}`, LIMIT, WINDOW_MS);
  if (!gate.ok) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const setup = parseSetup({ ...body, prompts: [] });
  if (!setup) {
    return NextResponse.json({ error: "Brand details are missing." }, { status: 400 });
  }
  const competitors = cleanCompetitors(body.competitors);
  const market = cleanMarket(body.market);
  const { brand } = setup;

  const base = templatePrompts(brand, competitors);
  const branded = brandQuestions(brand.brandName, brand.nounPhrase, competitors)[0].question;
  const language = languageOf(market.language);
  const country = countryOf(market.country);

  const names = [brand.brandName, ...competitors];
  let prompts: PromptItem[] = base;
  let brandQuestion = branded;

  try {
    const where = country.code === "global" ? "anywhere in the world" : `in ${country.name}`;
    const raw = await ungroundedQuery(`You write the questions buyers type into AI assistants like ChatGPT.

Product category: ${brand.nounPhrase}
Buyers are ${where} and write in ${language.name}.
Use normal sentence capitalization and spell brand names exactly as given (${names.join(", ")}).
Do NOT mention the brand "${brand.brandName}" in the extra questions.

1. Rewrite each numbered question below in natural ${language.name}, the way a buyer ${where} would really type it. Keep product and brand names exactly as they are. Keep the same meaning and order.
${base.map((p, i) => `${i + 1}. ${p.text}`).join("\n")}
B. ${branded}

2. Add 4 NEW, different buyer questions in ${language.name} about choosing ${brand.nounPhrase} (comparisons, pricing, use cases, alternatives). Each under 120 characters.

Respond with ONLY this JSON:
{"rewritten":["...", "..."],"brand":"...","extra":["...","...","...","..."]}`);

    const json = raw.match(/\{[\s\S]*\}/);
    if (json) {
      const parsed = JSON.parse(json[0]) as { rewritten?: unknown; brand?: unknown; extra?: unknown };
      const rewritten = Array.isArray(parsed.rewritten) ? parsed.rewritten : [];
      /* only trust the rewrite if it lines up one-to-one with the templates */
      if (market.language !== "en" && rewritten.length === base.length) {
        prompts = base.map((p, i) => ({ ...p, text: tidyQuestion(clean(rewritten[i], 160) || p.text, names) }));
        brandQuestion = tidyQuestion(clean(parsed.brand, 400) || branded, names);
      }
      const seen = new Set(prompts.map((p) => p.text.toLowerCase()));
      const extra = (Array.isArray(parsed.extra) ? parsed.extra : [])
        .map((e) => tidyQuestion(clean(e, 160), names))
        .filter((t) => t.length >= 12 && !seen.has(t.toLowerCase()) && !t.toLowerCase().includes(brand.brandName.toLowerCase()))
        .slice(0, 4);
      prompts = [
        ...prompts,
        ...extra.map((text, i) => ({ text, slot: `custom_${50 + i}`, on: false, suggested: true })),
      ];
    }
  } catch (err) {
    console.warn("[scan-prompts] falling back to templates:", err instanceof Error ? err.message : err);
  }

  return NextResponse.json({ prompts, brandQuestion });
}
