/* ── Moves: the Improve system's shared shapes ────────────────────────
   A move is one thing a brand can do this week to get named by ChatGPT.
   Rules turn tracking data into moves (lib/moves/rules.ts), three are
   picked every Monday, the agent writes the draft (drafts.ts), the
   founder ships it, and the weekly scans give it a receipt (receipt.ts).
   Plan: marketing/competitors/2026-11-30-optimization-agents/00-plan.md
   ───────────────────────────────────────────────────────────────────── */

/** The AI apps every scan asks (same ids as lib/brightdata.ts). */
export type AnswerAi = "chatgpt" | "google_ai_mode" | "gemini";

export const AI_NAME: Record<AnswerAi, string> = { chatgpt: "ChatGPT", google_ai_mode: "Google AI Mode", gemini: "Gemini" };

/** "ChatGPT", "ChatGPT and Gemini", "ChatGPT, Google AI Mode and Gemini". */
export function aiNames(ais: AnswerAi[] | undefined): string {
  const n = (ais?.length ? ais : (["chatgpt"] as AnswerAi[])).map((a) => AI_NAME[a]);
  return n.length === 1 ? n[0] : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

export type MoveType = "unblock" | "cited_page" | "answer_page" | "fix_fact" | "reviews" | "hub";

export type MoveStatus = "new" | "in_progress" | "measuring" | "done" | "dismissed" | "expired";

export type Verdict = "worked" | "not_yet" | "coincided_drop" | "couldnt_measure";

/** A finer kind inside a type (no new DB values: stored in evidence.kind).
      facts_page       answer_page: make pricing / plans readable by AI
      compare          answer_page: honest "You vs Rival" page
      alternatives     answer_page: "Rival alternatives" page
      cited_not_named  answer_page: ChatGPT read your page but named a rival
      wrong_fact       fix_fact: a claim that contradicts your facts
      identity         fix_fact: ChatGPT uses your name but means another company (18 Dec)
      improve_page     answer_page: a page you already have matches the lost question; improve it before writing a new one (18 Dec)
      conversation     cited_page: a Reddit or LinkedIn thread AI reads; you reply there yourself (23 Dec) */
export type MoveKind = "conversation" | "facts_page" | "compare" | "alternatives" | "cited_not_named" | "wrong_fact" | "identity" | "improve_page";

/** One suggested change to an existing page (Peec's blue / orange cards).
      rewrite     ready: replace `now` with `text` (one click to accept)
      needs_fact  we need one fact from you first: `ask` is the question */
export interface PageEdit {
  id: string;
  kind: "rewrite" | "needs_fact";
  /** Where on the page: "Title (H1)", "First paragraph", "FAQ" … */
  where: string;
  /** The current text, quoted exactly, when there is one. */
  now: string;
  /** The new text. For needs_fact it may hold a [placeholder]. */
  text: string;
  /** Why this change helps, one line. */
  why: string;
  ask?: string;
  answer?: string;
  accepted?: boolean;
}

/** Where a move sits in the Monday plan. */
export type MoveGoal = "reach" | "own" | "elsewhere" | "talk" | "facts";

/** One tracked question a move targets. */
export interface MoveTarget {
  key: string;
  question: string;
}

export interface MoveEvidence {
  /** The AIs this move is about: whose answers it comes from and is measured in (absent = ChatGPT). */
  ais?: AnswerAi[];
  /** The questions this move is for, with how often you're named today. */
  targets: (MoveTarget & { named: number; runs: number; searched: boolean })[];
  /** Brands ChatGPT names there instead of you (logo domains when known). */
  rivals: { name: string; domain: string | null }[];
  /** The page or site this move is about, when there is one. */
  page?: {
    url: string;
    title: string;
    domain: string;
    cited: number;
    /** The AIs that read it (2 Jan 2027). Older moves have none. */
    readers?: AnswerAi[];
    kind: string;
    /** cited_page: who wrote the list, when it features their own product (null = looked, neutral). */
    vendor?: string | null;
    /** Read once with the owner: the page already names you. */
    listsYou?: boolean;
    vendorCheckedAt?: string;
    /** Only the site is known, not the page (Google AI Mode): the title finds it. */
    siteOnly?: boolean;
  };
  /** Plain facts for the "Why" step, one per line. */
  facts: string[];
  /** Phrases AI repeats (fix_fact). */
  phrases?: { text: string; theme: string; source?: string }[];
  /** AI crawlers that can't read the site (unblock). */
  bots?: string[];
  /** Page format the cited pages use most (answer_page). */
  format?: string;
  /** Finer kind inside the type (SaaS moves, 12 Dec). */
  kind?: MoveKind;
  /** The wrong claim (wrong_fact). */
  claim?: FactIssue;
  /** identity: wrong facts that belong to the other company, fixed by the same move. */
  alsoWrong?: FactIssue[];
  /** The rival a compare / alternatives page is about. */
  rival?: string;
}

/** What the agent wrote. Every field is optional: each type uses some. */
export interface MoveDraft {
  /** conversation: the reply to post by hand, and the post it answers (pasted by the founder). */
  reply?: { text: string; post?: string; edited?: boolean };
  email?: { to: string | null; subject: string; body: string; contactHint: string | null; contactSource?: string | null; contactCheckedAt?: string };
  /** One copy-ready prompt for Claude, ChatGPT, Cursor, Lovable or v0. */
  workOrder?: string;
  /** Text to paste somewhere (robots.txt lines, a profile description …). */
  snippet?: { label: string; text: string };
  /** Short checklist of steps. */
  steps?: string[];
  /** Where the founder does it (profile sign-up, Business Hub …). */
  link?: { label: string; url: string };
  /** Ticks that must be checked before shipping (drafts that state prices or facts). */
  checks?: string[];
  /** Suggested edits to an existing page (improve_page). */
  edits?: PageEdit[];
  /** Outreach: the page belongs to a rival, so a pitch won't work. */
  warning?: string;
  /** Outreach: other ways to reach the site when no email is public. */
  channels?: { label: string; url: string }[];
  /** "Do it with AI": the conversation about this move (last 20 turns). */
  chat?: { role: "user" | "assistant"; text: string; at: string }[];
  writtenBy: "ai" | "template";
  writtenAt: string;
  /** The brand facts it was written from (factsKey): other facts now = write it again. */
  factsKey?: string;
  /** The draft writer's version (DRAFT_VERSION) when this was written. */
  v?: number;
}

/** Raise this when the draft writer gets better: drafts nobody has worked
    on are then written again, so the best move never ships an old draft. */
export const DRAFT_VERSION = 7;

/** What a draft states about the brand. A new price or plan changes it. */
export function factsKey(f: BrandFacts): string {
  const text = [f.what, f.who, f.price, f.plans, f.freePlan, f.integrations, f.security, f.differentiators.join("|"), f.proof, f.sender, (f.check?.oldPrices ?? []).join("|")].join("\n");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** An older draft the founder hasn't touched (page edits accepted or answered count as touched). */
export function draftStale(m: Pick<Move, "draft" | "status" | "outreach">, facts?: BrandFacts | null): boolean {
  if (!m.draft || m.outreach || (m.status !== "new" && m.status !== "in_progress")) return false;
  if (m.draft.reply?.edited || m.draft.edits?.some((e) => e.accepted || e.answer)) return false;
  return (m.draft.v ?? 1) < DRAFT_VERSION || Boolean(facts && m.draft.factsKey && m.draft.factsKey !== factsKey(facts));
}

export function needsContactLookup(email: NonNullable<MoveDraft["email"]>, now = Date.now()): boolean {
  return !email.contactCheckedAt || (!email.to && now - Date.parse(email.contactCheckedAt) >= 24 * 60 * 60 * 1000);
}

/** Frozen when the founder presses Start. */
export interface MoveBet {
  /** Whose answers are counted (absent = ChatGPT). */
  ais?: AnswerAi[];
  targets: MoveTarget[];
  /** Answers naming you over the last 3 scans before the start. */
  before: { named: number; runs: number };
  windowDays: number;
  /** Named-rate the after-window must reach (0–1). */
  bar: number;
  startedAt: string;
  dueAt: string;
}

/** The automatic "did the step happen?" check. */
export interface MoveCheck {
  ok: boolean;
  /** verified = live and the change is there · live = the page opens but we
      couldn't read the change (firewall, JS) · not_live = not there yet */
  state?: "verified" | "live" | "not_live";
  label: string;
  checkedAt: string;
  /** cited_page: when the founder sent the pitch by hand. */
  pitchedAt?: string;
  /** "Ask ChatGPT now": each target question asked 3 times (18 Dec). */
  samples?: { key: string; question: string; named: number; runs: number; citedPage: number; at: string }[];
  /** "Ask now" in progress: one Bright Data snapshot per ask. */
  sampleJob?: { startedAt: string; runs: { key: string; question: string; id: string }[] } | null;
}

export interface MoveResult {
  after: { named: number; runs: number };
  before: { named: number; runs: number };
  /** Answers since the start that cited the move's page. */
  citedPage: number;
  measuredAt: string;
  /** wrong_fact only: what the newest Facts check found (null = not checked since). */
  fact?: "right" | "wrong" | null;
}

export interface Move {
  id: string;
  ownerId: string;
  clientId: string | null;
  domain: string;
  key: string;
  type: MoveType;
  status: MoveStatus;
  title: string;
  why: string;
  score: number;
  effortMin: number;
  evidence: MoveEvidence;
  draft: MoveDraft | null;
  outreach?: { to: string; attemptedAt: string; sentAt?: string } | null;
  bet: MoveBet | null;
  check: MoveCheck | null;
  verdict: Verdict | null;
  result: MoveResult | null;
  liveUrl: string | null;
  dismissReason: string | null;
  pickedWeek: string | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  measuredAt: string | null;
}

/* A pitch changes nothing until the other site lists you (20 Dec). So a
   cited_page move goes: pitched (measuring, no bet) → the page names you →
   the bet freezes and the 42 days start. */
export function awaitingListing(m: Pick<Move, "type" | "status" | "bet">): boolean {
  return m.type === "cited_page" && m.status === "measuring" && !m.bet;
}

export function pitchedAt(m: Pick<Move, "outreach" | "check">): string | null {
  return m.outreach?.sentAt ?? m.check?.pitchedAt ?? null;
}

/** A candidate from the rules, before it is stored. */
export interface MoveCandidate {
  key: string;
  type: MoveType;
  title: string;
  why: string;
  score: number;
  effortMin: number;
  evidence: MoveEvidence;
}

export interface BrandFacts {
  /** This website's Google Analytics property (AI traffic). Server-only. */
  ga?: { property: string; name: string } | null;
  /** One sentence: what you sell. */
  what: string;
  /** Who it is for. */
  who: string;
  /** Price in plain words ("$19/mo", "free plan + $29 Pro"). */
  price: string;
  /** Up to three reasons to pick you. */
  differentiators: string[];
  /** Checkable proof: customers, numbers, awards. */
  proof: string;
  /** Name signed under emails. */
  sender: string;
  /** ChatGPT Business Hub profile claimed. */
  hubClaimed: boolean;
  /** Founder confirmed the facts at least once. */
  confirmed: boolean;
  /* ── SaaS facts (12 Dec): what AI most often gets wrong ── */
  /** Plans and prices, one per line ("Free: 3 projects", "Pro: $29/mo"). */
  plans: string;
  /** Free plan or trial, in plain words. */
  freePlan: string;
  /** Main integrations, comma separated. */
  integrations: string;
  /** Security and compliance (SOC 2, GDPR, SSO). */
  security: string;
  /** Your pricing page. */
  pricingUrl: string;
  /** Other facts you told us while improving a page ("Q: A" per line). */
  notes?: string;
  /** The last Facts check (written by the server). */
  check?: FactCheck | null;
  /** The Facts check job (18 Dec): it runs after the click returns and the
      page polls. "running" older than 8 minutes counts as failed. */
  checkJob?: { status: "running" | "failed"; startedAt: string; error?: string } | null;
  /** The scan a drop alert was last emailed for (server only). */
  alertScan?: string | null;
}

/** One claim in ChatGPT's answers that contradicts the brand's own facts. */
export interface FactIssue {
  id: string;
  topic: "pricing" | "plans" | "free_plan" | "features" | "integrations" | "security" | "audience" | "identity" | "other";
  /** What ChatGPT said (short quote). */
  aiSays: string;
  /** What is true, from your site or your facts. */
  truth: string;
  /** Where the truth was read ("your pricing page", "your facts"). */
  truthFrom: string;
  severity: "high" | "medium";
  question: string;
  questionKey: string;
  /** The page ChatGPT cited next to the claim, when there is one. */
  source: { url: string; domain: string } | null;
}

export interface FactCheck {
  checkedAt: string;
  /** Answers that name you, read for this check. */
  answers: number;
  /** Pages of yours read as the truth. */
  pagesRead: string[];
  /** The pricing page could be read without JavaScript (prices found in the HTML). */
  pricingReadable: boolean | null;
  pricingUrl: string | null;
  issues: FactIssue[];
  /** The questions whose answers were read, and when ChatGPT gave them. */
  asked?: { question: string; at: string }[];
  /** Facts ChatGPT got right (short), to show it's not all bad. */
  right: string[];
  error?: string;
  /** Prices in your saved facts that aren't on your pricing page today. */
  oldPrices?: string[];
  /** Does ChatGPT know which company you are? */
  identity?: { ok: boolean; says: string } | null;
}

/* ── Labels used by every screen ─────────────────────────────────────── */

/** A move is a quick win when it takes 20 minutes or less. */
export const QUICK_MIN = 20;

export const isTalk = (m: { evidence: { kind?: MoveKind } }): boolean => m.evidence.kind === "conversation";

export const KIND_NAME: Record<MoveKind, string> = {
  conversation: "Join a conversation AI reads",
  facts_page: "Make your pricing readable by AI",
  compare: "Write an honest comparison page",
  alternatives: "Write an alternatives page",
  cited_not_named: "Put your name where ChatGPT quotes you",
  wrong_fact: "Correct a wrong fact",
  identity: "Make clear which company you are",
  improve_page: "Improve a page you already have",
};

/** The goal a move serves (Peec's goal groups, in plain words). */
export function goalOf(m: { type: MoveType; evidence: { kind?: MoveKind } }): MoveGoal {
  if (m.type === "unblock") return "reach";
  if (m.type === "fix_fact") return "facts";
  if (m.evidence.kind === "conversation") return "talk";
  if (m.type === "cited_page" || m.type === "reviews" || m.type === "hub") return "elsewhere";
  return m.evidence.kind === "facts_page" ? "facts" : "own";
}

export const GOAL_LABEL: Record<MoveGoal, string> = {
  reach: "Let AI read your site",
  own: "Write content",
  elsewhere: "Get listed on other sites",
  talk: "Join conversations",
  facts: "Fix what AI gets wrong",
};

export const TYPE_LABEL: Record<MoveType, string> = {
  unblock: "Unblock",
  cited_page: "Other sites",
  answer_page: "Your site",
  fix_fact: "Fix",
  reviews: "Reviews",
  hub: "ChatGPT",
};

export const TYPE_NAME: Record<MoveType, string> = {
  unblock: "Let ChatGPT read your site",
  cited_page: "Get on a page ChatGPT reads",
  answer_page: "Write the answer page",
  fix_fact: "Fix what AI gets wrong",
  reviews: "Add a review profile",
  hub: "Claim your business in ChatGPT",
};

/* Window per type (Trakkr v4, 1 Dec: 14 days for quick fixes, 28 for
   page work; other people's pages and reviews are slower, 42). Search
   answers show a corrected price in a median of ~6–7 days (MaxAEO 2026). */
export const WINDOW_DAYS: Record<MoveType, number> = {
  unblock: 14,
  fix_fact: 14,
  answer_page: 28,
  hub: 28,
  cited_page: 42,
  reviews: 42,
};

/* Verdict words (Trakkr v4 wording; stored values unchanged). */
export const VERDICT_LABEL: Record<Verdict, string> = {
  worked: "Earned",
  not_yet: "No change",
  coincided_drop: "Dropped",
  couldnt_measure: "Couldn't measure",
};

/** How each move is measured, said before it ships. */
export function howMeasured(m: Pick<Move, "type" | "evidence">): string {
  if (m.evidence.kind === "wrong_fact") return "We ask ChatGPT this question again. “Earned” = it now gets the fact right.";
  if (isTalk(m)) return `“Earned” = AI names you clearly more often within ${WINDOW_DAYS.cited_page} days, in at least 2 different scans.`;
  if (m.type === "cited_page") return `The ${WINDOW_DAYS.cited_page} days start when their page names you. “Earned” = ${aiNames(m.evidence.ais)} then names you clearly more often, in at least 2 different scans.`;
  return `“Earned” = ${aiNames(m.evidence.ais)} names you clearly more often within ${WINDOW_DAYS[m.type]} days, in at least 2 different scans. One lucky answer never counts.`;
}

export const DISMISS_REASONS = ["Already done", "Not relevant to us", "Too much work", "Don't trust this site"] as const;
