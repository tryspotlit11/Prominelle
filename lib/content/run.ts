/* ── Content jobs ──────────────────────────────────────────────────────
   The slow steps run after the response (next/server `after`), so a closed
   tab or a slow model never loses work; the page polls the piece's stage.
   Each step writes its result or a plain error on the row.

     research          researching → sources    (~15–30 s)
     the person picks the pages to learn from (step 2)
     analyse + outline outlining   → outline    (~20–60 s)
     write             writing     → ready      (~40–120 s)

   "Write it for me" (settings.auto, 23 Dec) runs all three in a row with
   the pre-picked pages. If a step fails, the person lands on that step.
   ───────────────────────────────────────────────────────────────────── */

import type { BrandReport } from "@/lib/brand-report";
import { getFacts } from "@/lib/moves/store";
import type { PromptStat } from "@/lib/report-metrics";
import type { SetupBrand } from "@/lib/scan-setup";
import { planOutline, writeArticle } from "./ai";
import { analyzeSelected } from "./analysis";
import { extractFaq, slugify } from "./markdown";
import { researchPrompt } from "./research";
import { updatePiece } from "./store";
import { defaultSettings, type ContentPiece, type Outline, type Research } from "./types";

/* questions are already written in the brand's market language */
export const LANGUAGE = "the same language as the QUESTION";

export const plainError = (err: unknown) => {
  const m = err instanceof Error ? err.message : "Something went wrong.";
  return /rate limit|busy|unavailable|429|503|aborted|timeout/i.test(m)
    ? "The writer is busy right now. Try again in a minute."
    : m.length > 160
      ? "Something went wrong. Try again."
      : m;
};

/* Today's saved Facts, so a page never quotes an old price or plan. */
async function withFacts(piece: ContentPiece, research: Research): Promise<Research> {
  const f = piece.clientId ? await getFacts(piece.ownerId, piece.clientId).catch(() => null) : null;
  if (!f) return research;
  const lines = [
    f.price && `Price: ${f.price}`,
    f.plans && `Plans: ${f.plans.replace(/\n/g, "; ")}`,
    f.freePlan && `Free plan or trial: ${f.freePlan}`,
    f.differentiators.length > 0 && `Why people pick it: ${f.differentiators.join("; ")}`,
  ].filter(Boolean);
  return { ...research, brand: { ...research.brand, facts: lines.join("\n") } };
}

/* Step 1 → 2: read everything, then let the person pick the pages. */
export async function runResearch(input: {
  piece: ContentPiece;
  report: BrandReport;
  prompt: PromptStat;
  brand: SetupBrand | null;
  rivals: string[];
}): Promise<void> {
  const { piece } = input;
  try {
    const { research, keyword, format: found } = await researchPrompt({
      report: input.report,
      prompt: input.prompt,
      brand: input.brand,
      rivals: input.rivals,
      sourceUrl: piece.mode === "optimize" ? piece.settings.sourceUrl : undefined,
    });
    if (piece.mode === "optimize" && !research.original) {
      throw new Error("We couldn't read that page. Check the address is public and try again.");
    }
    /* the person's keyword wins; ours fills an empty one */
    const kw = piece.keyword || keyword;
    /* an improved page keeps the type it already is */
    const format = piece.mode === "optimize" ? found : piece.format;
    const settings =
      piece.mode === "optimize"
        ? { ...defaultSettings(format), notes: piece.settings.notes, tone: piece.settings.tone, sourceUrl: piece.settings.sourceUrl, moveId: piece.settings.moveId, auto: piece.settings.auto }
        : piece.settings;
    const auto = Boolean(settings.auto) && research.baselines.some((b) => b.selected);
    const saved = await updatePiece(piece.id, piece.ownerId, { research, keyword: kw, format, settings, stage: auto ? "outlining" : "sources", error: null });
    if (auto && saved) await runOutline(saved, { reanalyse: true, write: true });
  } catch (err) {
    console.error("[content] research failed:", err);
    await updatePiece(piece.id, piece.ownerId, { stage: "failed", error: plainError(err) }).catch(() => {});
  }
}

/* Step 2 → 3: learn from the picked pages, then plan the outline. Also
   "New plan" on the outline (the analysis is reused when it exists). */
export async function runOutline(piece: ContentPiece, opts: { reanalyse: boolean; write?: boolean }): Promise<void> {
  try {
    if (!piece.research) throw new Error("Research is missing. Start a new piece.");
    let research = piece.research;
    if (opts.reanalyse || !research.terms) {
      const analysis = await analyzeSelected({ research, prompt: piece.prompt, format: piece.format, settings: piece.settings });
      research = { ...research, ...analysis };
      await updatePiece(piece.id, piece.ownerId, { research });
    }
    const outline = await planOutline({
      prompt: piece.prompt,
      keyword: piece.keyword,
      format: piece.format,
      settings: piece.settings,
      research: await withFacts(piece, research),
      language: LANGUAGE,
      mode: piece.mode,
    });
    /* the first plan is kept for "Reset outline" */
    const saved = await updatePiece(piece.id, piece.ownerId, {
      outline,
      title: outline.title,
      stage: opts.write ? "writing" : "outline",
      error: null,
      research: { ...research, outlineDefault: outline },
    });
    if (opts.write && saved) await runWrite(saved, outline);
  } catch (err) {
    console.error("[content] outline failed:", err);
    await updatePiece(piece.id, piece.ownerId, {
      stage: piece.outline ? "outline" : "sources",
      error: piece.outline
        ? "We couldn’t create a new outline. Your current outline is still here. Try again when you’re ready."
        : "We couldn’t create the outline. Your selected pages are saved. Try Create outline again.",
    }).catch(() => {});
  }
}

export async function runWrite(piece: ContentPiece, outline: Outline): Promise<void> {
  try {
    if (!piece.research) throw new Error("Research is missing. Start a new piece.");
    const body = await writeArticle({
      prompt: piece.prompt,
      keyword: piece.keyword,
      format: piece.format,
      settings: piece.settings,
      research: await withFacts(piece, piece.research),
      language: LANGUAGE,
      outline,
      mode: piece.mode,
    });
    if (body.split(/\s+/).length < 150) throw new Error("The article came back too short. Try again.");
    await updatePiece(
      piece.id,
      piece.ownerId,
      {
        body,
        title: outline.title,
        faq: extractFaq(body),
        meta: {
          seoTitle: outline.title.slice(0, 60),
          slug: outline.slug || slugify(outline.title),
          description: outline.description,
        },
        stage: "ready",
        error: null,
      },
      /* rewriting a finished page keeps the old one as a version */
      piece.body ? { note: "Before rewrite", previous: piece } : undefined,
    );
  } catch (err) {
    console.error("[content] write failed:", err);
    await updatePiece(piece.id, piece.ownerId, { stage: piece.body ? "ready" : "outline", error: plainError(err) }).catch(() => {});
  }
}
