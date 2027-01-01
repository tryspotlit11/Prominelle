/* ── Content AI: outline, write, edit ───────────────────────────────────
   Three jobs, one shared brief built from the research (lib/content/
   research.ts), so every call sees the same evidence:

     planOutline   the page plan: title, meta, sections, each with WHY it
                   is there (a ChatGPT search, a question people ask, a gap)
     writeArticle  the full page in markdown, answer first, facts only from
                   the cited pages with their links, honest about the brand
     reviseText    any edit: one section ("shorter", "add an example") or
                   the whole page ("fix what the score found")

   Model: Gemini 3.6 Flash, Flash-Lite as the fallback (lib/gemini.ts).
   Honesty rules are in every prompt: no invented numbers, quotes, reviews
   or brand features. A page that gets caught inventing loses the trust
   that makes AI cite it.
   ───────────────────────────────────────────────────────────────────── */

import { ungroundedQuery } from "@/lib/gemini";
import { SHOP_FACT, contentWords, targetWords } from "./checks";
import { focusSubject, subjectPhrase, usableFacts } from "./honest";
import { slugify } from "./markdown";
import {
  FORMAT_LABEL,
  type ContentFormat,
  type ContentSettings,
  type Outline,
  type OutlineSection,
  type ReasonType,
  type Research,
} from "./types";

const MODELS = ["gemini-3.6-flash", undefined] as const;

async function ask(prompt: string, maxTokens: number, temperature: number): Promise<string> {
  let last: unknown;
  for (const model of MODELS) {
    try {
      /* the preferred model gets one try; the fallback gets the retries */
      const text = await ungroundedQuery(prompt, {
        model,
        maxTokens,
        temperature,
        ...(model ? { maxAttempts: 1, timeoutMs: 70_000 } : { timeoutMs: 150_000 }),
      });
      if (text.trim()) return text;
    } catch (err) {
      last = err;
      console.warn(`[content-ai] ${model ?? "default model"} failed:`, err instanceof Error ? err.message : err);
    }
  }
  throw last instanceof Error ? last : new Error("The writer is busy. Try again in a minute.");
}

const FORMAT_BRIEF: Record<ContentFormat, string> = {
  listicle: "a ranked best-of list: a short intro, how the options were chosen, one section per option (what it is, who it suits, standout points), then a verdict",
  comparison: "a head-to-head comparison: quick verdict first, a side-by-side table, then differences that matter (price, features, use cases), and who should pick which",
  alternatives: "a list of alternatives to the best-known option: why people look for alternatives, then each option with who it suits and how it differs",
  guide: "a practical how-to guide: the direct answer, then clear numbered steps, common mistakes, and when to get help or which tool helps",
  faq: "a questions-and-answers page: each question as a heading with a short, direct, complete answer",
  review: "an honest first-person review of one product: what it is, who it's for, what's good, what isn't, pricing, the verdict and alternatives",
  facts: "the brand's own facts page for a software product: plans and prices, free plan or trial, main features, integrations, limits, security, who it's for, stated plainly so AI assistants quote them correctly. Only facts given in the notes or found on the brand's site; never invent a price, plan or integration",
  linkedin: "a LinkedIn article by the brand's founder, first person: practical, honest advice that answers the question, with the brand named once or twice only where it genuinely fits. No sales pitch, no tables, short paragraphs, 600–1,200 words. Advice, not an ad: that is what gets cited",
  page: "the brand's own page (a product, service or landing page), improved but still the same kind of page",
};

/* The section plan per format. List pages live or die by one H3 per
   option: that is the unit AI answers lift ("1. Brand — who it suits"). */
const FORMAT_SHAPE: Record<ContentFormat, string> = {
  listicle:
    "quick answer → how the options were chosen (short) → [comparison table section if asked] → an H2 like \"The N best …\" with ONE H3 PER OPTION (5–8 options; each says who it suits and what stands out) → how to choose → [FAQ]",
  alternatives:
    "quick answer → why people look for alternatives → [comparison table section if asked] → an H2 like \"N best alternatives to …\" with ONE H3 PER ALTERNATIVE (4–7; who each suits, how it differs) → how to choose → [FAQ]",
  comparison:
    "quick verdict → [side-by-side table section if asked] → one H2 per dimension that matters (price, features, quality, use cases) comparing both → an H2 \"Which should you choose?\" with ONE H3 PER OPTION saying who should pick it → [FAQ]",
  guide:
    "direct answer → an H2 for the steps with ONE H3 PER STEP (numbered) → common mistakes → tools or options that help (include the brand where it genuinely fits) → [FAQ]",
  faq: "direct answer → 6–10 H2 questions, each answered directly → [FAQ]",
  review:
    "the verdict → what it is and who it's for → what's good → what isn't → pricing and value → alternatives (H3 per alternative) → [FAQ]",
  facts:
    "one-paragraph summary (what it is, who it's for, starting price) → an H2 \"Plans and pricing\" with a table (plan, price, billing, main limits) → an H2 \"Free plan and trial\" → an H2 \"Key features\" (H3 per feature, one line each) → an H2 \"Integrations\" → an H2 \"Security and compliance\" (only what is stated) → a visible \"Last updated\" line → [FAQ: how much does it cost, is there a free plan, can I cancel]",
  linkedin:
    "a 1–2 line hook → the direct answer in 2–3 sentences → 3–5 H2 sections of practical advice, each with one concrete example, number or lesson (from FACTS or the notes; never invented) → an H2 on what to avoid → a short close that invites comments (no hard call to action, no FAQ)",
  page: "keep the page's own structure and purpose (a product page stays a product page): a clear answer to the question near the top, the sections it already has (improved), what's missing for buyers, then [FAQ]",
};

const TONE_BRIEF: Record<ContentSettings["tone"], string> = {
  auto: "clear and helpful, like the best pages ChatGPT cites for this question",
  friendly: "warm and conversational, still precise",
  expert: "confident and expert, precise terms, no jargon for its own sake",
  simple: "very plain words a non-expert understands at once",
};

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

/* The evidence every call shares. */
function brief(input: { prompt: string; keyword: string; format: ContentFormat; settings: ContentSettings; research: Research; language: string }): string {
  const { settings } = input;
  const r = focusSubject(input.research);
  const year = new Date().getFullYear();
  const lines: string[] = [];
  if (r.subject) {
    const { kind, rival } = r.subject;
    lines.push(`THIS PAGE IS ABOUT: "${subjectPhrase(r.subject, r.brand.name)}". ${kind === "compare" ? `It compares ${r.brand.name} with ${rival}, only these two, and says plainly where ${rival} is the better choice.` : `It is for people who know ${rival} and want other options: why some look further, then real alternatives and how each differs from ${rival}. ${r.brand.name} is one of them. ${rival} itself is not listed as an alternative.`} The title, the first answer and every section stay on this subject.`);
    lines.push(`RELATED QUESTION it should also help win (asked to ChatGPT; never let it replace the subject): "${input.prompt}"`);
  } else lines.push(`QUESTION THE PAGE MUST WIN (asked to ChatGPT): "${input.prompt}"`);
  lines.push(`Main search phrase: "${input.keyword}"`);
  lines.push(`Page type: ${FORMAT_LABEL[input.format]} — ${FORMAT_BRIEF[input.format]}.`);
  lines.push(`Language: ${input.language}. Current year: ${year}.`);
  lines.push("");
  lines.push(input.format === "linkedin" ? `BRAND (the article is posted on LinkedIn by its founder)` : `BRAND (the page is published on its own site)`);
  lines.push(`- Name: ${r.brand.name} (${r.brand.domain})`);
  if (r.brand.sells) lines.push(`- Sells: ${r.brand.sells}`);
  if (r.brand.audience) lines.push(`- Serves: ${r.brand.audience}`);
  if (r.brand.facts) lines.push(`- Saved facts, confirmed by the brand (use these exact prices and plans):\n${r.brand.facts}`);
  if (r.brand.summary) lines.push(`- From its own website:\n${clip(r.brand.summary, 2400)}`);
  if (r.rivals.length) lines.push(`- Tracked competitors: ${r.rivals.join(", ")}`);
  lines.push("");
  lines.push(`WHAT CHATGPT ANSWERS TODAY`);
  lines.push(`- ${r.named} of ${r.answers} answers name ${r.brand.name}.`);
  if (r.rivalsNamed.length) lines.push(`- Brands it names: ${r.rivalsNamed.map((x) => `${x.name} (${x.count})`).join(", ")}`);
  if (r.latestAnswer) lines.push(`- Latest answer, shortened:\n${clip(r.latestAnswer, 1000)}`);
  /* the pages the person picked to learn from (all, if none picked yet) */
  const picked = r.baselines.some((b) => b.selected) ? r.baselines.filter((b) => b.selected) : r.baselines.slice(0, 6);
  if (picked.length) {
    lines.push("");
    lines.push(`PAGES TO LEARN FROM (cited by ChatGPT or picked by the person: learn what they cover; beat them; never copy them)`);
    picked.forEach((b, i) =>
      lines.push(
        `${i + 1}. [${b.type}, ${b.words} words${b.cited ? `, cited ${b.cited}×` : ""}] ${b.title} (${b.domain})\n   Headings: ${b.headings.slice(0, 12).join(" | ") || "—"}`,
      ),
    );
  }
  if (r.topics?.length) {
    lines.push("");
    lines.push(`TOPICS THOSE PAGES COVER (cover each): ${r.topics.join("; ")}`);
  }
  if (r.entities?.length) {
    lines.push(`ENTITIES THOSE PAGES NAME (mention the relevant ones by name): ${r.entities.join(", ")}`);
  }
  if (r.terms?.length) {
    lines.push(`TERMS THOSE PAGES USE (use naturally, never stuff): ${r.terms.slice(0, 30).map((t) => t.term).join(", ")}`);
  }
  if (r.searches.length) {
    lines.push("");
    lines.push(`SEARCHES CHATGPT RUNS FOR THIS QUESTION (the page should cover each):`);
    for (const s of r.searches) lines.push(`- ${s}`);
  }
  /* Google also suggests "is AI self aware?": keep what shares a real word */
  const about = new Set(contentWords([input.prompt, input.keyword, r.brand.sells, ...r.searches].join(" ")));
  const questions = r.questions.filter((q) => contentWords(q).some((w) => about.has(w)));
  if (questions.length) {
    lines.push("");
    lines.push(`QUESTIONS PEOPLE ASK AROUND IT (Google suggestions):`);
    for (const q of questions) lines.push(`- ${q}`);
  }
  lines.push("");
  lines.push(`FACTS (the only statistics allowed; when you use one, link its source as a markdown link: ([${"site name"}](URL)) right after the claim):`);
  /* "we read 189 sites" is that site's study, not ours: never hand it over */
  const facts = usableFacts(r.facts, r.official, r.subject, r.brand.name).filter((f) => !SHOP_FACT.test(f.text) && !FIRST_PERSON.test(f.text));
  if (facts.length) facts.forEach((f) => lines.push(`- ${f.text} — URL: ${f.url}`));
  else lines.push(`- (none found — use no statistics)`);
  if (r.official?.length) {
    lines.push("");
    lines.push(`TOOLS' OWN PRICING PAGES (text as read today; the only source for these tools' prices, link the page. If a price, its billing period or its plan is not clear here, write "see pricing" with the link instead of a number):`);
    for (const o of r.official) lines.push(`- ${o.name} — URL: ${o.url}\n  ${o.text}`);
  }
  if (r.brandPages.length) {
    lines.push("");
    lines.push(`BRAND PAGES (for 2–3 natural internal links):`);
    for (const p of r.brandPages) lines.push(`- ${p.title}: ${p.url}`);
  }
  lines.push("");
  lines.push(`THE PERSON'S WISHES`);
  lines.push(`- Tone: ${TONE_BRIEF[settings.tone]}`);
  lines.push(`- Comparison table: ${settings.table ? "yes" : "no"} · Pros and cons: ${settings.prosCons ? "yes" : "no"} · FAQ section: ${settings.faq ? "yes" : "no"}`);
  if (settings.notes.trim()) lines.push(`- Notes (follow them unless they ask for something false): "${clip(settings.notes.trim(), 600)}"`);
  return lines.join("\n");
}

const FIRST_PERSON = /\b(We|we|Our|our|us|I)\b/;

const HONESTY = `Honesty rules (never break them):
- Never invent statistics, studies, quotes, reviews, awards, prices or features. Numbers only from FACTS or TOOLS' OWN PRICING PAGES, each with its source link.
- Say about the brand only what BRAND supports. Describe rivals fairly and in general terms when unsure.
- No fake first-hand claims ("we tested") unless the page type is a review and the notes say the brand did.
- FACTS come from other people's sites. Never repeat their "we" or "our" as the brand's own; never copy their marketing lines.
- Use a statistic only if it helps answer the QUESTION. No prices of products that don't compete for it.
- State the brand's own price and free plan from its saved facts. Never say it covers an engine or feature BRAND doesn't list.
- No code blocks.
- Say what a rival does or charges only when a FACT supports it; leave a table column out rather than guess.
- Never say how prices or facts were gathered ("every price was checked", "read from each vendor's page", "we tested"). Just link the source.
- A rival's pros and cons also need a FACT or its own page. Nothing to support a con? Say who it suits instead; never invent a weakness.
- A table row or bullet needs a real, checkable detail for every option it covers (a number, a limit, a named feature). If you don't have it for one side, leave that row or bullet out. Never fill a gap with vague words like "tailored setup" or "high limits"; in a table cell write "—".
- Don't give one tool's feature to another, and don't guess how a feature works. A shorter true page beats a longer padded one.
- When the page compares the brand with others, include the brand in the comparison table too (label it "our product"), and say once that it is the brand's own product.`;

/* ── Outline ──────────────────────────────────────────────────────── */

const REASONS: ReasonType[] = ["answer", "search", "question", "fact", "rival", "gap", "faq", "entity"];
const TEXT_LIST = { type: "array", items: { type: "string" } };
const OUTLINE_FIELDS = {
  title: { type: "string" },
  description: { type: "string" },
  sections: {
    type: "array",
    items: {
      type: "object",
      properties: {
        level: { type: "integer" },
        heading: { type: "string" },
        points: TEXT_LIST,
        why: {
          type: "array",
          items: {
            type: "object",
            properties: { type: { type: "string", enum: REASONS }, text: { type: "string" } },
            required: ["type", "text"],
          },
        },
      },
      required: ["level", "heading", "points", "why"],
    },
  },
};

export async function planOutline(input: {
  prompt: string;
  keyword: string;
  format: ContentFormat;
  settings: ContentSettings;
  research: Research;
  language: string;
  mode: "write" | "optimize";
}): Promise<Outline> {
  const r = input.research;
  const listy = ["listicle", "comparison", "alternatives"].includes(input.format);
  const optimize = input.mode === "optimize" && r.original;
  const prompt = `You are a senior content strategist. You plan web pages that ChatGPT and other AI assistants cite and recommend.

${brief(input)}
${
  optimize
    ? `\nTHE PAGE AS IT IS NOW (${r.original!.url}, ${r.original!.words} words) — plan the IMPROVED version of this page; keep what already works:\n${clip(r.original!.markdown, 9000)}\n`
    : ""
}
Plan the page. Rules:
- Title (H1): natural, contains the main search phrase${listy ? ` and the year ${new Date().getFullYear()}` : ""}, under 65 characters, no clickbait.
- Shape for this page type: ${FORMAT_SHAPE[input.format]}.
- The first section answers directly in 2–3 sentences (its heading ${r.subject ? "is about the subject, never the RELATED QUESTION; no heading repeats that question" : "can be the question itself"}).
- Across the sections, cover every search in SEARCHES and what the cited pages miss. 5–9 H2 sections in total, H3s as the shape says.
${listy ? `- One H3 per option. Include ${r.brand.name} where it genuinely fits${input.settings.notes ? " (respect the notes on placement)" : ""}, ${r.subject?.kind === "compare" ? `and no other tool: every section compares ${r.brand.name} with ${r.subject.rival}` : "and cover the main brands ChatGPT names fairly: a balanced page is the kind AI cites"}.\n` : ""}${input.settings.table ? "- Include one section built around a comparison table.\n" : ""}${input.settings.prosCons ? "- Give options pros and cons.\n" : ""}${input.settings.faq ? "- End with an H2 \"Frequently asked questions\" with 4–5 H3 questions taken from QUESTIONS PEOPLE ASK or SEARCHES, or what a buyer would ask about this exact subject. Skip any that is not about this page.\n" : ""}- Each section gets 2–4 short, specific points saying what it will cover.
- Each section says why it is there: "why" items with type one of ${REASONS.join("|")} and a short text. Use "search" with the exact search from SEARCHES it covers, "question" with the exact question from QUESTIONS PEOPLE ASK, "fact" when it will use a FACT (text = what the fact is about), "entity" with the ENTITIES it names (comma separated), "gap" for what the pages miss. Most sections get 1–3 tags.
- Levels: 2 = H2, 3 = H3 under the H2 above it, 4 = H4 under an H3 (rarely needed).
- Meta description: 140–158 characters, says what the reader gets.
${optimize ? `- "changes": 3–7 plain sentences saying what will change from the current page and why (e.g. "Adds a direct answer at the top: ChatGPT quotes the first clear answer").\n` : ""}
${HONESTY}

Respond with ONLY this JSON:
{"title":"...","description":"...","sections":[{"level":2,"heading":"...","points":["..."],"why":[{"type":"search","text":"..."}]}]${optimize ? `,"changes":["..."]` : ""}}`;

  const properties = optimize ? { ...OUTLINE_FIELDS, changes: TEXT_LIST } : OUTLINE_FIELDS;
  const jsonSchema = {
    name: "content_outline",
    schema: { type: "object", properties, required: Object.keys(properties) },
  };
  const needsH3 = input.format !== "faq" && input.format !== "page" && input.format !== "linkedin";
  let lastErr: unknown;
  let usable: Outline | null = null;
  let correction = "";
  for (const model of [...MODELS, undefined]) {
    try {
      const raw = await ungroundedQuery(prompt + correction, {
        model, jsonSchema, maxTokens: 6000, temperature: 0.2, maxAttempts: 1, timeoutMs: 45_000,
      });
      const json = raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1");
      const outline = cleanOutline(JSON.parse(json), input.keyword);
      if (!needsH3 || outline.sections.filter((section) => section.level === 3).length >= 3) return outline;
      usable ??= outline;
      correction = '\n\nUse separate H3 sections ("level":3) for the options or steps under their H2.';
    } catch (err) {
      lastErr = err;
      correction = "\n\nReturn one complete JSON object. Keep the points and section reasons brief so the response fits.";
    }
  }
  if (usable) return usable;
  throw lastErr instanceof Error ? lastErr : new Error("The outline came back empty. Try again.");
}

export function cleanOutline(
  parsed: { title?: unknown; description?: unknown; sections?: unknown; changes?: unknown },
  keyword: string,
): Outline {
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
  const sections: OutlineSection[] = (Array.isArray(parsed.sections) ? parsed.sections : [])
    .slice(0, 18)
    .map((raw, i) => {
      const s = (raw ?? {}) as Record<string, unknown>;
      const why = (Array.isArray(s.why) ? s.why : [])
        .map((w) => {
          const o = (w ?? {}) as Record<string, unknown>;
          const type = REASONS.includes(o.type as ReasonType) ? (o.type as ReasonType) : "gap";
          return { type, text: str(o.text, 160) };
        })
        .filter((w) => w.text)
        .slice(0, 3);
      return {
        id: `s${i + 1}-${Math.random().toString(36).slice(2, 7)}`,
        level: (s.level === 4 ? 4 : s.level === 3 ? 3 : 2) as 2 | 3 | 4,
        heading: str(s.heading, 140),
        points: (Array.isArray(s.points) ? s.points : []).map((p) => str(p, 220)).filter(Boolean).slice(0, 5),
        why,
      };
    })
    .filter((s) => s.heading);
  if (sections.length < 2) throw new Error("The outline came back too short. Try again.");
  const title = str(parsed.title, 110) || keyword;
  return {
    title,
    description: str(parsed.description, 170),
    slug: slugify(title.replace(/\b20\d{2}\b/g, "")),
    sections,
    ...(Array.isArray(parsed.changes)
      ? { changes: parsed.changes.map((c) => str(c, 240)).filter(Boolean).slice(0, 8) }
      : {}),
  };
}

/* ── Article ──────────────────────────────────────────────────────── */

export function outlineText(o: Outline): string {
  return o.sections
    .map((s) => `${"#".repeat(s.level)} ${s.heading}${s.points.length ? `\n${s.points.map((p) => `  - ${p}`).join("\n")}` : ""}`)
    .join("\n");
}

const STYLE = `Style rules:
- Before the first heading, open with a 2–3 sentence direct answer to the question. No warm-up.
- Short paragraphs (1–3 sentences), active voice; most sentences under 18 words. Write for an 8th–9th grade reader: everyday words over long ones ("make" not "manufacture", "clear" not "transparent").
- Specific beats generic: concrete features, use cases and examples.
- Put each fact's source as an inline markdown link on the claim, e.g. "… rose 40% in 2025 ([Statista](https://…))".
- Link 2–3 BRAND PAGES naturally with descriptive anchor text.
- Tables as markdown pipe tables; pros and cons as bullet lists.
- FAQ: under "## Frequently asked questions", each question as "### Question?" then a 2–3 sentence answer.
- Never write: "In today's fast-paced world", "In conclusion", "delve", "game-changer", "unlock", "elevate", "look no further".`;

export async function writeArticle(input: {
  prompt: string;
  keyword: string;
  format: ContentFormat;
  settings: ContentSettings;
  research: Research;
  language: string;
  outline: Outline;
  mode: "write" | "optimize";
}): Promise<string> {
  const r = input.research;
  const target = targetWords(r, input.format);
  const optimize = input.mode === "optimize" && r.original;
  const prompt = `You are an expert writer. You write pages that ChatGPT and other AI assistants cite, because they answer clearly and can be trusted.

${brief(input)}
${
  optimize
    ? `\nTHE PAGE AS IT IS NOW — rewrite it into the improved version: keep its true facts, product details and voice; apply the plan.\n${clip(r.original!.markdown, 9000)}\n${input.outline.changes?.length ? `\nPLANNED CHANGES:\n${input.outline.changes.map((c) => `- ${c}`).join("\n")}\n` : ""}`
    : ""
}
TITLE (H1, do not repeat it in the body): ${input.outline.title}

OUTLINE (follow it exactly: same headings, same order; "## " for H2, "### " for H3):
${outlineText(input.outline)}

Write the full article in ${input.language} as markdown, about ${target} words.
${STYLE}

${HONESTY}

Output ONLY the markdown body.`;

  const raw = await ask(prompt, 8192, 0.6);
  return cleanMarkdown(raw, input.outline.title);
}

/** One table row for the brand, in the table's own columns. */
export async function brandRow(input: { brand: Research["brand"]; header: string[]; example: string[] }): Promise<string[] | null> {
  const raw = await ask(
    `Fill one row for ${input.brand.name} in this comparison table. Use only the BRAND text; write "—" for anything it does not say. Short cells, same style as the example. No links.

COLUMNS: ${JSON.stringify(input.header)}
EXAMPLE ROW: ${JSON.stringify(input.example)}

BRAND
${input.brand.name}: ${input.brand.sells}. For: ${input.brand.audience}
${input.brand.facts ?? ""}
${clip(input.brand.summary, 2400)}

Respond with ONLY JSON: {"cells":["..."]} with exactly ${input.header.length} strings.`,
    500,
    0.1,
  );
  const json = raw.match(/\{[\s\S]*\}/);
  const cells = json ? (JSON.parse(json[0]) as { cells?: unknown }).cells : null;
  return Array.isArray(cells) && cells.every((c) => typeof c === "string") ? cells : null;
}

/* A model sometimes copies the brief's "source: URL" instead of writing a
   link. Turn those into proper links named after the site. */
function linkSources(md: string): string {
  const name = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return "source";
    }
  };
  return md
    .replace(/\[(?:source|Source|SOURCE):\s*(https?:\/\/[^\]\s]+)\]/g, (_m, u: string) => `([${name(u)}](${u}))`)
    .replace(/\((?:source|Source):\s*(https?:\/\/[^)\s]+)\)/g, (_m, u: string) => `([${name(u)}](${u}))`)
    .replace(/—\s*URL:\s*(https?:\/\/[^\s)]+)/g, (_m, raw: string) => {
      /* a sentence's full stop is not part of the address */
      const u = raw.replace(/[.,;:]+$/, "");
      return `([${name(u)}](${u}))${raw.slice(u.length)}`;
    });
}

/* Model output → clean body: no code fences, no repeated H1. */
export function cleanMarkdown(raw: string, title?: string): string {
  /* the editor has no code blocks: a stray fence shows up as text */
  let md = linkSources(raw.trim()).replace(/```(?:markdown|md|txt|text)?/gi, "").trim();
  const lines = md.split("\n");
  if (/^#\s/.test(lines[0] ?? "")) {
    const h1 = lines[0].replace(/^#\s+/, "").trim().toLowerCase();
    if (!title || h1 === title.toLowerCase() || lines.length > 1) md = lines.slice(1).join("\n").trim();
  }
  return md.replace(/\n{3,}/g, "\n\n");
}

/* ── Edits ────────────────────────────────────────────────────────── */

export async function reviseText(input: {
  prompt: string;
  keyword: string;
  format: ContentFormat;
  settings: ContentSettings;
  research: Research;
  language: string;
  /** the markdown being edited (one section, or the whole body) */
  text: string;
  scope: "section" | "article";
  instruction: string;
  title?: string;
}): Promise<string> {
  const prompt = `You are editing ${input.scope === "section" ? "one section of" : ""} a web page written to win this question in ChatGPT.

${brief(input)}

INSTRUCTION: ${input.instruction}

Rules:
- Return the revised ${input.scope === "section" ? "section" : "article body"} only, as markdown, in ${input.language}.
- Keep the headings and structure unless the instruction asks to change them.${input.scope === "section" ? " Keep the section's own heading line first." : ""}
- Keep every true fact and every source link that is still relevant.
${STYLE}

${HONESTY}

${input.scope === "section" ? "SECTION" : "ARTICLE BODY"} TO REVISE:
${input.text}`;

  const raw = await ask(prompt, input.scope === "section" ? 3000 : 8192, 0.5);
  return cleanMarkdown(raw, input.title);
}

/* ── Auto-Optimize (RadarKit's "suggested changes") ──────────────────
   The article goes in as numbered blocks; the model returns small edits
   to individual blocks that add what the cited pages cover and this page
   misses (terms, entities, topics). Each comes back with the original, so
   the person can deny any of them before applying. */

export interface BlockEdit {
  i: number;
  original: string;
  suggested: string;
  /** what the edit adds, for the label ("+ merino wool", "Entity: B Corp") */
  adds: string[];
}

export async function suggestOptimizations(input: {
  prompt: string;
  blocks: string[];
  missingTerms: string[];
  missingEntities: string[];
  missingTopics: string[];
  research: Research;
}): Promise<BlockEdit[]> {
  const numbered = input.blocks.map((b, i) => `[${i}] ${b}`).join("\n\n");
  const prompt = `You improve a web page so AI assistants cite it for the question "${input.prompt}". Make small, natural edits to individual blocks so the page covers what the pages ChatGPT cites cover.

Add these where they genuinely fit (never stuff, never force all of them):
- Terms: ${input.missingTerms.slice(0, 20).join(", ") || "(none)"}
- Entities: ${input.missingEntities.slice(0, 12).join(", ") || "(none)"}
- Topics: ${input.missingTopics.slice(0, 6).join(", ") || "(none)"}

Rules:
- Edit at most 10 blocks. Prefer paragraphs and headings; keep each block's markdown form (a heading stays a heading, a list stays a list, a table stays a table).
- "suggested" is the SAME block [i] with a few words added or swapped: keep every sentence, fact and link of that block. Never move text between blocks.
- Only add a term or entity where it helps a buyer asking "${input.prompt}". Skip trivia (company history, founders, head offices) and words that would read as stuffing.
- Added words read naturally: normal sentence case (lower case unless a proper name), correct grammar.
- Never invent numbers, prices, features or claims about ${input.research.brand.name}.
- "adds" lists what the edit adds (the terms/entities/topics used).

ARTICLE BLOCKS:
${numbered}

Respond with ONLY JSON: {"edits":[{"i":0,"suggested":"...","adds":["..."]}]}`;
  const raw = await ask(prompt, 6000, 0.4);
  const json = raw.match(/\{[\s\S]*\}/);
  if (!json) return [];
  const parsed = JSON.parse(json[0]) as { edits?: unknown };
  const out: BlockEdit[] = [];
  for (const e of Array.isArray(parsed.edits) ? parsed.edits : []) {
    const o = (e ?? {}) as Record<string, unknown>;
    const i = typeof o.i === "number" ? o.i : -1;
    const suggested = typeof o.suggested === "string" ? cleanMarkdown(o.suggested) : "";
    if (i < 0 || i >= input.blocks.length || !suggested || suggested === input.blocks[i]) continue;
    /* a heading must stay a heading, a table a table */
    const kind = (b: string) => (/^#{1,6}\s/.test(b) ? "h" : /^\s*\|/.test(b) ? "t" : /^\s*([-*+]|\d+[.)])\s/.test(b) ? "l" : "p");
    if (kind(suggested) !== kind(input.blocks[i])) continue;
    if (!smallEdit(input.blocks[i], suggested)) continue;
    if (out.some((x) => x.i === i)) continue;
    out.push({
      i,
      original: input.blocks[i],
      suggested,
      adds: (Array.isArray(o.adds) ? o.adds : []).map((a) => String(a).slice(0, 60)).filter(Boolean).slice(0, 4),
    });
    if (out.length >= 10) break;
  }
  return out;
}

/* A suggestion must be the same block, lightly edited: most of its words
   stay, every link stays, and it doesn't balloon. The model sometimes
   answers with a neighbouring block's text; that would delete this one. */
function smallEdit(original: string, suggested: string): boolean {
  const before = new Set(contentWords(original));
  const after = new Set(contentWords(suggested));
  if (before.size >= 4) {
    const kept = [...before].filter((w) => after.has(w)).length / before.size;
    if (kept < 0.75) return false;
  }
  const links = original.match(/\]\((https?:\/\/[^)\s]+)\)/g) ?? [];
  if (links.some((l) => !suggested.includes(l))) return false;
  return suggested.length <= original.length * 1.7 + 120;
}

/* ── Internal links ───────────────────────────────────────────────────
   Phrases already in the article become links to the brand's own pages.
   The anchor must be an exact phrase from that block, so nothing is
   rewritten; the person keeps or denies each. */

export interface LinkEdit {
  i: number;
  anchor: string;
  url: string;
  title: string;
}

export async function suggestLinks(input: { blocks: string[]; pages: { url: string; title: string }[] }): Promise<LinkEdit[]> {
  if (!input.pages.length) return [];
  const numbered = input.blocks.map((b, i) => `[${i}] ${b}`).join("\n\n");
  const prompt = `Suggest internal links for this article. Each link turns an EXACT phrase (2–6 words) already in a paragraph into a link to one of the site's pages, where a reader would really want that page.

SITE PAGES:
${input.pages.map((p) => `- ${p.title}: ${p.url}`).join("\n")}

Rules: 2 to 5 links; never inside a heading; never a phrase that is already a link; each page at most once; the anchor must appear exactly in that block.

ARTICLE BLOCKS:
${numbered}

Respond with ONLY JSON: {"links":[{"i":0,"anchor":"...","url":"..."}]}`;
  const raw = await ask(prompt, 1500, 0.2);
  const json = raw.match(/\{[\s\S]*\}/);
  if (!json) return [];
  const parsed = JSON.parse(json[0]) as { links?: unknown };
  const out: LinkEdit[] = [];
  for (const l of Array.isArray(parsed.links) ? parsed.links : []) {
    const o = (l ?? {}) as Record<string, unknown>;
    const i = typeof o.i === "number" ? o.i : -1;
    const anchor = typeof o.anchor === "string" ? o.anchor.trim() : "";
    const page = input.pages.find((p) => p.url === o.url);
    const block = input.blocks[i];
    if (!block || !page || anchor.length < 3 || /^#{1,6}\s/.test(block)) continue;
    const at = block.indexOf(anchor);
    if (at < 0) continue;
    /* not inside an existing link */
    const before = block.slice(0, at);
    if ((before.match(/\[/g) ?? []).length > (before.match(/\]/g) ?? []).length) continue;
    if (out.some((x) => x.url === page.url || (x.i === i && x.anchor === anchor))) continue;
    out.push({ i, anchor, url: page.url, title: page.title });
    if (out.length >= 5) break;
  }
  return out;
}

/** "Improve" on selected text: returns the replacement text only. */
export async function reviseSelection(input: { text: string; instruction: string; prompt: string; research: Research }): Promise<string> {
  const prompt = `Rewrite the SELECTED TEXT from a web page that should win "${input.prompt}" in ChatGPT.
INSTRUCTION: ${input.instruction}
Rules: return only the replacement text in the same language and markdown style (inline marks and links kept); same meaning unless asked; never invent numbers or claims about ${input.research.brand.name}; no quotes around it.

SELECTED TEXT:
${input.text}`;
  const raw = await ask(prompt, 1500, 0.4);
  return raw.trim().replace(/^```(?:markdown|md)?\s*\n?/i, "").replace(/\n?```$/i, "").replace(/^"|"$/g, "").trim();
}
