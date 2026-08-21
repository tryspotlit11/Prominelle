import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { tavilySearch } from "@/lib/tavily";
import type { TavilyResult } from "@/lib/tavily";
import { deriveBrandInfo, cleanDomain } from "@/lib/derive";
import { extractBrands } from "@/lib/brands";
import {
  categoryQuestions,
  brandQuestions,
  discoveryQuestion,
  type ScanQuestion,
} from "@/lib/prompts";
import { buildSourceList, findGaps } from "@/lib/citations";
import { getCategoryCache, setCategoryCache } from "@/lib/cache";
import {
  detectMention,
  calculateVisibilityScore,
  calculateSplitScore,
} from "@/lib/scoring";
import { saveScan, type QuestionData } from "@/lib/store";
import { getCurrentUser, setPendingScanCookie } from "@/lib/auth";
import { runVariants } from "@/lib/variants";
import { runDiagnostics } from "@/lib/diagnostics";
import { runColdPoll } from "@/lib/cold-poll";
import type { Citation } from "@/lib/gemini";

export const maxDuration = 300;

interface Answer {
  question: string;
  text: string;
  citations: Citation[];
  results: TavilyResult[];
  latencyMs: number;
  scanQ: ScanQuestion;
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

    /* ── 1 · Read the brand's own site ──────────────────────────── */
    const brand = await deriveBrandInfo(host);

    const ask = async (q: ScanQuestion, depth: "basic" | "advanced"): Promise<Answer> => {
      const start = Date.now();
      const search = await tavilySearch(q.question, 10, depth);
      return {
        question: q.question,
        text: search.answer,
        citations: search.citations,
        results: search.results,
        latencyMs: Date.now() - start,
        scanQ: q,
      };
    };

    /* ── 2 · Discovery question — cached per nounPhrase ─────────── */
    const discoveryQ = discoveryQuestion(brand.nounPhrase);
    const cacheKey = brand.nounPhrase;
    const cached = await getCategoryCache(cacheKey);
    const cachedDiscovery = cached?.responses.find(
      (r) => r.question === discoveryQ,
    );

    const allCategoryQs = categoryQuestions(brand);
    const discoverySlot = allCategoryQs.find(q => q.slot === "discovery")!;

    let discovery: Answer;
    if (cachedDiscovery) {
      discovery = { ...cachedDiscovery, results: [], latencyMs: 0, scanQ: discoverySlot };
    } else {
      discovery = await ask(discoverySlot, "basic");
      await setCategoryCache(
        cacheKey,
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

    /* ── 3 · Competitors ────────────────────────────────────────── */
    const competitors = extractBrands(
      discovery.text,
      [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")],
      5,
    ).map((b) => b.name);

    /* ── 4 · Remaining category questions ───────────────────────── */
    const restCategoryQs = allCategoryQs.filter(q => q.slot !== "discovery");

    const categoryAnswers: Answer[] = [discovery];
    for (const q of restCategoryQs) {
      categoryAnswers.push(await ask(q, "basic"));
    }

    /* ── 5 · Branded question ───────────────────────────────────── */
    const brandAnswers: Answer[] = [];
    for (const q of brandQuestions(brand.brandName, brand.nounPhrase, competitors)) {
      brandAnswers.push(await ask(q, "advanced"));
    }

    /* ── 6 · Sources ────────────────────────────────────────────── */
    const allCitations = [...categoryAnswers, ...brandAnswers].flatMap(
      (r) => r.citations,
    );
    const sourceList = buildSourceList(allCitations, host);
    const gaps = findGaps(sourceList, host);

    /* ── 7 · Mentions ───────────────────────────────────────────── */
    const toQuestion = (r: Answer): QuestionData => {
      const { mentioned, position } = detectMention(r.text, brand.brandName);
      return {
        question: r.question,
        type: r.scanQ.type,
        slot: r.scanQ.slot,
        intent: r.scanQ.intent,
        text: r.text,
        citations: r.citations,
        mentioned,
        position,
        latencyMs: r.latencyMs,
      };
    };

    const categoryQs = categoryAnswers.map(toQuestion);
    const brandQs = brandAnswers.map(toQuestion);
    const questions = [...categoryQs, ...brandQs];

    /* ── 8 · Split score ────────────────────────────────────────── */
    const splitScore = calculateSplitScore(categoryQs);
    const score = splitScore.overall;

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

    /* ── 9 · W3: Phrasing variants on winnable questions ─────────
       Run 5 variants on usecase_a, usecase_b, comparison — the
       questions where a small brand can actually win. Shares Tavily
       results (0 extra credits), only LLM calls (free-tier). */
    const VARIANT_SLOTS = ["usecase_a", "usecase_b", "comparison"];
    const variantAnswers = categoryAnswers.filter(
      a => a.scanQ.slot && VARIANT_SLOTS.includes(a.scanQ.slot),
    );

    const variantResults = await Promise.all(
      variantAnswers.map(a => {
        const modifier = a.scanQ.slot === "comparison"
          ? brand.useCases[0]
          : a.scanQ.slot === "usecase_a"
            ? brand.useCases[0]
            : brand.useCases[1];
        return runVariants(
          a.question,
          a.scanQ.slot,
          brand.nounPhrase,
          modifier,
          a.results,
          brand.brandName,
          5,
        );
      }),
    );

    /* ── 10 · W4: Diagnostic checks (parallel, mostly HTTP) ────── */
    const diagnostics = await runDiagnostics(
      host,
      brand.brandName,
      sourceList,
      competitors,
    );

    /* ── 11 · W5: Cold-knowledge poll (1 LLM call, no search) ──── */
    const coldKnowledge = await runColdPoll(brand.brandName, brand.nounPhrase);

    const scanData = {
      domain: host,
      brandName: brand.brandName,
      category: brand.category,
      nounPhrase: brand.nounPhrase,
      competitors,
      score,
      broadScore: splitScore.broad,
      categoryScore: splitScore.category,
      competitorScores,
      rank,
      totalInCategory: allScores.length,
      sourceList,
      gaps,
      fanOutQueries: [...new Set(questions.map((q) => q.question))],
      questions,
      variants: variantResults,
      diagnostics,
      coldKnowledge,
    };

    const id = uuid();
    const currentUser = await getCurrentUser();
    await saveScan(id, scanData, { userId: currentUser?.id ?? null });
    await setPendingScanCookie(id);

    return NextResponse.json({ id, ...scanData });
  } catch (err) {
    console.error("Scan error:", err);
    const message =
      err instanceof Error ? err.message : "Scan failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
