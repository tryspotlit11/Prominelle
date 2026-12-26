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
  /** The first two real paragraphs, each exactly as on the page. */
  paragraphs: string[];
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
    const paragraphs = $("main p, article p, p")
      .toArray()
      .map((p) => squash($(p).text()))
      .filter((t) => t.length > 60)
      .slice(0, 2);
    const text = squash($("main").text() || $("article").text() || $("body").text());
    return {
      url: res.finalUrl || url,
      title: squash($("title").first().text()),
      h1,
      description: squash($('meta[name="description"]').attr("content") || ""),
      intro: (paragraphs[0] ?? "").slice(0, 700),
      paragraphs,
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

/* The rules the model sometimes breaks, kept in code (20 Dec): a heading
   never gains "best", and no sentence calls the brand the best. */
const BOAST = /\b(best|top|leading|#1|number one)\b/i;
export function breaksRules(e: { where: string; now: string; text: string }, brand: string): boolean {
  const heading = /\bh1\b|title|heading/i.test(e.where);
  /* "Acme: X for Y and Z" is stuffed with search phrases, not a heading */
  if (heading && (e.text.length > 70 || new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:|–-]`, "i").test(e.text))) return true;
  if (heading && BOAST.test(e.text) && !BOAST.test(e.now)) return true;
  const name = brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${name}\\b (is|as|remains) (one of )?the (best|top|leading|#1|number one)\\b`, "i").test(e.text);
}

const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9$€£%.]+/g, " ").trim();

/** An edit must be true and placeable: it replaces text that is really on
    the page, brings no number from nowhere, and never slips another brand
    into a sentence that reports who was named (that sentence is data). */
export function unsafeEdit(e: { now: string; text: string }, page: string, facts: string, rivals: string[]): boolean {
  if (e.now && !flat(page).includes(flat(e.now))) return true;
  /* a rewrite of one sentence or paragraph, never a whole block of the page */
  if (e.now.length > 420) return true;
  const known = flat(`${page} ${facts}`);
  const numbers = (t: string) => (t.match(/\d[\d,.]*\d|\d/g) ?? []).map((n) => n.replace(/,/g, ""));
  const nums = numbers(e.text.replace(/last updated[^\n]*/gi, ""));
  /* a finding on the page is never edited away */
  if (numbers(e.now).some((n) => !nums.includes(n))) return true;
  if (nums.some((n) => !known.replace(/,/g, "").includes(n))) return true;
  const inNow = rivals.filter((r) => e.now.toLowerCase().includes(r.toLowerCase()));
  if (inNow.some((r) => !e.text.toLowerCase().includes(r.toLowerCase()))) return true;
  return inNow.length > 0 && rivals.some((r) => !inNow.includes(r) && e.text.toLowerCase().includes(r.toLowerCase()));
}

const updatedEdit = (i: number): PageEdit => ({
  id: id(i, "updated"),
  kind: "rewrite",
  where: "Under the title",
  now: "",
  text: `Last updated: ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}`,
  why: "A visible date shows buyers and AI the page is current.",
});

/** The structural edits, without AI. */
function templateEdits(o: PageOutline, question: string, brand: string, f: BrandFacts, rivals: string[]): PageEdit[] {
  const edits: PageEdit[] = [
    f.what
      ? {
          id: id(1, "intro"),
          kind: "rewrite",
          where: "Before the first paragraph",
          now: "",
          text: `${f.what}${f.who ? ` It's built for ${f.who}.` : ""}${f.price ? ` Price: ${f.price}.` : ""}`,
          why: "Answer the question in the first 2–3 sentences and name your product in them: that's the part AI quotes.",
        }
      : {
          id: id(1, "intro"),
          kind: "needs_fact",
          where: "Before the first paragraph",
          now: "",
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
  if (f.what)
    edits.push({
      id: id(4, "faq"),
      kind: "rewrite",
      where: "FAQ",
      now: "",
      text: `${question.charAt(0).toUpperCase() + question.slice(1).replace(/\?*$/, "?")} ${f.what}${f.price ? ` Price: ${f.price}.` : ""}`,
      why: "The buyer's exact question, answered in two lines, is easy for AI to quote.",
    });
  if (!o.updated) edits.push(updatedEdit(3));
  return edits;
}

interface Raw {
  edits?: { kind?: string; where?: string; now?: string; text?: string; why?: string; ask?: string }[];
}

/** Up to 6 edits for the page, AI first, templates as the fallback. */
export async function suggestEdits(m: Move, brand: string, f: BrandFacts): Promise<{ edits: PageEdit[]; outline: PageOutline | null; by: "ai" | "template" }> {
  const url = m.evidence.page?.url ?? `https://${m.domain}/`;
  const questions = m.evidence.targets.map((t) => t.question);
  const question = questions[0] ?? "";
  const rivals = m.evidence.rivals.map((r) => r.name);
  const o = await readOutline(url);
  if (!o) return { edits: [], outline: null, by: "template" };
  try {
    const raw = await ungroundedQuery(
      `You improve an existing web page so ChatGPT can quote it as the answer to buyers' questions.

BRAND: ${brand} (${m.domain})
QUESTIONS THE PAGE SHOULD ANSWER (all of them, with one set of edits):
${questions.map((x) => `- "${x}"`).join("\n")}
BRANDS CHATGPT NAMES INSTEAD: ${rivals.join(", ") || "none"}

FACTS (the only facts you may use; never invent numbers, customers, prices or features):
<<<
${factsText(brand, f)}
>>>

THE PAGE (${o.url}):
Title: ${o.title}
H1: ${o.h1}
Meta description: ${o.description}
Opening paragraphs, one per line:
${o.paragraphs.map((p) => `- ${p}`).join("\n")}
Headings: ${o.headings.join(" | ")}
Text (start): ${o.text.slice(0, 3500)}

TASK: suggest 2 to 6 small, exact edits a careful human editor would be proud of, most important first.
- OPENING: if the first two sentences don't answer the main question with ${brand} named, ADD one or two plain sentences before them ("now": ""). Write for the buyer: what ${brand} is, who it suits, the price. No list of rivals.
- FAQ: for each question the page doesn't answer yet, ONE separate edit ("where": "FAQ", "now": ""): line 1 is the question the way a person would ask it, ending in "?"; line 2 is an honest 2-sentence answer. Answers must differ. For "which is best" questions, say what to look for, then who ${brand} suits.
  A search phrase ("AI tracker for small teams") becomes a real question ("Which AI tracker suits a small team?").
- CLARITY: where the page states its key fact with "we" or "our tool", a "rewrite" that says "${brand}".
- H1: leave it alone unless it says nothing about the topic. Then at most 8 plain words. Never a search phrase, never "${brand}: …".
- A "rewrite" changes one sentence or paragraph. To say something new, ADD it; never replace a paragraph that says something else.
- KEEP every finding, number, date and list of names already on the page exactly as it is. Never add a brand to a sentence that reports results.
- kind "rewrite" when the FACTS are enough. "now" = the exact current text, copied from the page, or "" for an addition. kind "needs_fact" when the edit needs a fact you don't have: "ask" = one short question for the founder, "text" has a [placeholder].
- "text" is what visitors read: plain text, no markdown, no "Title:" labels. "where" = where on the page (2–4 words). "why" = one plain sentence for the founder about the buyer, not about these instructions.
- No hype, no fake stats. Never call ${brand} "the best", "#1", "leading" or "top". Don't write a "Last updated" line (we add it).

Return ONLY JSON: {"edits":[{"kind":"rewrite|needs_fact","where":"","now":"","text":"","why":"","ask":""}]}`,
      { maxTokens: 3000, temperature: 0.2, timeoutMs: 45_000, maxAttempts: 2 },
    );
    const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Raw;
    const edits: PageEdit[] = [];
    const whole = [o.title, o.h1, o.description, ...o.paragraphs, ...o.headings, o.text].join(" ");
    for (const [i, e] of (parsed.edits ?? []).entries()) {
      const where = String(e.where ?? "").trim().slice(0, 40) || "Page";
      let text = String(e.text ?? "").trim().slice(0, 900);
      /* an FAQ entry's first line is a question */
      if (/faq/i.test(where) && text.includes("\n")) text = text.replace(/^([^\n?]+?)[.:]?\n/, "$1?\n");
      if (!text || breaksRules({ where, now: String(e.now ?? ""), text }, brand)) continue;
      if (/last updated/i.test(text) || unsafeEdit({ now: String(e.now ?? ""), text }, whole, factsText(brand, f), rivals)) continue;
      const needs = e.kind === "needs_fact" || /\[[^\]]+\]/.test(text);
      edits.push({
        id: id(i, where),
        kind: needs ? "needs_fact" : "rewrite",
        where,
        now: String(e.now ?? "").trim().slice(0, 600),
        text,
        why: String(e.why ?? "").trim().slice(0, 200),
        ...(needs ? { ask: String(e.ask ?? "").trim().slice(0, 200) || `What should go in “${text.match(/\[([^\]]+)\]/)?.[1] ?? "the placeholder"}”?` } : {}),
      });
      if (edits.length >= 6) break;
    }
    if (edits.length) return { edits: o.updated ? edits : [...edits, updatedEdit(3)], outline: o, by: "ai" };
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
