/* ── Content: shared shapes ─────────────────────────────────────────────
   A content piece is one page written (or improved) to win ONE question the
   brand tracks. Nothing here imports server code, so the browser can use
   these types and the format catalog.
   ───────────────────────────────────────────────────────────────────── */

/* "page" = improving a page that is none of the shapes below (a product
   or landing page): it keeps its own type. Not offered for new pages. */
export type ContentFormat = "listicle" | "comparison" | "alternatives" | "guide" | "faq" | "review" | "facts" | "linkedin" | "page";

export const FORMATS: { id: ContentFormat; label: string; blurb: string }[] = [
  { id: "listicle", label: "Best-of list", blurb: "“Top 7 …” with a short take on each option." },
  { id: "comparison", label: "Comparison page", blurb: "Two or three options side by side, with a verdict." },
  { id: "alternatives", label: "Alternatives page", blurb: "Options to a well-known rival, and who each suits." },
  { id: "guide", label: "How-to guide", blurb: "Solves the problem step by step." },
  { id: "faq", label: "FAQ hub / Q&A", blurb: "Short, direct answers to the questions buyers ask." },
  { id: "review", label: "Honest review", blurb: "A first-person look at one product: good, bad, who it’s for." },
  { id: "facts", label: "Facts page", blurb: "Your pricing, plans, integrations and limits, stated plainly so AI gets them right." },
  { id: "linkedin", label: "LinkedIn article", blurb: "A founder article for LinkedIn. Read mostly by Copilot and Perplexity." },
];

export const FORMAT_LABEL: Record<ContentFormat, string> = {
  ...(Object.fromEntries(FORMATS.map((f) => [f.id, f.label])) as Record<Exclude<ContentFormat, "page">, string>),
  page: "Your page, improved",
};

export const isFormat = (v: unknown): v is ContentFormat => v === "page" || FORMATS.some((f) => f.id === v);

export type ContentTone = "auto" | "friendly" | "expert" | "simple";

export const TONES: { id: ContentTone; label: string }[] = [
  { id: "auto", label: "Auto: match the pages AI cites" },
  { id: "friendly", label: "Friendly" },
  { id: "expert", label: "Expert" },
  { id: "simple", label: "Simple and plain" },
];

export interface ContentSettings {
  moveId?: string;
  verifiedLiveAt?: string;
  tone: ContentTone;
  /** what the person wants included ("our free plan", "keep us first") */
  notes: string;
  table: boolean;
  prosCons: boolean;
  faq: boolean;
  /** optimize mode: the live page being improved */
  sourceUrl?: string;
  /** "Write it for me": sources, outline and article run without stops */
  auto?: boolean;
  /** last time it was sent to the founder's CMS as a draft (18 Dec) */
  sentTo?: { label: string; kind: string; editUrl: string | null; at: string; connectionId?: string; postId?: string; modified?: string };
  /** published on their site from here, after they approved it (31 Dec);
      kept so it can be checked again and undone */
  live?: { connectionId: string; postId: string; label: string; url: string; at: string };
}

/** Defaults per format: the elements AI answers lift most for that shape. */
export function defaultSettings(format: ContentFormat): ContentSettings {
  return {
    tone: "auto",
    notes: "",
    table: format === "listicle" || format === "comparison" || format === "alternatives" || format === "facts",
    prosCons: format === "listicle" || format === "alternatives" || format === "review",
    faq: format !== "linkedin",
  };
}

/** Where a page we can learn from came from. */
export type BaselineSource = "cited" | "related" | "custom";

/** A page to learn from (RadarKit's "baseline article"). */
export interface Baseline {
  url: string;
  title: string;
  description: string;
  domain: string;
  /** page type read from the page: listicle, comparison, product page … */
  type: string;
  words: number;
  headings: string[];
  /** answers that cited it (0 for custom pages) */
  cited: number;
  source: BaselineSource;
  /** used for the outline and the score */
  selected: boolean;
  /** its main content as markdown, shortened (terms, score, outline) */
  md: string;
}

/** A number-backed sentence from a cited page, kept with its source. */
export interface Fact {
  text: string;
  url: string;
  domain: string;
}

/** A word or phrase the cited pages use, with how often (scaled to this
    page's length): RadarKit's "terms", from real pages, not a guess. */
export interface Term {
  term: string;
  min: number;
  max: number;
}

/** The rival a page is about, from its recommendation (31 Dec). */
export interface PageSubject {
  kind: "compare" | "alternatives";
  rival: string;
  domain?: string | null;
}

/** A tool's own pricing page, read the day the page was planned. */
export interface OfficialPage {
  name: string;
  url: string;
  text: string;
  readAt: string;
}

export interface Research {
  /** set when the recommendation asked for "us vs X" or "X alternatives" */
  subject?: PageSubject;
  official?: OfficialPage[];
  /** answers to this question we read, and how many named the brand */
  answers: number;
  named: number;
  /** brands the answers named, most often first */
  rivalsNamed: { name: string; count: number; domain?: string }[];
  /** the newest answer, shortened, so the person sees what wins today */
  latestAnswer: string;
  /** every page we could read; `selected` ones are learned from */
  baselines: Baseline[];
  facts: Fact[];
  /** searches ChatGPT ran (or would run) for this question */
  searches: string[];
  /** questions people type around it (Google suggestions) */
  questions: string[];
  /** the brand's own pages, for internal links */
  brandPages: { url: string; title: string }[];
  /** what the brand sells, from its site and confirmed setup */
  brand: { name: string; domain: string; sells: string; audience: string; summary: string; facts?: string };
  /** tracked competitors */
  rivals: string[];
  /** why this format was suggested */
  formatReason: string;
  /** from the selected pages (set when the outline is planned) */
  terms?: Term[];
  topics?: string[];
  entities?: string[];
  /** the selected pages' own scores, for "Avg" and "Top" on the gauge */
  benchmark?: { avg: number; top: number };
  /** the outline as first planned, for "Reset outline" */
  outlineDefault?: Outline;
  /** optimize mode: the page as it is now */
  original?: { url: string; title: string; markdown: string; words: number };
}

export type ReasonType = "answer" | "search" | "question" | "fact" | "rival" | "gap" | "faq" | "entity";

/* RadarKit-style tag names, so the outline reads like theirs */
export const REASON_LABEL: Record<ReasonType, string> = {
  answer: "Answer",
  search: "Query fan-out",
  question: "PAA",
  fact: "GEO",
  rival: "Rivals",
  gap: "Gap",
  faq: "FAQ",
  entity: "Entities",
};

export const REASON_HINT: Record<ReasonType, string> = {
  answer: "Answers the question directly: the part AI quotes first",
  search: "Based on the searches ChatGPT runs for this question",
  question: "People also ask this (Google suggestions)",
  fact: "Adds a checkable fact with its source: AI trusts and cites these",
  rival: "Covers the brands ChatGPT names here",
  gap: "Something the cited pages miss",
  faq: "Short Q&A that AI can lift whole",
  entity: "Names the things AI links to this topic",
};

export interface OutlineSection {
  id: string;
  level: 2 | 3 | 4;
  heading: string;
  points: string[];
  why: { type: ReasonType; text: string }[];
}

export interface Outline {
  title: string;
  description: string;
  slug: string;
  sections: OutlineSection[];
  /** optimize mode: what will change on the page, in plain words */
  changes?: string[];
}

export interface ContentMeta {
  seoTitle: string;
  slug: string;
  description: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export type ContentStage = "researching" | "sources" | "outlining" | "outline" | "writing" | "ready" | "failed";

export const WORKING_STAGES: ContentStage[] = ["researching", "outlining", "writing"];

export interface ContentVersion {
  at: string;
  note: string;
  title: string;
  body: string;
}

export interface ContentPiece {
  id: string;
  ownerId: string;
  clientId: string | null;
  domain: string;
  mode: "write" | "optimize";
  prompt: string;
  promptKey: string | null;
  keyword: string;
  format: ContentFormat;
  settings: ContentSettings;
  stage: ContentStage;
  research: Research | null;
  outline: Outline | null;
  title: string | null;
  body: string | null;
  meta: ContentMeta | null;
  faq: FaqItem[];
  versions: ContentVersion[];
  status: "draft" | "published";
  publishedUrl: string | null;
  publishedAt: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the engine is doing, for the progress screens ("System activity"). */
export const STAGE_STEPS: Record<"researching" | "outlining" | "writing", string[]> = {
  researching: [
    "Reading ChatGPT’s answers to this question",
    "Reading the pages ChatGPT cites",
    "Finding pages cited for related questions",
    "Collecting the searches behind the answers",
    "Finding the questions people ask",
  ],
  outlining: [
    "Studying the pages you picked",
    "Extracting terms, topics and entities",
    "Matching ChatGPT’s searches to sections",
    "Planning your outline",
  ],
  writing: [
    "Writing the answer-first opening",
    "Writing every section of the outline",
    "Adding facts with their sources",
    "Adding FAQ and links to your pages",
  ],
};

/** How many pages to learn from, at most (RadarKit uses six). */
export const MAX_BASELINES = 6;
