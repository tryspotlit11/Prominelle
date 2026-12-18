/* ── Improve a page you already have (18 Dec, step 4) ─────────────────
   Peec's content optimizer, made small: read the page, then suggest a
   handful of exact edits so it answers the lost question.
     blue   (rewrite)     ready to paste: "replace this with this"
     orange (needs_fact)  we need one fact from you first; asked once and
                          saved to your facts, so the next draft knows it
   We never invent numbers, customers or features: anything we don't know
   becomes an orange card. Without AI (no key, model down) the same four
   structural edits are written from templates. */

import * as cheerio from "cheerio";
import { ungroundedQuery } from "@/lib/gemini";
import { safeFetch } from "@/lib/net-guard";
import type { BrandFacts, Move, PageEdit } from "./types";

export interface PageOutline {
  url: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  headings: string[];
  text: string;
  updated: boolean;
}

export async function readOutline(url: string): Promise<PageOutline | null> {
  try {
    const res = await safeFetch(url, { timeoutMs: 10_000, maxBytes: 2_000_000 });
    if (!res.ok) return null;
    const $ = cheerio.load(res.body);
    $("script, style, noscript, svg, nav, footer, header").remove();
    const squash = (s: string) => s.replace(/\s+/g, " ").trim();
    const h1 = squash($("h1").first().text());
    const intro = $("main p, article p, p")
      .toArray()
      .map((p) => squash($(p).text()))
      .filter((t) => t.length > 60)
      .slice(0, 2)
      .join(" ");
    const text = squash($("main").text() || $("article").text() || $("body").text());
    return {
      url: res.finalUrl || url,
      title: squash($("title").first().text()),
      h1,
      description: squash($('meta[name="description"]').attr("content") || ""),
      intro: intro.slice(0, 700),
      headings: $("h2, h3").toArray().map((h) => squash($(h).text())).filter(Boolean).slice(0, 14),
      text: text.slice(0, 6000),
      updated: /last updated|updated on|updated:/i.test(text),
    };
  } catch {
    return null;
  }
}

function factsText(brand: string, f: BrandFacts): string {
  return [
    f.what && `What it is: ${f.what}`,
    f.who && `Who it's for: ${f.who}`,
    f.price && `Price: ${f.price}`,
    f.plans && `Plans: ${f.plans}`,
    f.freePlan && `Free plan / trial: ${f.freePlan}`,
    f.integrations && `Integrations: ${f.integrations}`,
    f.differentiators.length ? `Why pick it: ${f.differentiators.join("; ")}` : "",
    f.proof && `Proof: ${f.proof}`,
    f.notes && `Other facts:\n${f.notes}`,
  ]
    .filter(Boolean)
    .join("\n") || `(no facts saved for ${brand} yet)`;
}

const id = (i: number, where: string) => `e${i}-${where.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24)}`;

/** The four structural edits, without AI. */
function templateEdits(o: PageOutline, question: string, brand: string, f: BrandFacts, rivals: string[]): PageEdit[] {
  const month = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const edits: PageEdit[] = [
    {
      id: id(0, "h1"),
      kind: "rewrite",
      where: "Title (H1)",
      now: o.h1,
      text: question.charAt(0).toUpperCase() + question.slice(1).replace(/\?*$/, "?"),
      why: "ChatGPT matches pages to questions by their heading. Say the question in the buyer's words.",
    },
    f.what
      ? {
          id: id(1, "intro"),
          kind: "rewrite",
          where: "First paragraph",
          now: o.intro.slice(0, 240),
          text: `${f.what}${f.who ? ` It's built for ${f.who}.` : ""}${rivals.length ? ` Compared with ${rivals.slice(0, 2).join(" and ")}, ${brand} ${f.differentiators[0] ? f.differentiators[0].replace(/^./, (c) => c.toLowerCase()) : "[what you do better]"}.` : ""}`,
          why: "Answer the question in the first 2–3 sentences and name your product in them: that's the part AI quotes.",
        }
      : {
          id: id(1, "intro"),
          kind: "needs_fact",
          where: "First paragraph",
          now: o.intro.slice(0, 240),
          text: `[One sentence: what ${brand} is and who it's for.]`,
          ask: `In one sentence, what is ${brand} and who is it for?`,
          why: "The first lines must answer the question with your name in them.",
        },
    {
      id: id(2, "proof"),
      kind: "needs_fact",
      where: "After the first paragraph",
      now: "",
      text: "[One checkable proof: a customer, a number, a result.]",
      ask: `What is one checkable proof for ${brand}? (a named customer, a number, a result)`,
      why: "AI prefers pages with a specific, checkable fact over general claims.",
    },
  ];
  if (!o.updated)
    edits.push({ id: id(3, "updated"), kind: "rewrite", where: "Under the title", now: "", text: `Last updated: ${month}`, why: "A visible date tells AI the page is current." });
  return edits;
}

interface Raw {
  edits?: { kind?: string; where?: string; now?: string; text?: string; why?: string; ask?: string }[];
}

/** Up to 6 edits for the page, AI first, templates as the fallback. */
export async function suggestEdits(m: Move, brand: string, f: BrandFacts): Promise<{ edits: PageEdit[]; outline: PageOutline | null; by: "ai" | "template" }> {
  const url = m.evidence.page?.url ?? `https://${m.domain}/`;
  const question = m.evidence.targets[0]?.question ?? "";
  const rivals = m.evidence.rivals.map((r) => r.name);
  const o = await readOutline(url);
  if (!o) return { edits: [], outline: null, by: "template" };
  try {
    const raw = await ungroundedQuery(
      `You improve an existing web page so ChatGPT can quote it as the answer to a buyer's question.

BRAND: ${brand} (${m.domain})
QUESTION THE PAGE SHOULD ANSWER: "${question}"
BRANDS CHATGPT NAMES INSTEAD: ${rivals.join(", ") || "none"}

FACTS (the only facts you may use; never invent numbers, customers, prices or features):
<<<
${factsText(brand, f)}
>>>

THE PAGE (${o.url}):
Title: ${o.title}
H1: ${o.h1}
Meta description: ${o.description}
First paragraph: ${o.intro}
Headings: ${o.headings.join(" | ")}
Text (start): ${o.text.slice(0, 3500)}

TASK: suggest 3 to 6 small, exact edits, most important first:
- H1 close to the question; first 2–3 sentences answer it directly and name ${brand}; replace "we/our tool" with "${brand}" where the page states its key fact; one short FAQ entry that asks the question; a "Last updated" line if missing.
- kind "rewrite" when the FACTS are enough. "now" = the exact current text to replace (copied from the page) or "" for an addition. "text" = the new text, ready to paste.
- kind "needs_fact" when the edit needs a fact you don't have. "ask" = one short question for the founder. "text" = the new text with a [placeholder] for the missing fact.
- "where" = where on the page (2–4 words). "why" = one plain sentence.
- Keep the page's tone. No hype, no fake stats. Never call ${brand} "the best" (or "#1", "leading", "top"), even when the question says "best": say what it does and for whom, so the page earns the answer.
- Today is ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}: use exactly this date in any "Last updated" line.

Return ONLY JSON: {"edits":[{"kind":"rewrite|needs_fact","where":"","now":"","text":"","why":"","ask":""}]}`,
      { maxTokens: 2000, temperature: 0.2, timeoutMs: 45_000, maxAttempts: 2 },
    );
    const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Raw;
    const edits: PageEdit[] = [];
    for (const [i, e] of (parsed.edits ?? []).entries()) {
      /* the model sometimes writes an old date: a "Last updated" line always says today */
      const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      const text = String(e.text ?? "")
        .trim()
        .slice(0, 900)
        .replace(/(last updated:?\s*)([A-Z][a-z]+\.? \d{1,2},? \d{4}|\d{4}-\d{2}-\d{2}|[A-Z][a-z]+ \d{4})/gi, `$1${today}`);
      const where = String(e.where ?? "").trim().slice(0, 40) || "Page";
      if (!text) continue;
      const needs = e.kind === "needs_fact" || /\[[^\]]+\]/.test(text);
      edits.push({
        id: id(i, where),
        kind: needs ? "needs_fact" : "rewrite",
        where,
        /* a date line is an addition, never a replacement of real copy */
        now: /^last updated/i.test(text) ? "" : String(e.now ?? "").trim().slice(0, 600),
        text,
        why: String(e.why ?? "").trim().slice(0, 200),
        ...(needs ? { ask: String(e.ask ?? "").trim().slice(0, 200) || `What should go in “${text.match(/\[([^\]]+)\]/)?.[1] ?? "the placeholder"}”?` } : {}),
      });
      if (edits.length >= 6) break;
    }
    if (edits.length) return { edits, outline: o, by: "ai" };
  } catch (err) {
    console.error("[moves/improve] AI edits failed, using templates:", err);
  }
  return { edits: templateEdits(o, question, brand, f, rivals), outline: o, by: "template" };
}

/** The accepted edits as one work order for Cursor / Claude Code / a CMS. */
export function editsWorkOrder(url: string, edits: PageEdit[]): string {
  const ready = edits.filter((e) => e.kind === "rewrite" || e.answer);
  if (!ready.length) return "";
  const lines = ready.map((e, i) => {
    const text = e.kind === "needs_fact" && e.answer ? e.text.replace(/\[[^\]]+\]/, e.answer) : e.text;
    return e.now
      ? `${i + 1}. ${e.where}: replace\n   "${e.now}"\n   with\n   "${text}"`
      : `${i + 1}. ${e.where}: add\n   "${text}"`;
  });
  return `Edit the page ${url}. Make only these changes, keep the design, and keep all text in the HTML the server sends (not only via JavaScript):\n\n${lines.join("\n\n")}\n\nShow me the diff before applying.`;
}
