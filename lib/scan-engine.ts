import { v4 as uuid } from "uuid";
import { deriveBrandInfo, cleanDomain } from "@/lib/derive";
import { isOwnVariant, marketWords, rankedBrands } from "@/lib/brands";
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
import { runDiagnostics } from "@/lib/diagnostics";
import type { Citation } from "@/lib/gemini";
import { ensureClient, findClient, saveClientBrand, saveClientCompetitors, type ExtraPrompt } from "@/lib/clients";
import { assertPublicHost } from "@/lib/net-guard";
import { MAX_PROMPTS, MAX_QUESTIONS_PER_BRAND, MAX_TRACKED, type ScanSetup, type SetupBrand, type TrackedRival } from "@/lib/scan-setup";
import type { EngineAnswer, Engine } from "@/lib/brightdata";
import type { ScanView } from "@/lib/store";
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
  /** did ChatGPT search the web for this answer (null = the record didn't say) */
  searched: boolean | null;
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
  /** Set when the person confirmed a setup in the scan flow: the brand and
      rivals are stored on the brand (clients) once the scan is saved, so
      weekly rescans use the same ones. */
  confirmed?: { brand: SetupBrand; rivals: TrackedRival[] };
  /** The other AIs and countries this scan also asks (21 Dec). The main
      answers stay ChatGPT in the brand's main country. */
  views?: { engine: Engine; country: string }[];
}

/** The answers of one extra AI or country, lined up with promptSet. */
export interface ViewAnswers {
  engine: Engine;
  country: string;
  answers: (CollectedAnswer | null)[];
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
  /** Whose scan: the frozen question set is read from this owner only. */
  userId: string | null;
  /** Confirmed on the scan flow's confirm step. The brand replaces the site
      read (already done by the preview), and a non-empty competitor list
      replaces the harvested one — the user knows their rivals. */
  setup?: ScanSetup | null;
}): Promise<ScanContext> {
  const host = cleanDomain(opts.domain);

  /* ── 1 · Read the brand's own site ─────────────────────────── */
  /* deriveBrandInfo runs the private-host guard; a confirmed setup skips
     it, so run the guard here before diagnostics fetch anything */
  /* A rescan has no setup: it uses what the brand stored — the confirmed
     brand and the tracked competitors (Competitors → Manage) — so the
     rival set stays the same week to week. */
  const saved = !opts.setup && opts.userId ? await findClient(opts.userId, host) : null;
  const savedBrand = saved?.brand?.brandName ? saved.brand : null;
  if (opts.setup || savedBrand) await assertPublicHost(host);
  const brand: ScanBrand = opts.setup
    ? { ...opts.setup.brand, fromSite: true }
    : savedBrand
      ? { ...savedBrand, fromSite: true }
      : await deriveBrandInfo(host);
  const confirmedCompetitors = opts.setup?.competitors ?? saved?.competitors.map((r) => r.name) ?? [];
  const confirmed = opts.setup
    ? {
        brand: opts.setup.brand,
        rivals: opts.setup.competitors.map((name) => {
          const domain = opts.setup!.rivalDomains?.[name];
          return domain ? { name, domain } : { name };
        }),
      }
    : undefined;

  /* ── 2 · Frozen prompt set or generate new ─────────────────── */
  const frozenSet = await getPromptSetForDomain(host, opts.userId);
  let promptSet: ScanQuestion[];
  let promptSetIsNew = false;

  if (frozenSet && frozenSet.length > 0) {
    promptSet = frozenSet;
    /* Questions added between scans (Prompt research, 18 Dec): appended as
       custom_N slots, pinned to the set's market, and saved as the new
       frozen set so later scans keep asking them. */
    const owner = saved ?? (opts.userId ? await findClient(opts.userId, host).catch(() => null) : null);
    const have = new Set(frozenSet.map((q) => q.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()));
    const extra = (owner?.extraPrompts ?? []).filter((p) => !have.has(p.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()));
    if (extra.length) {
      /* A question that was stopped and tracked again keeps its old slot.
         A new one gets a slot never used before (from the time it was
         added): reusing a stopped question's slot would mix two histories. */
      const used = new Set<string>(frozenSet.map((q) => q.slot));
      const slot = (p: ExtraPrompt) => {
        if (p.slot && !used.has(p.slot)) return used.add(p.slot), p.slot;
        let n = Math.floor((Date.parse(p.addedAt) || Date.now()) / 1000);
        while (used.has(`custom_${n}`)) n += 1;
        return used.add(`custom_${n}`), `custom_${n}`;
      };
      const market = frozenSet.find((q) => q.country);
      /* the plan's question budget is checked when a question is added (lib/tracking.ts) */
      const room = Math.max(0, MAX_QUESTIONS_PER_BRAND + 1 - frozenSet.length);
      const added: ScanQuestion[] = extra.slice(0, room).map((p) => ({
        question: p.question,
        /* a question that names you (a wrong fact) never counts as a buying question */
        type: p.topic === "Your brand" ? "brand" : "category",
        slot: slot(p) as ScanQuestion["slot"],
        intent: p.topic === "Problem" ? "natural" : "commercial",
        kind: p.topic,
        ...(market?.country ? { country: market.country, language: market.language } : {}),
      }));
      if (added.length) {
        promptSet = [...frozenSet, ...added];
        promptSetIsNew = true;
      }
    }
  } else if (opts.setup) {
    /* The questions the person kept on the Questions step (template
       questions keep their slot; ones they wrote are custom_N), plus the
       one question about the brand itself. Every question is pinned to the
       chosen market. Falls back to the templates if none were sent. */
    const { market } = opts.setup;
    const templates = categoryQuestions(brand, confirmedCompetitors);
    const intentOf = (slot: string) =>
      templates.find((t) => t.slot === slot)?.intent ?? "natural";
    /* A generated question carries its buyer topic; the topic also sets
       the intent (problems are asked in plain words, the rest are buying
       questions). A question the person wrote is "Your questions". */
    const intentOfTopic = (topic: string | undefined, slot: string): ScanQuestion["intent"] =>
      topic === "Problem" ? "natural" : topic ? "commercial" : intentOf(slot);
    const chosen: ScanQuestion[] = opts.setup.prompts.length
      ? opts.setup.prompts.map((p) => ({
          question: p.text,
          type: "category" as const,
          slot: p.slot as ScanQuestion["slot"],
          intent: intentOfTopic(p.topic, p.slot),
          ...(p.topic ? { kind: p.topic } : {}),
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

  return { host, brand, confirmedCompetitors, promptSet, promptSetIsNew, ...(confirmed ? { confirmed } : {}) };
}

/** Steps 3–9: score the collected answers and save the scan. `answers`
    lines up with ctx.promptSet; a question with no answer is left out of
    the scan rather than counted as "not named". */
export async function finishScan(
  ctx: ScanContext,
  answers: (CollectedAnswer | null)[],
  opts: { userId?: string | null; clientId?: string | null },
  extra: ViewAnswers[] = [],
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
      searched: c.answer.webSearch,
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
  const own = [brand.brandName, brand.category, host, host.replace(/\.\w+$/, "")];
  const rawCompetitors = rankedBrands(
    discoveryAnswer?.text || "",
    own,
    10,
    /* the category questions' own words ("Temecula", "SEO") name no one */
    marketWords(categoryAnswers.map((a) => a.question), [brand.brandName, ...confirmedCompetitors]),
  );

  /* a variant of your own name ("Service Zoom Marketing Agency") is you */
  const competitors = confirmedCompetitors.length > 0
    ? confirmedCompetitors.filter((c) => !isOwnVariant(c.toLowerCase().replace(/[^a-z0-9]/g, ""), own)).slice(0, MAX_TRACKED)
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

  const toQuestion = (r: Answer, engine: Engine = "chatgpt"): QuestionData => {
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
      ...(r.scanQ.kind ? { kind: r.scanQ.kind } : {}),
      text: r.text,
      citations: r.citations,
      mentioned,
      position,
      latencyMs: r.latencyMs,
      searchQuery: r.searchQuery,
      engine,
      ...(r.fanOuts.length ? { fanOuts: r.fanOuts } : {}),
      ...(typeof r.searched === "boolean" ? { searched: r.searched } : {}),
      ...(r.blocks?.length ? { blocks: r.blocks } : {}),
      ...(r.links?.length ? { links: r.links } : {}),
    };
  };

  const categoryQs = categoryAnswers.map((a) => toQuestion(a));
  const brandQs = brandAnswers.map((a) => toQuestion(a));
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

  /* ── 6c · The other AIs and countries: the same questions, read the
     same way, so every view is scored with the same formula. A view with
     no answer at all (an AI that was down) is left out, never zero. */
  const views: ScanView[] = [];
  for (const v of extra) {
    const got: Answer[] = [];
    promptSet.forEach((q, i) => {
      const c = v.answers[i];
      if (!c) return;
      got.push({
        question: q.question,
        text: c.answer.text,
        citations: c.answer.citations,
        latencyMs: c.latencyMs,
        scanQ: q,
        searchQuery: c.answer.searchQueries[0] ?? q.question,
        fanOuts: c.answer.searchQueries,
        searched: c.answer.webSearch,
        blocks: c.answer.blocks,
        links: c.answer.links,
      });
    });
    if (got.length === 0) continue;
    const qs = got.map((a) => toQuestion(a, v.engine));
    views.push({
      engine: v.engine,
      country: v.country,
      score: calculateSplitScore(qs.filter((q) => q.type === "category")).overall,
      questions: qs,
    });
  }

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
  const previousScan = await getPreviousScan(host, opts.userId ?? null);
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
    ...(views.length ? { views } : {}),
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

  /* The brand keeps one competitor list (clients.competitors): what the
     person confirmed in the scan flow, or — for a brand with no list yet —
     the rivals this scan found in ChatGPT's answers. Best effort. */
  if (opts.userId && clientId) {
    try {
      if (ctx.confirmed) {
        await saveClientBrand(clientId, opts.userId, ctx.confirmed.brand);
        const rivals = ctx.confirmed.rivals.length ? ctx.confirmed.rivals : competitors.map((name) => ({ name }));
        await saveClientCompetitors(clientId, opts.userId, rivals, { keepAliases: true });
      } else if (competitors.length > 0) {
        const client = await findClient(opts.userId, host);
        if (client && client.competitors.length === 0) {
          await saveClientCompetitors(clientId, opts.userId, competitors.map((name) => ({ name })));
        }
      }
    } catch (err) {
      console.warn("[scan-engine] could not store the brand setup:", err instanceof Error ? err.message : err);
    }
  }

  return { id, scanData };
}
