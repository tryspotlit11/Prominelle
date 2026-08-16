import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { tavilySearch } from "@/lib/tavily";
import { deriveBrandInfo, cleanDomain } from "@/lib/derive";
import { extractBrands } from "@/lib/brands";
import {
  categoryQuestions,
  brandQuestions,
  discoveryQuestion,
} from "@/lib/prompts";
import { buildSourceList, findGaps } from "@/lib/citations";
import { getCategoryCache, setCategoryCache } from "@/lib/cache";
import { detectMention, calculateVisibilityScore } from "@/lib/scoring";
import { saveScan, type QuestionData } from "@/lib/store";
import { setPendingScanCookie } from "@/lib/auth";
import type { Citation } from "@/lib/gemini";

export const maxDuration = 300;

interface Answer {
  question: string;
  text: string;
  citations: Citation[];
  latencyMs: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain } = body as { domain: string };

    if (!domain || !domain.trim()) {
      return NextResponse.json(
        { error: "Website domain is required" },
        { status: 400 },
      );
    }

    if (!process.env.TAVILY_API_KEY) {
      return NextResponse.json(
        { error: "TAVILY_API_KEY not configured." },
        { status: 503 },
      );
    }

    const host = cleanDomain(domain);

    /* ── 1 · Read the brand's own site ──────────────────────────
       Costs no Tavily credit on the happy path — the homepage states the
       category, who it's for and what it does, which is what the questions
       below need in order to be specific. */
    const brand = await deriveBrandInfo(host);

    const ask = async (question: string, depth: "basic" | "advanced") => {
      const start = Date.now();
      const search = await tavilySearch(question, 10, depth);
      return {
        question,
        text: search.answer,
        citations: search.citations,
        latencyMs: Date.now() - start,
      } satisfies Answer;
    };

    /* ── 2 · Discovery question, first and alone ────────────────
       Broad and keyword-shaped so it names as many brands as possible —
       this single answer is where the competitor set comes from. Cached per
       category because it contains nothing brand-specific. */
    const discoveryQ = discoveryQuestion(brand.category);
    const cached = await getCategoryCache(brand.category);
    const cachedDiscovery = cached?.responses.find(
      (r) => r.question === discoveryQ,
    );

    let discovery: Answer;
    if (cachedDiscovery) {
      discovery = { ...cachedDiscovery, latencyMs: 0 };
    } else {
      discovery = await ask(discoveryQ, "basic");
      await setCategoryCache(
        brand.category,
        discovery.citations,
        [discoveryQ],
        [
          {
            question: discovery.question,
            text: discovery.text,
            citations: discovery.citations,
          },
        ],
      );
    }

    /* ── 3 · Competitors, harvested rather than recalled ────────
       A name can only enter this set if the model actually printed it, so
       there is no room for the invented-rival failure that asking an LLM
       "who are this brand's competitors?" produced. */
    const competitors = extractBrands(
      discovery.text,
      [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")],
      5,
    ).map((b) => b.name);

    /* ── 4 · The remaining questions ────────────────────────────
       Two more unbranded (use-case and feature), then one branded. The
       branded one runs on "advanced" depth because it's the answer we quote
       on the report. */
    const [, ...restCategoryQs] = categoryQuestions(
      brand.category,
      brand.audience,
      brand.feature,
    );

    const categoryAnswers: Answer[] = [discovery];
    for (const q of restCategoryQs) {
      categoryAnswers.push(await ask(q.question, "basic"));
    }

    const brandAnswers: Answer[] = [];
    for (const q of brandQuestions(brand.brandName, brand.category, competitors)) {
      brandAnswers.push(await ask(q.question, "advanced"));
    }

    /* ── 5 · Sources ────────────────────────────────────────────*/
    const allCitations = [...categoryAnswers, ...brandAnswers].flatMap(
      (r) => r.citations,
    );
    const sourceList = buildSourceList(allCitations, host);
    const gaps = findGaps(sourceList, host);

    /* ── 6 · Mentions ───────────────────────────────────────────*/
    const toQuestion = (r: Answer, type: "category" | "brand"): QuestionData => {
      const { mentioned, position } = detectMention(r.text, brand.brandName);
      return {
        question: r.question,
        type,
        text: r.text,
        citations: r.citations,
        mentioned,
        position,
        latencyMs: r.latencyMs,
      };
    };

    const categoryQs = categoryAnswers.map((r) => toQuestion(r, "category"));
    const brandQs = brandAnswers.map((r) => toQuestion(r, "brand"));
    const questions = [...categoryQs, ...brandQs];

    /* ── 7 · Score, from unbranded answers only ─────────────────
       A question containing the brand name almost always mentions the
       brand, so folding it into the score measures our own prompt rather
       than the brand's visibility. The branded answer stays in the report
       as evidence; it just doesn't get a vote. */
    const score = calculateVisibilityScore(categoryQs);

    const competitorScores: Record<string, number> = {};
    for (const comp of competitors) {
      competitorScores[comp] = calculateVisibilityScore(
        categoryQs.map((r) => detectMention(r.text, comp)),
      );
    }

    const allScores = [
      { name: brand.brandName, score },
      ...competitors.map((c) => ({ name: c, score: competitorScores[c] ?? 0 })),
    ].sort((a, b) => b.score - a.score);
    const rank = allScores.findIndex((s) => s.name === brand.brandName) + 1;

    const scanData = {
      domain: host,
      brandName: brand.brandName,
      category: brand.category,
      competitors,
      score,
      competitorScores,
      rank,
      totalInCategory: allScores.length,
      sourceList,
      gaps,
      fanOutQueries: [...new Set(questions.map((q) => q.question))],
      questions,
    };

    const id = uuid();
    await saveScan(id, scanData);
    await setPendingScanCookie(id);

    return NextResponse.json({ id, ...scanData });
  } catch (err) {
    console.error("Scan error:", err);
    const message =
      err instanceof Error ? err.message : "Scan failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
