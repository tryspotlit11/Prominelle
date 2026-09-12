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
import {
  detectMentionWithContext,
  matchesBrand,
  calculateVisibilityScore,
  calculateSplitScore,
} from "@/lib/scoring";
import { saveScan, getPromptSetForDomain, getPreviousScan, type QuestionData, type ScanData } from "@/lib/store";
import { computeDelta } from "@/lib/deltas";
import { generateRecommendations, createRecommendations } from "@/lib/recommendations";
import { runVariants, runRepeatVariants, computeRepeatStats, computeOverallConfidence, type RepeatStats } from "@/lib/variants";
import { repeatRunCount, type PlanId } from "@/lib/plans";
import { runDiagnostics } from "@/lib/diagnostics";
import { runColdPoll } from "@/lib/cold-poll";
import { generateAnswer, type Citation } from "@/lib/gemini";
import { ensureClient } from "@/lib/clients";

interface Answer {
  question: string;
  text: string;
  citations: Citation[];
  results: TavilyResult[];
  latencyMs: number;
  scanQ: ScanQuestion;
  searchQuery: string;
}

export async function executeScan(opts: {
  domain: string;
  userId?: string | null;
  /** Drives repeat-run count. Defaults to free — pass the real plan for
      paid users or they silently get free-tier variance fidelity. */
  planId?: PlanId;
  clientId?: string | null;
}): Promise<{ id: string; scanData: ScanData }> {
  const host = cleanDomain(opts.domain);

  const ask = async (q: ScanQuestion, depth: "basic" | "advanced"): Promise<Answer> => {
    const start = Date.now();
    const search = await tavilySearch(q.question, 10, depth);

    let text = search.answer;
    if (search.results.length > 0) {
      try {
        const generated = await generateAnswer(q.question, search.results);
        if (generated && generated.trim().length > 40) text = generated;
      } catch (err) {
        console.warn(
          `[scan-engine] answer generation failed for "${q.question}" — falling back to search summary:`,
          err instanceof Error ? err.message : err,
        );
      }
    }

    return {
      question: q.question,
      text,
      citations: search.citations,
      results: search.results,
      latencyMs: Date.now() - start,
      scanQ: q,
      searchQuery: q.question,
    };
  };

  /* ── 1 · Read the brand's own site ─────────────────────────── */
  const brand = await deriveBrandInfo(host);

  /* ── 2 · Frozen prompt set or generate new ─────────────────── */
  const frozenSet = await getPromptSetForDomain(host);
  let promptSet: ScanQuestion[];
  let promptSetIsNew = false;
  let earlyDiscovery: Answer | null = null;

  if (frozenSet && frozenSet.length > 0) {
    promptSet = frozenSet;
  } else {
    const dSlot: ScanQuestion = {
      question: discoveryQuestion(brand.nounPhrase),
      type: "category",
      slot: "discovery",
      intent: "commercial",
    };
    earlyDiscovery = await ask(dSlot, "basic");

    const initialCompetitors = extractBrands(
      earlyDiscovery.text,
      [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")],
      5,
    ).map(b => b.name);

    const catQs = categoryQuestions(brand, initialCompetitors);
    const bQs = brandQuestions(brand.brandName, brand.nounPhrase, initialCompetitors);
    promptSet = [...catQs, ...bQs];
    promptSetIsNew = true;
  }

  /* ── 3 · Cold-knowledge poll ───────────────────────────────── */
  const coldKnowledge = await runColdPoll(brand.brandName, brand.nounPhrase);

  /* ── 4 · Run all category questions ────────────────────────── */
  const catSet = promptSet.filter(q => q.type === "category");
  const brandQSet = promptSet.filter(q => q.type === "brand");

  const categoryAnswers: Answer[] = [];
  for (const q of catSet) {
    if (earlyDiscovery && q.slot === "discovery") {
      categoryAnswers.push(earlyDiscovery);
    } else {
      categoryAnswers.push(await ask(q, "basic"));
    }
  }

  /* ── 5 · Branded question ──────────────────────────────────── */
  const brandAnswers: Answer[] = [];
  for (const q of brandQSet) {
    brandAnswers.push(await ask(q, "advanced"));
  }

  /* ── 6 · Competitors ───────────────────────────────────────── */
  const discoveryAnswer = categoryAnswers.find(a => a.scanQ.slot === "discovery");
  const rawCompetitors = extractBrands(
    discoveryAnswer?.text || "",
    [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")],
    10,
  ).map(b => b.name);

  const competitors = rawCompetitors.filter(comp => {
    let count = 0;
    for (const a of categoryAnswers) {
      if (matchesBrand(a.text, comp)) count++;
    }
    return count >= 2;
  }).slice(0, 5);

  /* ── 7 · Sources ───────────────────────────────────────────── */
  const contentByUrl = new Map<string, string>();
  for (const a of [...categoryAnswers, ...brandAnswers]) {
    for (const r of a.results) {
      if (r.url && r.content) contentByUrl.set(r.url, r.content);
    }
  }

  const allCitations = [...categoryAnswers, ...brandAnswers].flatMap(r => r.citations);
  const sourceList = buildSourceList(allCitations, host, brand.brandName, contentByUrl);
  const gaps = findGaps(sourceList, host);

  /* ── 8 · Mentions + scoring ────────────────────────────────── */
  const allBrands = [brand.brandName, ...competitors];

  const toQuestion = (r: Answer): QuestionData => {
    const { mentioned, position } = detectMentionWithContext(
      r.text,
      brand.brandName,
      allBrands,
    );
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
      searchQuery: r.searchQuery,
    };
  };

  const categoryQs = categoryAnswers.map(toQuestion);
  const brandQs = brandAnswers.map(toQuestion);
  const questions = [...categoryQs, ...brandQs];

  const splitScore = calculateSplitScore(categoryQs);
  const score = splitScore.overall;

  const competitorScores: Record<string, number> = {};
  for (const comp of competitors) {
    competitorScores[comp] = calculateVisibilityScore(
      categoryQs.map(r => detectMentionWithContext(r.text, comp, allBrands)),
    );
  }

  const allScores = [
    { name: brand.brandName, score },
    ...competitors.map(c => ({ name: c, score: competitorScores[c] ?? 0 })),
  ].sort((a, b) => b.score - a.score);
  const rank = allScores.findIndex(s => s.name === brand.brandName) + 1;

  /* ── 9 · Phrasing variants ────────────────────────────────── */
  const VARIANT_SLOTS = ["usecase_a", "audience"];
  const VARIANTS_PER_QUESTION = 3;
  const variantAnswers = categoryAnswers.filter(
    a => a.scanQ.slot && VARIANT_SLOTS.includes(a.scanQ.slot),
  );

  const variantResults = await Promise.all(
    variantAnswers.map(a => {
      const modifier = a.scanQ.slot === "audience"
        ? brand.audience
        : brand.useCases[0];
      return runVariants(
        a.question,
        a.scanQ.slot,
        brand.nounPhrase,
        modifier,
        a.results,
        brand.brandName,
        VARIANTS_PER_QUESTION,
      );
    }),
  );

  /* ── 9b · Repeat variants ─────────────────────────────────── */
  const REPEAT_COUNT = repeatRunCount(opts.planId ?? "free");
  const REPEAT_SLOTS = ["discovery", "usecase_a"];
  const repeatAnswers = categoryAnswers.filter(
    a => a.scanQ.slot && REPEAT_SLOTS.includes(a.scanQ.slot),
  );

  const repeatResults = await Promise.all(
    repeatAnswers.map(a =>
      runRepeatVariants(
        a.question,
        a.scanQ.slot,
        a.results,
        brand.brandName,
        REPEAT_COUNT,
      ),
    ),
  );

  const repeatStats: Record<string, RepeatStats> = {};
  for (const r of repeatResults) {
    repeatStats[r.slot] = computeRepeatStats(r);
  }

  /* ── 10 · Diagnostic checks ────────────────────────────────── */
  const diagnostics = await runDiagnostics(host, brand.brandName, sourceList, competitors);

  /* ── 11 · Delta vs previous scan ───────────────────────────── */
  const previousScan = await getPreviousScan(host);
  const delta = previousScan
    ? computeDelta(
        { score, rank, sourceList, questions },
        {
          id: previousScan.id,
          score: previousScan.score,
          rank: previousScan.rank,
          sourceList: previousScan.sourceList,
          questions: previousScan.questions,
          createdAt: previousScan.createdAt || "",
        },
      )
    : undefined;

  const scanData: ScanData = {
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
    fanOutQueries: [...new Set(questions.map(q => q.question))],
    questions,
    variants: [...variantResults, ...repeatResults],
    diagnostics,
    coldKnowledge,
    promptSet: promptSetIsNew ? promptSet : undefined,
    promptSetFrozen: !promptSetIsNew,
    repeatStats,
    overallConfidence: computeOverallConfidence(repeatStats),
    delta,
  };

  /* ── 12 · Persist ──────────────────────────────────────────── */
  const id = uuid();

  /* Every authenticated scan gets a subject. Anonymous scans have neither
     an identity nor a subject — that is the funnel top, not an omission. */
  let clientId = opts.clientId ?? null;
  if (opts.userId && !clientId) {
    const client = await ensureClient(opts.userId, host, brand.brandName);
    clientId = client?.id ?? null;
  }

  await saveScan(id, scanData, { userId: opts.userId ?? null, clientId });

  if (opts.userId) {
    const recTemplates = generateRecommendations(host, id, gaps, brand.category, {
      brandName: brand.brandName,
      nounPhrase: brand.nounPhrase,
      competitors,
      diagnostics,
    });
    if (recTemplates.length > 0) {
      await createRecommendations(
        recTemplates.map(r => ({ ...r, userId: opts.userId! })),
      ).catch(err => console.warn("[scan-engine] recommendation save failed:", err));
    }
  }

  return { id, scanData };
}
