import { v4 as uuid } from "uuid";
import { deriveBrandInfo, cleanDomain } from "@/lib/derive";
import { rankedBrands } from "@/lib/brands";
import {
  categoryQuestions,
  brandQuestions,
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
import { runDiagnostics } from "@/lib/diagnostics";
import type { Citation } from "@/lib/gemini";
import { ensureClient } from "@/lib/clients";
import { assertPublicHost } from "@/lib/net-guard";
import type { ScanSetup } from "@/lib/scan-setup";
import type { EngineAnswer } from "@/lib/brightdata";
import { analyzeSentiment } from "@/lib/sentiment";
import type { AnswerBlock, AnswerLink } from "@/lib/answer-blocks";

/* Every answer in a scan comes from the real ChatGPT app, collected by
   Bright Data (lib/brightdata.ts). The old simulated engine (Tavily search
   + our own LLM writing the answer) was removed on 11 Oct at the founder's
   request: one report, one real source. A question ChatGPT could not
   answer in time is left out of that scan rather than guessed. */

interface Answer {
  question: string;
  text: string;
  citations: Citation[];
  latencyMs: number;
  scanQ: ScanQuestion;
  searchQuery: string;
  fanOuts: string[];
  blocks?: AnswerBlock[];
  links?: AnswerLink[];
}

/** Thrown when ChatGPT answered none of the questions: nothing is saved,
    so a failed run never reads as "AI didn't name you". */
export class EngineUnavailableError extends Error {}

/** What a scan needs before any question is asked: the brand, the
    confirmed rivals and the question set. Stored on the background job
    (lib/scan-jobs.ts) and handed back to finishScan when answers are in. */
export interface ScanContext {
  host: string;
  brand: ScanBrand;
  confirmedCompetitors: string[];
  promptSet: ScanQuestion[];
  promptSetIsNew: boolean;
}

type ScanBrand = Awaited<ReturnType<typeof deriveBrandInfo>>;

/** One ChatGPT answer as the job collected it, lined up with promptSet. */
export interface CollectedAnswer {
  answer: EngineAnswer;
  /** from job start to the answer landing */
  latencyMs: number;
}

/** Steps 1–2: read the brand and fix the question set. Asks ChatGPT
    nothing, so it returns in seconds. */
export async function prepareScan(opts: {
  domain: string;
  /** Confirmed on the scan flow's confirm step. The brand replaces the site
      read (already done by the preview), and a non-empty competitor list
      replaces the harvested one — the user knows their rivals. */
  setup?: ScanSetup | null;
}): Promise<ScanContext> {
  const host = cleanDomain(opts.domain);

  /* ── 1 · Read the brand's own site ─────────────────────────── */
  /* deriveBrandInfo runs the private-host guard; a confirmed setup skips
     it, so run the guard here before diagnostics fetch anything */
  if (opts.setup) await assertPublicHost(host);
  const brand: ScanBrand = opts.setup
    ? { ...opts.setup.brand, fromSite: true }
    : await deriveBrandInfo(host);
  const confirmedCompetitors = opts.setup?.competitors ?? [];

  /* ── 2 · Frozen prompt set or generate new ─────────────────── */
  const frozenSet = await getPromptSetForDomain(host);
  let promptSet: ScanQuestion[];
  let promptSetIsNew = false;

  if (frozenSet && frozenSet.length > 0) {
    promptSet = frozenSet;
  } else if (opts.setup) {
    /* The questions the person kept on the Questions step (template
       questions keep their slot; ones they wrote are custom_N), plus the
       one question about the brand itself. Every question is pinned to the
       chosen market. Falls back to the templates if none were sent. */
    const { market } = opts.setup;
    const templates = categoryQuestions(brand, confirmedCompetitors);
    const intentOf = (slot: string) =>
      templates.find((t) => t.slot === slot)?.intent ?? "natural";
    const chosen: ScanQuestion[] = opts.setup.prompts.length
      ? opts.setup.prompts.map((p) => ({
          question: p.text,
          type: "category" as const,
          slot: p.slot as ScanQuestion["slot"],
          intent: intentOf(p.slot),
        }))
      : templates;
    const branded = brandQuestions(brand.brandName, brand.nounPhrase, confirmedCompetitors).map((q) =>
      opts.setup!.brandQuestion ? { ...q, question: opts.setup!.brandQuestion } : q,
    );
    promptSet = [...chosen, ...branded].map((q) => ({
      ...q,
      country: market.country,
      language: market.language,
    }));
    promptSetIsNew = true;
  } else {
    /* No confirmed setup and no saved questions (an old caller): the
       template questions without named rivals. Competitors are then read
       from the answers in finishScan. Every app scan has a setup, and every
       rescan has a frozen set, so this path is rare. */
    promptSet = [
      ...categoryQuestions(brand, []),
      ...brandQuestions(brand.brandName, brand.nounPhrase, []),
    ];
    promptSetIsNew = true;
  }

  return { host, brand, confirmedCompetitors, promptSet, promptSetIsNew };
}

/** Steps 3–9: score the collected answers and save the scan. `answers`
    lines up with ctx.promptSet; a question with no answer is left out of
    the scan rather than counted as "not named". */
export async function finishScan(
  ctx: ScanContext,
  answers: (CollectedAnswer | null)[],
  opts: { userId?: string | null; clientId?: string | null },
): Promise<{ id: string; scanData: ScanData }> {
  const { host, brand, confirmedCompetitors, promptSet, promptSetIsNew } = ctx;

  /* ── 3 · The answers ChatGPT gave ──────────────────────────── */
  const collected: Answer[] = [];
  promptSet.forEach((q, i) => {
    const c = answers[i];
    if (!c) return;
    collected.push({
      question: q.question,
      text: c.answer.text,
      citations: c.answer.citations,
      latencyMs: c.latencyMs,
      scanQ: q,
      searchQuery: c.answer.searchQueries[0] ?? q.question,
      fanOuts: c.answer.searchQueries,
      blocks: c.answer.blocks,
      links: c.answer.links,
    });
  });
  const categoryAnswers = collected.filter((a) => a.scanQ.type === "category");
  const brandAnswers = collected.filter((a) => a.scanQ.type === "brand");

  if (collected.length === 0) {
    throw new EngineUnavailableError("ChatGPT didn't answer any question. Nothing was saved — please try again in a few minutes.");
  }
  const missing = promptSet.length - collected.length;
  if (missing > 0) console.warn(`[scan-engine] ${host}: ${missing} of ${promptSet.length} questions got no ChatGPT answer; left out of this scan`);

  /* ── 4 · Competitors ───────────────────────────────────────── */
  const discoveryAnswer = categoryAnswers.find(a => a.scanQ.slot === "discovery");
  const rawCompetitors = rankedBrands(
    discoveryAnswer?.text || "",
    [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")],
    10,
  );

  const competitors = confirmedCompetitors.length > 0
    ? confirmedCompetitors.slice(0, 5)
    : rawCompetitors.filter(comp => {
        let count = 0;
        for (const a of categoryAnswers) {
          if (matchesBrand(a.text, comp)) count++;
        }
        return count >= 2;
      }).slice(0, 5);

  /* ── 5 · Sources ───────────────────────────────────────────── */
  const allCitations = [...categoryAnswers, ...brandAnswers].flatMap(r => r.citations);
  const sourceList = buildSourceList(allCitations, host, brand.brandName);
  const gaps = findGaps(sourceList, host);

  /* ── 6 · Mentions + scoring ────────────────────────────────── */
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
      engine: "chatgpt",
      ...(r.fanOuts.length ? { fanOuts: r.fanOuts } : {}),
      ...(r.blocks?.length ? { blocks: r.blocks } : {}),
      ...(r.links?.length ? { links: r.links } : {}),
    };
  };

  const categoryQs = categoryAnswers.map(toQuestion);
  const brandQs = brandAnswers.map(toQuestion);
  const questions = [...categoryQs, ...brandQs];

  /* ── 6b · Sentiment: how the answers that name the brand talk about it.
     Never blocks a scan: a failed pass just leaves it unanalysed. */
  try {
    const named = questions
      .map((q, i) => ({ key: String(i), text: q.text, q }))
      .filter((x) => x.q.mentioned && x.text);
    const found = await analyzeSentiment(brand.brandName, competitors, named);
    for (const x of named) {
      const s = found.get(x.key);
      if (s) x.q.sentiment = s;
    }
  } catch (err) {
    console.warn("[scan-engine] sentiment skipped:", err instanceof Error ? err.message : err);
  }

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

  /* ── 7 · Diagnostic checks ────────────────────────────────── */
  const diagnostics = await runDiagnostics(host, brand.brandName, sourceList, competitors);

  /* ── 8 · Delta vs previous scan ───────────────────────────── */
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
    /* the searches ChatGPT ran when Bright Data reports them; otherwise
       the questions themselves */
    fanOutQueries: [...new Set(questions.flatMap(q => q.fanOuts?.length ? q.fanOuts : [q.question]))],
    questions,
    variants: [],
    diagnostics,
    promptSet: promptSetIsNew ? promptSet : undefined,
    promptSetFrozen: !promptSetIsNew,
    repeatStats: {},
    overallConfidence: 0,
    delta,
  };

  /* ── 9 · Persist ──────────────────────────────────────────── */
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
