import { NextRequest, NextResponse } from "next/server";
import { brandQuestions } from "@/lib/prompts";
import { cleanMarket } from "@/lib/markets";
import { planPrompts } from "@/lib/prompt-engine";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { cleanCompetitors, cleanHost, parseSetup, templatePrompts } from "@/lib/scan-setup";

/* The Questions step: the 25 questions a brand will be tracked on, grouped
   by buyer topic and written in the chosen market's language. Built from the
   brand's own site, real search demand and the confirmed rivals
   (lib/prompt-engine.ts). One model call, no Bright Data credits. Any failure
   falls back to the template questions, so the step never blocks. */

/* 120, not 60: the question writer can take ~55 s on its own, and at 60 the
   request was cut off and the step fell back to 7 template questions
   (lib/prompt-engine.ts keeps its own budget under this). */
export const maxDuration = 120;

const LIMIT = 20;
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
  const domain = cleanHost(body.domain);
  const { brand } = setup;

  try {
    if (!domain) throw new Error("no domain");
    const plan = await planPrompts({ domain, brand, competitors, market });
    return NextResponse.json(plan);
  } catch (err) {
    console.warn("[scan-prompts] falling back to templates:", err instanceof Error ? err.message : err);
    return NextResponse.json({
      prompts: templatePrompts(brand, competitors),
      brandQuestion: brandQuestions(brand.brandName, brand.nounPhrase, competitors)[0].question,
      demandCount: 0,
    });
  }
}
