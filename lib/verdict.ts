import type { SourceEntry } from "./citations";
import type { QuestionData } from "./store";

/* ═══════════════════════════════════════════════════════════
   Pure derivation for the report page. Everything here reads
   from data we already stored — no extra API calls, no new
   columns. The report's job is to make the gap legible, and
   all of that is already sitting in `questions[].text`.
   ═══════════════════════════════════════════════════════════ */

/* "Rothy's" must match the "Rothy’s" ChatGPT writes, and the other way */
function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['‘’ʼ]/g, "['‘’ʼ]");
}

/* Deliberately no lookbehind: Safari only shipped it in 16.4 and this runs
   in the browser. A non-capturing boundary prefix does the same job. */
function boundaried(names: string[], flags: string): RegExp | null {
  const valid = [...new Set(names.filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  );
  if (!valid.length) return null;
  return new RegExp(
    `(?:^|[^a-zA-Z0-9])(${valid.map(esc).join("|")})(?![a-zA-Z0-9])`,
    flags,
  );
}

/* "On", "Ace": a short name matches only as written, or every "on" in an
   answer would count as the brand On */
const caseFor = (name: string) => (name.trim().length <= 3 ? "" : "i");

export function namedIn(text: string, name: string): boolean {
  const re = boundaried([name], caseFor(name));
  return re ? re.test(text) : false;
}

/* The brands an answer names, in the order it first names them. The order
   is what a reader sees — the first name in a list is the recommendation. */
export function nameOrder(text: string, names: string[]): string[] {
  const hits: { name: string; at: number }[] = [];
  for (const name of new Set(names.filter(Boolean))) {
    const m = boundaried([name], caseFor(name))?.exec(text);
    if (m) hits.push({ name, at: m.index + m[0].length - m[1].length });
  }
  return hits.sort((a, b) => a.at - b.at).map((h) => h.name);
}

/* Where each named brand sits in an answer, by the same rule the scan
   engine uses for your own position (lib/scoring.ts):
   · on a numbered line ("10. Otterly …") → that number, which is what the
     reader sees;
   · an answer with no numbered brand lines → the order brands are named.
   In a numbered answer, a brand that only appears in prose is named but not
   ranked (0). Brands not named are absent from the map. */
export const UNRANKED = 0;

export function answerPositions(text: string, names: string[]): Map<string, number> {
  const order = nameOrder(text, names);
  const numbered = text
    .split("\n")
    .map((line) => {
      const m = line.trim().replace(/^[•*+-]\s*/, "").match(/^(\d+)[.)]\s/);
      return m ? { n: parseInt(m[1], 10), line } : null;
    })
    .filter((x): x is { n: number; line: string } => x !== null);

  const out = new Map<string, number>();
  const listed = new Map<string, number>();
  for (const name of order) {
    const hit = numbered.find((l) => namedIn(l.line, name));
    if (hit) listed.set(name, hit.n);
  }

  if (listed.size === 0) {
    order.forEach((name, i) => out.set(name, i + 1));
    return out;
  }
  for (const name of order) out.set(name, listed.get(name) ?? UNRANKED);
  return out;
}

/* ── Score bands ──────────────────────────────────────────────
   HubSpot's AI Search Grader bands, which are the closest thing
   this category has to a convention. The point is that a 0 reads
   as "Critical gap" — a diagnosis — rather than as a grade. */

export type BandKey = "critical" | "emerging" | "competitive" | "leader";

export interface Band {
  key: BandKey;
  label: string;
  note: string;
}

export function scoreBand(score: number): Band {
  if (score <= 25)
    return {
      key: "critical",
      label: "Critical gap",
      note: "AI has almost no signal about you.",
    };
  if (score <= 50)
    return {
      key: "emerging",
      label: "Emerging presence",
      note: "You surface sometimes, but not reliably.",
    };
  if (score <= 75)
    return {
      key: "competitive",
      label: "Competitive",
      note: "You hold ground against the named alternatives.",
    };
  return {
    key: "leader",
    label: "Category leader",
    note: "AI names you before most alternatives.",
  };
}

/* ── Evidence ─────────────────────────────────────────────────
   Every question we asked, with the answer it produced. Showing all four
   is the transparency half of the report — a reader can see the questions
   were buyer questions and not something rigged — while one answer stays
   open as the evidence half.

   The three category questions never name the brand; the branded one does,
   which is why it's marked and why it doesn't feed the score. */

export interface Evidence {
  question: string;
  text: string;
  named: string[];
  youNamed: boolean;
  type: "category" | "brand";
}

export function buildEvidence(
  questions: QuestionData[],
  brandName: string,
  competitors: string[],
): Evidence[] {
  return questions
    .filter((q) => q.question)
    .map((q) => ({
      question: q.question,
      text: clean(q.text ?? ""),
      named: competitors.filter((c) => namedIn(q.text ?? "", c)),
      youNamed: q.mentioned,
      type: q.type,
    }));
}

/** Which answer to open first: absence beside a named rival is the story. */
export function bestEvidenceIndex(items: Evidence[]): number {
  let best = 0;
  let bestRank = -Infinity;

  items.forEach((e, i) => {
    if (!e.text) return;
    /* an unbranded question the brand missed while rivals were named beats
       everything; a branded answer is the weakest evidence of visibility
       because we put the brand's name in the question ourselves */
    const rank =
      (e.type === "category" ? 100 : 0) +
      (!e.youNamed && e.named.length > 0 ? 50 : 0) +
      e.named.length;
    if (rank > bestRank) {
      bestRank = rank;
      best = i;
    }
  });

  return best;
}

/* Tavily and every LLM hand back light markdown. Rendering the raw
   asterisks makes a real answer look like a parsing bug. */
export function clean(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^[-*+]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* ── Highlighting ─────────────────────────────────────────────
   Splits an answer into plain and matched segments so the rival
   names can be marked in the rendered text. Showing the actual
   sentence is the one thing no free competitor tool does. */

export interface Segment {
  t: string;
  hit: boolean;
}

export function splitHighlight(text: string, names: string[]): Segment[] {
  const re = boundaried(names, "gi");
  if (!re) return [{ t: text, hit: false }];

  const out: Segment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    /* m[0] may carry a leading boundary char — the name starts after it */
    const start = m.index + m[0].length - m[1].length;
    if (start > last) out.push({ t: text.slice(last, start), hit: false });
    out.push({ t: m[1], hit: true });
    last = start + m[1].length;
    re.lastIndex = last;
  }

  if (last < text.length) out.push({ t: text.slice(last), hit: false });
  return out;
}

/* Windows a long answer around the first rival name. A 1,200-character
   answer buries the contrast; ~300 characters around the name keeps the
   page to one screen without editing what the model actually said. */
export function excerpt(text: string, names: string[], max = 320): string {
  if (text.length <= max) return text;

  let anchor = 0;
  const re = boundaried(names, "i");
  const m = re?.exec(text);
  if (m) anchor = m.index;

  let start = Math.max(0, anchor - Math.floor(max * 0.3));
  if (start > 0) {
    const space = text.indexOf(" ", start);
    if (space > -1 && space < start + 40) start = space + 1;
  }

  let end = Math.min(text.length, start + max);
  if (end < text.length) {
    const space = text.lastIndexOf(" ", end);
    if (space > start + max * 0.6) end = space;
  }

  return `${start > 0 ? "… " : ""}${text.slice(start, end).trim()}${
    end < text.length ? " …" : ""
  }`;
}

/* ── Brand ranking ────────────────────────────────────────────
   Otterly's brand-ranking table, reduced to what a one-shot scan
   can honestly support: how many answers named each brand. No
   position, no rank — the research is clear that AI answers are
   too volatile for a single scan to claim an ordering. */

export interface RankRow {
  name: string;
  mentions: number;
  total: number;
  share: number;
  isYou: boolean;
}

export function buildRanking(
  questions: QuestionData[],
  brandName: string,
  competitors: string[],
): RankRow[] {
  const total = questions.length || 1;
  const answers = questions.map((q) => q.text || "");

  const count = (name: string) =>
    answers.filter((a) => namedIn(a, name)).length;

  const you = questions.filter((q) => q.mentioned).length;

  const rows: RankRow[] = [
    { name: brandName, mentions: you, total, share: you / total, isYou: true },
    ...competitors.map((c) => {
      const mentions = count(c);
      return {
        name: c,
        mentions,
        total,
        share: mentions / total,
        isYou: false,
      };
    }),
  ];

  return rows.sort((a, b) => {
    if (b.mentions !== a.mentions) return b.mentions - a.mentions;
    return Number(a.isYou) - Number(b.isYou);
  });
}

export function aheadOfYou(rows: RankRow[]): number {
  const you = rows.find((r) => r.isYou);
  if (!you) return 0;
  return rows.filter((r) => !r.isYou && r.mentions > you.mentions).length;
}

/* ── Source classification ────────────────────────────────────
   Peec is the only tool in the category that types its citation
   domains, and it's the column that turns a source list into a
   plan: "listicle" is a page you can pitch, "community" is a
   thread you can join. Kept to a small, high-confidence set —
   an unknown domain says "web" rather than guessing. */

export type SourceKind =
  | "owned"
  | "review"
  | "community"
  | "listicle"
  | "reference"
  | "web";

const REVIEW = [
  "g2.com",
  "capterra.com",
  "trustpilot.com",
  "trustradius.com",
  "softwareadvice.com",
  "getapp.com",
  "producthunt.com",
  "sourceforge.net",
  "gartner.com",
];

const COMMUNITY = [
  "reddit.com",
  "quora.com",
  "stackoverflow.com",
  "stackexchange.com",
  "news.ycombinator.com",
  "linkedin.com",
  "x.com",
  "twitter.com",
  "youtube.com",
  "medium.com",
];

const REFERENCE = ["wikipedia.org", "britannica.com", "crunchbase.com"];

const LISTICLE_TITLE =
  /\b(best|top\s*\d+|top\s+\d+|alternatives?|vs\.?|versus|compared?|comparison|review(s)?|guide)\b/i;

export function classifySource(entry: SourceEntry): SourceKind {
  if (entry.brandPresent) return "owned";

  const d = entry.domain.toLowerCase();
  const hit = (list: string[]) =>
    list.some((x) => d === x || d.endsWith(`.${x}`));

  if (hit(REVIEW)) return "review";
  if (hit(COMMUNITY)) return "community";
  if (hit(REFERENCE)) return "reference";
  if (entry.titles.some((t) => LISTICLE_TITLE.test(t))) return "listicle";
  return "web";
}

export const KIND_LABEL: Record<SourceKind, string> = {
  owned: "yours",
  review: "review",
  community: "community",
  listicle: "listicle",
  reference: "reference",
  web: "web",
};
