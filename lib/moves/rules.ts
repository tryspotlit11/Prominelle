/* ── Rules: tracking data → move candidates ───────────────────────────
   Pure, no I/O, no AI: every move has a plain trigger on data we already
   collect, so the same scan always gives the same moves and the "Why"
   can be explained in one line. The model only writes drafts (drafts.ts).

   The score is open (shown as "Why this move" in the app):
     score = questions at stake × can move soon × lever × reach × effort
       at stake     lost questions this move is for (weighted by how far
                    behind you are)
       can move     1.0 when ChatGPT searched the web for those answers,
                    0.3 when it answered from memory (changes only with a
                    new model, months away)
       lever        how strong the evidence is for this kind of move (see
                    00-plan §2), later replaced by the Fix Library's real
                    earned rate (library.ts)
       reach        how often ChatGPT read that page
       effort       shorter moves first
   ───────────────────────────────────────────────────────────────────── */

import type { PromptStat, ReportModel, CitationStat } from "@/lib/report-metrics";
import type { AnswerSentiment } from "@/lib/sentiment";
import { productNames } from "@/lib/audit/summary";
import { searchedShare } from "./mode";
import { isSiteRoot, titleKey } from "@/lib/source-links";
import { aiNames, type AnswerAi, type FactIssue, type MoveCandidate, type MoveEvidence, type MoveType } from "./types";

/** Evidence-based starting weights (00-plan §2). */
export const BASE_LEVER: Record<MoveType, number> = {
  unblock: 1,
  cited_page: 0.8,
  answer_page: 0.7,
  reviews: 0.6,
  fix_fact: 0.55,
  hub: 0.35,
};

export const EFFORT_MIN: Record<MoveType, number> = {
  unblock: 10,
  cited_page: 15,
  answer_page: 45,
  fix_fact: 20,
  reviews: 20,
  hub: 15,
};

export interface RuleInput {
  /** Every AI's answers together (lib/moves/ais.ts). */
  model: ReportModel;
  /** The AIs behind it (absent = ChatGPT only). */
  ais?: AnswerAi[];
  /** AI answer crawler names ("OAI-SearchBot") the latest Site check found blocked. */
  blockedBots: string[];
  /** Question keys that already have a Content page. */
  coveredKeys: Set<string>;
  /** Suggested page format per question key (lib/content/options.ts). */
  formats?: Map<string, { format: string; reason: string }>;
  hubClaimed: boolean;
  /** Lever weights from the Fix Library, when it has enough verdicts. */
  levers?: Partial<Record<MoveType, number>>;
  /* ── SaaS moves (12 Dec) ── */
  /** Wrong claims from the latest Facts check. */
  factIssues?: FactIssue[];
  /** Latest Facts check: pricing page readable without JavaScript (null = not checked). */
  pricingReadable?: boolean | null;
  /** Latest Facts check found no pricing page at all. */
  pricingMissing?: boolean;
  /** Lowercase rival names that already have a comparison / alternatives page in Content. */
  coveredRivals?: Set<string>;
  /** Pages of your site (latest Site check), to improve before writing new ones. */
  ownPages?: { url: string; title: string }[];
}

/* ── Match a question to a page you already have (18 Dec, step 4) ────
   Peec: "improve an existing page before writing a new one". A page
   matches when its path or title shares at least 2 of the question's
   content words and 40% of them. No AI: same input, same answer. */
const STOP = new Set(
  "the and are best for how what which with your you can does top tool tools software app apps free good list most new use using who why when where that this from into than vs versus 2024 2025 2026 2027 platform platforms solution solutions service services company companies get help make need way".split(" "),
);
const stem = (w: string) => w.replace(/ies$/, "y").replace(/(?<=[a-z]{3})s$/, "");
function words(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w)).map(stem);
}

export function matchPage(question: string, pages: { url: string; title: string }[]): { url: string; title: string; overlap: number } | null {
  const q = new Set(words(question));
  if (q.size < 2) return null;
  let best: { url: string; title: string; overlap: number } | null = null;
  for (const p of pages) {
    let path = "";
    try {
      path = decodeURIComponent(new URL(p.url).pathname);
    } catch {
      continue;
    }
    if (path === "/" || /\/(tag|category|author|page)\//.test(path)) continue;
    /* the section ("/blog/", "/shortlists/", "/tools/") says nothing about the topic */
    const parts = path.split("/").filter(Boolean);
    const topic = parts.length > 1 ? parts.slice(1).join(" ") : parts.join(" ");
    const have = new Set(words(`${topic} ${p.title}`));
    const hit = [...q].filter((w) => have.has(w)).length;
    if (hit >= 2 && hit / q.size >= 0.4 && (!best || hit > best.overlap)) best = { url: p.url, title: p.title || path, overlap: hit };
  }
  return best;
}

/* Questions where a move can help: rivals named, you named in under half. */
export function lostPrompts(model: ReportModel): PromptStat[] {
  const you = model.you.name;
  return model.prompts.filter(
    (p) => p.kind !== "Your brand" && p.runs > 0 && p.named / p.runs < 0.5 && p.competitors.some((c) => c.name !== you),
  );
}

const KIND_WEIGHT: Record<string, number> = { Comparison: 1, Alternatives: 1, Discovery: 1, "Use case": 0.9, Audience: 0.85, Problem: 0.85 };

function stakeOf(prompts: PromptStat[]): number {
  return prompts.reduce((s, p) => s + (1 - p.named / Math.max(1, p.runs)) * (KIND_WEIGHT[p.kind] ?? 0.8), 0);
}

function moveOf(prompts: PromptStat[]): number {
  if (prompts.length === 0) return 0.6;
  const share = prompts.reduce((s, p) => s + searchedShare(p.history.slice(0, 3)), 0) / prompts.length;
  return 0.3 + 0.7 * share;
}

function score(type: MoveType, prompts: PromptStat[], reach: number, levers: RuleInput["levers"]): number {
  const lever = levers?.[type] ?? BASE_LEVER[type];
  const effort = 1 / (1 + EFFORT_MIN[type] / 60);
  return Math.round(Math.min(10, stakeOf(prompts)) * moveOf(prompts) * lever * reach * effort * 100) / 10;
}

/** Questions one page can answer well, at most. The card, the draft and the receipt all use the same ones. */
const MAX_TARGETS = 6;

function targetsOf(prompts: PromptStat[], max = MAX_TARGETS): MoveEvidence["targets"] {
  return prompts.slice(0, max).map((p) => ({
    key: p.key,
    question: p.question,
    named: p.named,
    runs: p.runs,
    searched: searchedShare(p.history.slice(0, 3)) > 0,
  }));
}

function rivalsOf(model: ReportModel, prompts: PromptStat[]): MoveEvidence["rivals"] {
  const you = model.you.name;
  const count = new Map<string, number>();
  for (const p of prompts) for (const c of p.competitors) if (c.name !== you) count.set(c.name, (count.get(c.name) ?? 0) + c.count);
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name]) => ({ name, domain: model.brands.find((b) => b.name === name)?.domain ?? null }));
}

function names(list: { name: string }[]): string {
  const n = list.map((r) => r.name);
  if (n.length === 0) return "other brands";
  if (n.length === 1) return n[0];
  if (n.length === 2) return `${n[0]} and ${n[1]}`;
  return `${n[0]}, ${n[1]} and others`;
}

const q = (s: string) => `“${s}”`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/* Pages you can pitch: lists, articles, guides. Not your site, a rival's
   site, review sites (their own move), forums (you reply there yourself:
   section 2b) or encyclopedias. */
const PITCHABLE = new Set(["listicle", "web"]);
const NEVER = /(^|\.)(reddit|quora|wikipedia|youtube|x|twitter|facebook|instagram|tiktok)\.(com|org)$/;

const REVIEW_HOME: Record<string, { name: string; url: string }> = {
  "g2.com": { name: "G2", url: "https://sell.g2.com/" },
  "capterra.com": { name: "Capterra", url: "https://vendors.capterra.com/" },
  "trustpilot.com": { name: "Trustpilot", url: "https://business.trustpilot.com/" },
  "trustradius.com": { name: "TrustRadius", url: "https://www.trustradius.com/vendors" },
  "getapp.com": { name: "GetApp", url: "https://vendors.capterra.com/" },
  "softwareadvice.com": { name: "Software Advice", url: "https://vendors.capterra.com/" },
  "producthunt.com": { name: "Product Hunt", url: "https://www.producthunt.com/posts/new" },
  "sourceforge.net": { name: "SourceForge", url: "https://sourceforge.net/software/vendors/" },
};

export function reviewHome(domain: string): { name: string; url: string } {
  const d = domain.replace(/^www\./, "");
  const hit = Object.keys(REVIEW_HOME).find((k) => d === k || d.endsWith(`.${k}`));
  return hit ? REVIEW_HOME[hit] : { name: d, url: `https://${d}/` };
}

/* A list whose author sells a product in it rarely adds a rival (20 Dec:
   5 of our own 6 pitch pages were such lists). It stays, below the rest. */
const VENDOR_FACTOR = 0.35;

export function downrankVendors(list: MoveCandidate[]): MoveCandidate[] {
  return list
    .map((c) => {
      const vendor = c.type === "cited_page" ? c.evidence.page?.vendor : null;
      return vendor ? { ...c, score: Math.round(c.score * VENDOR_FACTOR * 10) / 10, why: `${c.why} ${vendor} lists its own product there, so a yes is less likely.` } : c;
    })
    .sort((a, b) => b.score - a.score);
}

/* Wrong facts that aren't about you: when ChatGPT mixes you up with
   another site, the "wrong" price or plan is usually that company's. A
   claim belongs to the mix-up when it quotes or cites the other site, or
   when it is about price or plans and your own pricing page is already
   readable (editing a page that is already right changes nothing). */
export function splitIssues(issues: FactIssue[], other: string | null, pricingReadable: boolean | null | undefined): { mine: FactIssue[]; theirs: FactIssue[] } {
  if (!other) return { mine: issues, theirs: [] };
  const host = other.toLowerCase().replace(/^www\./, "");
  const isTheirs = (i: FactIssue) => {
    const src = i.source?.domain.toLowerCase().replace(/^www\./, "") ?? "";
    if (i.topic === "identity" || src === host || src.endsWith(`.${host}`) || i.aiSays.toLowerCase().includes(host)) return true;
    return pricingReadable === true && (i.topic === "pricing" || i.topic === "plans" || i.topic === "free_plan");
  };
  return { mine: issues.filter((i) => !isTheirs(i)), theirs: issues.filter(isTheirs) };
}

export function buildCandidates(input: RuleInput): MoveCandidate[] {
  return candidates(input).map((c) => ({ ...c, evidence: { ...c.evidence, ais: c.evidence.ais ?? input.ais ?? ["chatgpt"] } }));
}

/* Reddit posts and LinkedIn posts or articles: the threads a person can
   join. A site-only source counts when its title is known. */
const TALK_SITE = /(^|\.)(reddit|linkedin)\.com$/;
function threadKey(url: string, title: string): string | null {
  if (isSiteRoot(url)) return titleKey(title).length >= 20 ? `title:${titleKey(title).slice(0, 90)}` : null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www|old|new|np|[a-z]{2})\./, "");
    const post = host === "reddit.com" ? u.pathname.match(/^\/r\/([^/]+)\/comments\/([a-z0-9]+)/i) : null;
    if (post) return `reddit:${post[2].toLowerCase()}`;
    if (host === "linkedin.com" && /^\/(posts|pulse|feed\/update)\/./.test(u.pathname)) return `linkedin:${u.pathname.replace(/\/$/, "").toLowerCase()}`;
  } catch {
    /* not a link we can read */
  }
  return null;
}
const MAX_TALKS = 12;

function candidates(input: RuleInput): MoveCandidate[] {
  const { model, levers } = input;
  const ais = input.ais ?? ["chatgpt" as const];
  /* "ChatGPT" when it's the only one asked, else "AI" */
  const ai = ais.length > 1 ? "AI" : aiNames(ais);
  const readBy = (hit: (url: string, domain: string) => boolean) => ais.filter((a) => model.runs.some((r) => r.engine === a && r.sources.some((s) => hit(s.url, s.domain))));
  const you = model.you.name;
  const lost = lostPrompts(model);
  const byKey = new Map(model.prompts.map((p) => [p.key, p]));
  const lostKeys = new Set(lost.map((p) => p.key));
  const out: MoveCandidate[] = [];

  /* 1 · Unblock: an AI answer crawler can't read the site. A gate: it
     blocks every other move, so it always ranks first. */
  if (input.blockedBots.length > 0) {
    const products = productNames(input.blockedBots).join(", ");
    const prompts = lost.filter((p) => searchedShare(p.history.slice(0, 3)) > 0);
    out.push({
      key: "unblock:bots",
      type: "unblock",
      title: `Let ${products} read your site`,
      why: `Your site blocks ${products}, so it can't use your pages in any answer. A two-line fix.`,
      score: 50 + score("unblock", prompts.length ? prompts : lost, 1, levers),
      effortMin: EFFORT_MIN.unblock,
      evidence: {
        targets: targetsOf(prompts.length ? prompts : lost),
        rivals: rivalsOf(model, lost),
        bots: input.blockedBots,
        facts: [
          `${products} can't read your site (latest Site check).`,
          "Every answer that searches the web skips your pages until this is fixed.",
        ],
      },
    });
  }

  /* 2 · Get on a cited page: a third-party page ChatGPT read for questions
     you lose. The strongest lever for new mentions (00-plan §2). */
  /* A rival's own site is never a page to pitch, tracked or not: monday.com
     won't list Notion. Known brand sites, plus any site whose name is a
     brand the answers named ("slack.com" ↔ Slack). */
  const brandSites = new Set(model.brands.map((b) => b.domain?.replace(/^www\./, "")).filter(Boolean) as string[]);
  const named = [
    ...model.brands.map((b) => b.name),
    ...model.prompts.flatMap((p) => p.competitors.map((c) => c.name)),
    ...model.runs.flatMap((r) => Object.keys(r.places)),
  ];
  const brandSlugs = new Set(named.map((n) => slug(n.replace(/\.(com|io|ai|co|app)$/i, ""))).filter((s) => s.length >= 3));
  const isBrandSite = (d: string) => {
    const host = d.replace(/^www\./, "");
    if ([...brandSites].some((s) => host === s || host.endsWith(`.${s}`))) return true;
    const label = host.split(".").slice(-2, -1)[0] ?? "";
    if (brandSlugs.has(slug(label)) || brandSlugs.has(slug(label.replace(/^(try|get|use)/, "")))) return true;
    /* A vendor writes about itself: its pages carry its own name ("Guide to
       Slack Workflow Builder" on slack.com), or ChatGPT linked it as a
       brand's "Official website". A publisher's list rarely does. */
    const bare = label.replace(/[^a-z0-9]/gi, "").replace(/^(try|get|use|go|join)(?=[a-z]{3,}$)/i, "");
    const re = bare.length >= 3 ? new RegExp(`\\b${bare}\\b`, "i") : null;
    return model.citations.some(
      (x) =>
        x.domain.replace(/^www\./, "").endsWith(host.split(".").slice(-2).join(".")) &&
        (/(^|\s)(official\s+)?web\s?site$/i.test(x.title.trim()) || (re ? re.test(x.title) : false)),
    );
  };
  const pages = model.citations
    .filter((c: CitationStat) => PITCHABLE.has(c.kind) && !isSiteRoot(c.url) && !c.mentionsYou && !NEVER.test(c.domain) && !isBrandSite(c.domain))
    .map((c) => ({ c, prompts: c.promptKeys.filter((k) => lostKeys.has(k)).map((k) => byKey.get(k)!).filter(Boolean) }))
    .filter((x) => x.prompts.length > 0);
  const seenSite = new Set<string>();
  for (const { c, prompts } of pages.sort((a, b) => b.c.cited - a.c.cited)) {
    /* one move per site: the most-read page stands for the site */
    if (seenSite.has(c.domain)) continue;
    seenSite.add(c.domain);
    const rivals = rivalsOf(model, prompts);
    const readers = readBy((_, d) => d === c.domain);
    out.push({
      key: `cited:${c.url}`,
      type: "cited_page",
      title: `Get listed on ${c.domain}`,
      why: `${aiNames(readers)} read this page ${c.cited} ${c.cited === 1 ? "time" : "times"} for ${prompts.length} ${prompts.length === 1 ? "question" : "questions"} where ${readers.length > 1 ? "they name" : "it names"} ${names(rivals)}, not you.`,
      /* a page several AIs read is worth more than one AI's */
      score: score("cited_page", prompts, Math.min(1, 0.4 + c.cited * 0.15) * (1 + 0.1 * (readers.length - 1)), levers),
      effortMin: EFFORT_MIN.cited_page,
      evidence: {
        targets: targetsOf(prompts, 12),
        rivals,
        page: { url: c.url, title: c.title, domain: c.domain, cited: c.cited, kind: c.kind, readers },
        facts: [
          `${aiNames(readers)} cited this page ${c.cited} ${c.cited === 1 ? "time" : "times"} in your tracked answers.`,
          `It doesn't mention ${you} yet.`,
          "Most new AI mentions come from other sites' pages, not your own (Ahrefs test, 2026).",
        ],
      },
    });
    if (seenSite.size >= 10) break;
  }

  /* 2b · Join a conversation: a Reddit or LinkedIn thread AI reads for
     questions you lose. You reply there yourself, as yourself; we never
     post, and the reply always says who you are. */
  const talks = new Map<string, { url: string; title: string; domain: string; runs: Set<string>; ais: Set<AnswerAi>; keys: Set<string> }>();
  for (const r of model.runs)
    for (const s of r.sources) {
      if (!TALK_SITE.test(s.domain) || !lostKeys.has(r.key)) continue;
      const k = threadKey(s.url, s.title);
      if (!k) continue;
      const e = talks.get(k) ?? { url: s.url, title: s.title, domain: s.domain.replace(/^www\./, ""), runs: new Set<string>(), ais: new Set<AnswerAi>(), keys: new Set<string>() };
      e.runs.add(`${r.scanId}:${r.key}`);
      e.keys.add(r.key);
      if (ais.includes(r.engine as AnswerAi)) e.ais.add(r.engine as AnswerAi);
      talks.set(k, e);
    }
  const talkList = [...talks.entries()].map(([k, e]) => {
    const prompts = [...e.keys].map((x) => byKey.get(x)!).filter(Boolean);
    const readers = ais.filter((a) => e.ais.has(a));
    return { k, e, prompts, readers, s: score("cited_page", prompts, Math.min(1, 0.35 + e.runs.size * 0.15) * (1 + 0.1 * Math.max(0, readers.length - 1)), levers) };
  });
  for (const { k, e, prompts, readers, s } of talkList.sort((a, b) => b.s - a.s).slice(0, MAX_TALKS)) {
    const site = e.domain.endsWith("reddit.com") ? "Reddit" : "LinkedIn";
    const rivals = rivalsOf(model, prompts);
    const n = e.runs.size;
    const title = e.title.replace(/\s*:\s*r\/\w+/i, "").replace(/\s*[-|]\s*(reddit|linkedin)\s*$/i, "").trim() || `${site} thread`;
    out.push({
      key: `talk:${k}`,
      type: "cited_page",
      title: `Reply on ${site}: ${q(title)}`,
      why: `${aiNames(readers)} read this ${site} thread ${n} ${n === 1 ? "time" : "times"} for ${prompts.length} ${prompts.length === 1 ? "question" : "questions"} you lose. A useful reply there can be read next time.`,
      score: s,
      effortMin: 10,
      evidence: {
        kind: "conversation",
        ais: readers.length ? readers : ais,
        targets: targetsOf(prompts, 12),
        rivals,
        page: { url: e.url, title, domain: e.domain, cited: n, kind: "community", ...(isSiteRoot(e.url) ? { siteOnly: true } : {}) },
        facts: [
          `${aiNames(readers)} cited this thread ${n} ${n === 1 ? "time" : "times"} in your tracked answers.`,
          "Say you work on the product. Hidden promotion gets removed and hurts trust.",
        ],
      },
    });
  }

  /* 3 · Answer page: a lost question where ChatGPT searches the web and
     your site has no page it cites. One question per page; the title and
     first paragraph match the question. */
  const ownCited = new Set(model.citations.filter((c) => c.kind === "owned").flatMap((c) => c.promptKeys));
  /* your pages: the ones ChatGPT cited for anything, plus the Site check's list */
  const ownPages = new Map<string, { url: string; title: string }>();
  for (const c of model.citations) if (c.kind === "owned") ownPages.set(c.url.split("#")[0], { url: c.url.split("#")[0], title: c.title });
  for (const p of input.ownPages ?? []) if (!ownPages.has(p.url)) ownPages.set(p.url, p);
  const improve = new Map<string, { page: { url: string; title: string }; prompts: PromptStat[]; format?: string }>();
  for (const p of lost) {
    if (input.coveredKeys.has(p.key) || ownCited.has(p.key)) continue;
    const searched = searchedShare(p.history.slice(0, 3)) > 0;
    if (!searched) continue;
    const rivals = rivalsOf(model, [p]);
    const fmt = input.formats?.get(p.key);
    const have = matchPage(p.question, [...ownPages.values()]);
    if (have) {
      const e = improve.get(have.url) ?? { page: have, prompts: [], format: fmt?.format };
      e.prompts.push(p);
      improve.set(have.url, e);
      continue;
    }
    out.push({
      key: `page:${p.key}`,
      type: "answer_page",
      title: `Write a page for ${q(p.question)}`,
      why: `${ai} names ${names(rivals)} here, not you, and it searches the web for this question, so a page that answers it can show up in weeks.`,
      score: score("answer_page", [p], 0.85, levers),
      effortMin: EFFORT_MIN.answer_page,
      evidence: {
        targets: targetsOf([p]),
        rivals,
        format: fmt?.format,
        facts: [
          `Named in ${p.named} of ${p.runs} answers to this question.`,
          `${ai} searched the web for it, and none of your pages were cited.`,
          ...(fmt?.reason ? [fmt.reason] : []),
        ],
      },
    });
  }

  /* 3b · One move per page you already have, for every question it should
     answer (20 Dec: one move per question gave a page 3 rival rewrites). */
  for (const { page, prompts, format } of improve.values()) {
    const rivals = rivalsOf(model, prompts);
    const n = Math.min(prompts.length, MAX_TARGETS);
    const path = new URL(page.url).pathname;
    out.push({
      key: `improve:${path}`,
      type: "answer_page",
      title: n === 1 ? `Improve ${path} for ${q(prompts[0].question)}` : `Improve ${path} for ${n} questions`,
      why: `You already have a page on ${n === 1 ? "this" : "these"}. ${ai} names ${names(rivals)} here and doesn't cite it. One set of edits makes it answer ${n === 1 ? "the question" : "all of them"}.`,
      score: Math.min(20, score("answer_page", prompts.slice(0, MAX_TARGETS), 0.9, levers) + 1),
      effortMin: 25,
      evidence: {
        kind: "improve_page",
        targets: targetsOf(prompts),
        rivals,
        format,
        page: { url: page.url, title: page.title, domain: model.you.domain ?? "", cited: 0, kind: "owned" },
        facts: [
          `Your page ${path} covers the same topic, but ${ai} doesn't cite it for ${n === 1 ? "this question" : "these questions"}.`,
          "Improving a page that already ranks is faster than a new one: it keeps its links and Google history.",
        ],
      },
    });
  }

  /* 4 · Fix what AI gets wrong: the same negative point in 2+ answers. */
  const themes = new Map<string, { runs: Set<string>; phrases: { text: string; theme: string; source?: string }[]; keys: Set<string> }>();
  for (const r of model.runs) {
    const s: AnswerSentiment | undefined = r.sentiment;
    if (!s || !r.youNamed) continue;
    for (const ph of s.phrases) {
      if (ph.polarity !== "negative") continue;
      const t = ph.theme.trim();
      if (!t) continue;
      const e = themes.get(t.toLowerCase()) ?? { runs: new Set(), phrases: [], keys: new Set() };
      e.runs.add(`${r.scanId}:${r.key}`);
      e.keys.add(r.key);
      if (e.phrases.length < 4 && !e.phrases.some((x) => x.text === ph.text)) e.phrases.push({ text: ph.text, theme: t, source: r.sources[0]?.domain });
      themes.set(t.toLowerCase(), e);
    }
  }
  for (const [k, e] of themes) {
    if (e.runs.size < 2) continue;
    const prompts = [...e.keys].map((key) => byKey.get(key)!).filter(Boolean);
    const theme = e.phrases[0]?.theme ?? k;
    out.push({
      key: `fact:${k}`,
      type: "fix_fact",
      title: `Fix what ${ai} says about ${theme.toLowerCase()}`,
      why: `${e.runs.size} answers repeat the same point against you: “${e.phrases[0]?.text ?? theme}”. Correct it at the source.`,
      score: score("fix_fact", prompts, Math.min(1, 0.5 + e.runs.size * 0.15), levers) + 1,
      effortMin: EFFORT_MIN.fix_fact,
      evidence: {
        targets: prompts.slice(0, 3).map((p) => ({ key: p.key, question: p.question, named: p.named, runs: p.runs, searched: searchedShare(p.history.slice(0, 3)) > 0 })),
        rivals: rivalsOf(model, prompts),
        phrases: e.phrases,
        facts: [`${e.runs.size} answers say this about you.`, "Wrong or old facts copied across sites keep coming back in AI answers until the source changes."],
      },
    });
  }

  /* 5 · Review profiles: a review site ChatGPT reads that doesn't list you.
     Having a profile at all matters more than the stars (Seer, 2026). */
  const reviewSites = new Map<string, { cited: number; keys: Set<string>; url: string; title: string }>();
  for (const c of model.citations) {
    if (c.kind !== "review" || c.mentionsYou) continue;
    const home = reviewHome(c.domain).name;
    const e = reviewSites.get(home) ?? { cited: 0, keys: new Set<string>(), url: c.url, title: c.title };
    e.cited += c.cited;
    for (const k of c.promptKeys) e.keys.add(k);
    reviewSites.set(home, e);
  }
  for (const [name, e] of reviewSites) {
    const prompts = [...e.keys].map((k) => byKey.get(k)!).filter((p) => p && lostKeys.has(p.key));
    if (prompts.length === 0) continue;
    const domain = new URL(e.url).hostname.replace(/^www\./, "");
    out.push({
      key: `reviews:${name.toLowerCase()}`,
      type: "reviews",
      title: `Get a ${name} profile`,
      why: `${aiNames(readBy((_, d) => reviewHome(d).name === name))} read ${name} ${e.cited} ${e.cited === 1 ? "time" : "times"} for questions you lose. Brands with a profile get cited far more often than brands without one.`,
      score: score("reviews", prompts, Math.min(1, 0.5 + e.cited * 0.1), levers),
      effortMin: EFFORT_MIN.reviews,
      evidence: {
        targets: targetsOf(prompts),
        rivals: rivalsOf(model, prompts),
        page: { url: e.url, title: e.title, domain, cited: e.cited, kind: "review" },
        facts: [
          `${ai} cited ${name} ${e.cited} ${e.cited === 1 ? "time" : "times"} in your tracked answers.`,
          "In one 2026 study, brands with no review profile had a ~1% citation rate; brands with a few reviews, ~50%.",
          "Ask real customers only. Fake reviews are illegal (US FTC rule).",
        ],
      },
    });
  }

  /* 6 · ChatGPT Business Hub: free, from OpenAI (beta since Nov 2026). Shows
     mentions and clicks; doesn't change rankings by itself. */
  if (!input.hubClaimed) {
    out.push({
      key: "hub:claim",
      type: "hub",
      title: `Claim ${you} in ChatGPT Business Hub`,
      why: "OpenAI's free Business Hub shows how often ChatGPT mentions you and sends you clicks. It doesn't change rankings by itself, but it's the only first-party number.",
      score: score("hub", lost.slice(0, 3), 1, levers),
      effortMin: EFFORT_MIN.hub,
      evidence: {
        targets: targetsOf(lost, 3),
        rivals: rivalsOf(model, lost),
        facts: [
          "Free, from OpenAI (beta since 10 Nov 2026).",
          "It keeps only 28 days of numbers, so log them here each week.",
          "A mention only counts when ChatGPT links your website.",
        ],
      },
    });
  }

  /* ── SaaS moves (12 Dec 2026, marketing/competitors/2026-12-12-saas-product-shape.md) ── */

  /* 7 · Wrong facts from the Facts check: ChatGPT states a price, plan,
     free tier or feature that contradicts your own facts. Pricing is the
     most common AI error and the one that loses deals, so it ranks high.
     Search answers pick up a corrected price in ~6–7 days (MaxAEO 2026). */
  const confusion = model.confusions[0] ?? null;
  const { mine, theirs } = splitIssues(input.factIssues ?? [], confusion?.domain ?? null, input.pricingReadable);
  for (const issue of mine) {
    const p = byKey.get(issue.questionKey);
    const prompts = p ? [p] : [];
    const topic = issue.topic === "free_plan" ? "free plan" : issue.topic;
    const src = issue.source?.domain && !issue.source.domain.endsWith(model.you.domain?.replace(/^www\./, "") || "~") ? issue.source.domain : null;
    out.push({
      key: `wrongfact:${issue.topic}:${slug(issue.aiSays).slice(0, 60)}`,
      type: "fix_fact",
      title: `ChatGPT gets your ${topic} wrong`,
      why: `ChatGPT tells buyers “${issue.aiSays.replace(/[.!]$/, "")}”. The truth: ${issue.truth}${src ? ` It likely comes from ${src}.` : ""}`,
      score: (issue.severity === "high" ? 14 : 8) + (issue.topic === "pricing" || issue.topic === "plans" || issue.topic === "free_plan" ? 3 : 0),
      effortMin: 15,
      evidence: {
        kind: "wrong_fact",
        ais: ["chatgpt"],
        claim: issue,
        targets: prompts.length ? targetsOf(prompts) : [{ key: issue.questionKey, question: issue.question, named: 0, runs: 0, searched: true }],
        rivals: rivalsOf(model, prompts),
        facts: [
          `ChatGPT: “${issue.aiSays}”`,
          `True (${issue.truthFrom}): ${issue.truth}`,
          src ? `The page ChatGPT cited next to it: ${src}.` : "ChatGPT cited no page for it, so it may come from memory or an old page.",
          "A wrong price or plan loses deals before a buyer ever reaches your site.",
        ],
      },
    });
  }

  /* 7b · Identity: answers use your name but point at another company's
     site (usespotlit.ai for Spotlit). Buyers who ask about you land there.
     The fix is on your side: say plainly who you are, with your domain. */
  for (const c of confusion ? [confusion] : []) {
    const prompts = model.prompts.filter((p) => c.questions.includes(p.question));
    out.push({
      key: `identity:${c.domain}`,
      type: "fix_fact",
      title: `${ai} confuses ${you} with ${c.domain}`,
      why: `${c.answers} ${c.answers === 1 ? "answer" : "answers"} used your name but linked ${c.domain}, a different site.${theirs.length ? ` The wrong ${[...new Set(theirs.map((i) => (i.topic === "free_plan" ? "free plan" : i.topic === "identity" || i.topic === "other" ? "details" : i.topic)))].slice(0, 2).join(" and ")} it gives likely ${theirs.length === 1 ? "comes" : "come"} from there too.` : ""} Fix this first.`,
      score: 22,
      effortMin: 20,
      evidence: {
        kind: "identity",
        ...(theirs.length ? { alsoWrong: theirs } : {}),
        targets: targetsOf(prompts),
        rivals: [],
        page: { url: `https://${c.domain}/`, title: c.domain, domain: c.domain, cited: c.answers, kind: "competitor" },
        facts: [
          `${ai} linked ${c.domain} in ${c.answers} ${c.answers === 1 ? "answer" : "answers"} that used the name ${you}, and never your own site.`,
          "We no longer count those answers as naming you.",
          ...theirs.slice(0, 3).map((i) => `ChatGPT: “${i.aiSays.replace(/[.!]$/, "")}”. True: ${i.truth}`),
          "AI tells companies apart by name + website. Put both together, the same way, on your site and your profiles.",
        ],
      },
    });
  }

  /* 8 · Pricing page AI can't read: no pricing page, or prices only appear
     after JavaScript runs. ChatGPT then guesses from old third-party pages. */
  if (input.pricingMissing || input.pricingReadable === false) {
    const prompts = lost.slice(0, 3);
    out.push({
      key: "factspage:pricing",
      type: "answer_page",
      title: input.pricingMissing ? "Publish a pricing page ChatGPT can read" : "Make your pricing readable by ChatGPT",
      why: input.pricingMissing
        ? "We found no pricing page. 57% of B2B SaaS sites hide pricing, and AI fills the gap with guesses from other sites."
        : "Your pricing page shows no prices in the HTML (they load with JavaScript), so ChatGPT can't read them and guesses from other sites.",
      score: 12,
      effortMin: 20,
      evidence: {
        kind: "facts_page",
        targets: targetsOf(prompts),
        rivals: rivalsOf(model, prompts),
        facts: [
          input.pricingMissing ? "No page at /pricing or /plans." : "Prices aren't in the page's HTML.",
          "Official facts pages (pricing, plans, integrations, docs) are what ChatGPT cites most for software (Discovered Labs, Oct 2026).",
          "A plain HTML table with a visible “Last updated” date is enough.",
        ],
      },
    });
  }

  /* 9 · Honest comparison + alternatives pages for the rivals ChatGPT names
     instead of you. Comparison prompts lean on vendor pages most (39%,
     Discovered Labs 2026). Honest = say where the rival wins; never a
     self-ranked "best X" list. Top 2 rivals, one page each. */
  const rivalCount = new Map<string, { n: number; prompts: PromptStat[] }>();
  for (const p of lost) for (const c of p.competitors) if (c.name !== you) {
    const e = rivalCount.get(c.name) ?? { n: 0, prompts: [] };
    e.n += c.count;
    e.prompts.push(p);
    rivalCount.set(c.name, e);
  }
  const topRivals = [...rivalCount.entries()].filter(([, e]) => e.prompts.length >= 2).sort((a, b) => b[1].n - a[1].n).slice(0, 2);
  for (const [rival, e] of topRivals) {
    if (input.coveredRivals?.has(rival.toLowerCase())) continue;
    const domain = model.brands.find((b) => b.name === rival)?.domain ?? null;
    out.push({
      key: `compare:${slug(rival)}`,
      type: "answer_page",
      title: `Write an honest “${you} vs ${rival}” page`,
      why: `${ai} names ${rival} in ${e.prompts.length} questions you lose. A fair comparison page, with where ${rival} wins, is what it reads for “vs” questions.`,
      score: score("answer_page", e.prompts, 0.9, levers),
      effortMin: 45,
      evidence: {
        kind: "compare",
        rival,
        format: "comparison",
        targets: targetsOf(e.prompts),
        rivals: [{ name: rival, domain }],
        facts: [
          `${rival} is named in ${e.prompts.length} of the questions you lose.`,
          "For comparison questions ChatGPT cites vendor pages most (39%, Discovered Labs 2026).",
          "Be honest: say who each tool suits and where the rival wins. Self-ranked lists get demoted by Google (2026).",
        ],
      },
    });
  }
  const lead = topRivals[0];
  if (lead && !input.coveredRivals?.has(lead[0].toLowerCase())) {
    const [rival, e] = lead;
    out.push({
      key: `alternatives:${slug(rival)}`,
      type: "answer_page",
      title: `Write “${rival} alternatives” with ${you} in it`,
      why: `Buyers ask AI for alternatives to ${rival}, the brand it names most where you're missing. An honest alternatives page puts you in that answer.`,
      score: score("answer_page", e.prompts, 0.8, levers),
      effortMin: 45,
      evidence: {
        kind: "alternatives",
        rival,
        format: "alternatives",
        targets: targetsOf(e.prompts),
        rivals: [{ name: rival, domain: model.brands.find((b) => b.name === rival)?.domain ?? null }],
        facts: [`${rival} is the brand ${ai} names most in questions you lose.`, "List real alternatives (not only you), say who each suits, show current prices.", "Refresh it every quarter: stale prices hurt trust."],
      },
    });
  }

  /* 10 · Cited, not named: ChatGPT read one of YOUR pages for an answer but
     named a rival. The quickest win: put your product name in the
     sentences it quotes, and answer the exact question in the first lines. */
  const ownHost = (model.you.domain ?? "").replace(/^www\./, "");
  if (ownHost) {
    const byUrl = new Map<string, { title: string; keys: Set<string>; n: number }>();
    for (const r of model.runs) {
      if (r.youNamed) continue;
      for (const src of r.sources) {
        if (!src.domain.replace(/^www\./, "").endsWith(ownHost)) continue;
        const e = byUrl.get(src.url) ?? { title: src.title, keys: new Set<string>(), n: 0 };
        e.keys.add(r.key);
        e.n += 1;
        byUrl.set(src.url, e);
      }
    }
    for (const [url, e] of [...byUrl.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 2)) {
      const prompts = [...e.keys].map((k) => byKey.get(k)!).filter(Boolean);
      const rivals = rivalsOf(model, prompts);
      let path = url;
      try {
        path = new URL(url).pathname || "/";
      } catch {
        /* keep the url */
      }
      out.push({
        key: `citednotnamed:${url}`,
        type: "answer_page",
        title: `ChatGPT reads ${path} but names ${rivals[0]?.name ?? "a rival"}`,
        why: `ChatGPT used your page in ${e.n} ${e.n === 1 ? "answer" : "answers"} without naming ${you}. Put your product name in the sentences it quotes and answer the question in the first lines.`,
        score: score("answer_page", prompts.length ? prompts : lost.slice(0, 1), 1, levers) + 2,
        effortMin: 20,
        evidence: {
          kind: "cited_not_named",
          targets: targetsOf(prompts),
          rivals,
          page: { url, title: e.title || path, domain: ownHost, cited: e.n, kind: "owned" },
          facts: [`ChatGPT cited this page ${e.n} ${e.n === 1 ? "time" : "times"} in answers that don't name you.`, "The fix is a small edit, not a new page: name your product where the page states the answer.", "Answer-first rewrites gave +58% AI visits against control pages (Webflow / Graphite, Jan 2026)."],
        },
      });
    }
  }

  /* One page, one move: ChatGPT already reads this page, so its questions
     and an "improve" move's for the same page become one edit. */
  const samePage = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/$/, "").toLowerCase();
  const cited = out.filter((c) => c.evidence.kind === "cited_not_named");
  return out
    .filter((c) => {
      if (c.evidence.kind !== "improve_page") return true;
      const twin = cited.find((x) => samePage(x.evidence.page!.url) === samePage(c.evidence.page!.url));
      if (!twin) return true;
      const have = new Set(twin.evidence.targets.map((t) => t.key));
      twin.evidence.targets = [...twin.evidence.targets, ...c.evidence.targets.filter((t) => !have.has(t.key))].slice(0, MAX_TARGETS);
      twin.score = Math.max(twin.score, c.score);
      return false;
    })
    .sort((a, b) => b.score - a.score);
}
