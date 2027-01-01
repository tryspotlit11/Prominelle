/* Keyword ideas from the search boxes themselves. Real searches, in the
   engine's own order, without a volume: nobody gives volumes away. */

import { pool, ToolInputError } from "./http";
import type { Block, ToolResult } from "./types";

type Engine = "google" | "youtube" | "amazon" | "bing";
const AGENT = "Mozilla/5.0 (compatible; Prominelle/1.0)";

const COUNTRY: Record<string, string> = { "United States": "US", "United Kingdom": "GB", Canada: "CA", Australia: "AU", India: "IN", Pakistan: "PK", Germany: "DE", France: "FR", Spain: "ES", Italy: "IT", Netherlands: "NL", Brazil: "BR", Mexico: "MX", "United Arab Emirates": "AE", Singapore: "SG" };
const LANG: Record<string, string> = { DE: "de", FR: "fr", ES: "es", IT: "it", NL: "nl", BR: "pt", MX: "es" };
export const COUNTRIES = Object.keys(COUNTRY);

async function ask(engine: Engine, q: string, cc: string): Promise<string[] | null> {
  const lang = LANG[cc] ?? "en";
  const e = encodeURIComponent(q);
  const url =
    engine === "amazon"
      ? `https://completion.amazon.com/api/2017/suggestions?mid=ATVPDKIKX0DER&alias=aps&prefix=${e}`
      : engine === "bing"
        ? `https://www.bing.com/osjson.aspx?query=${e}&mkt=${lang}-${cc}`
        : `https://suggestqueries.google.com/complete/search?client=firefox&ie=UTF-8&oe=UTF-8&hl=${lang}&gl=${cc.toLowerCase()}${engine === "youtube" ? "&ds=yt" : ""}&q=${e}`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const d = JSON.parse(await res.text());
    const list: unknown[] = engine === "amazon" ? (d.suggestions ?? []).map((s: { value?: string }) => s.value) : Array.isArray(d?.[1]) ? d[1] : [];
    return list.filter((s): s is string => typeof s === "string").map((s) => s.toLowerCase().trim());
  } catch {
    return null;
  }
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const ASKS = ["how", "what", "why", "when", "where", "which", "who", "can", "is", "are", "does", "should"];
const LINKS = ["for", "with", "without", "near", "to", "vs", "or", "like"];
const BUY = /\b(best|top|cheap|cheapest|price|prices|pricing|cost|buy|deal|discount|coupon|review|reviews|vs|alternative|alternatives|software|tool|tools|app|service|services|agency|company|companies|near me)\b/;
const QUESTION = new RegExp(`^(${ASKS.join("|")}|do|will|did)\\b|\\?$`);

async function gather(engine: Engine, seed: string, cc: string, prompts: string[]): Promise<string[]> {
  const got = await pool(prompts, 8, (p) => ask(engine, p, cc));
  if (got.every((g) => g === null)) throw new ToolInputError("The search engine did not answer. Try again in a minute.");
  /* keep what shares a word with the seed: search boxes wander off topic */
  const core = seed.split(/\s+/).filter((w) => w.length > 2).map((w) => w.replace(/(ies|es|s)$/, ""));
  const need = Math.max(1, Math.ceil(core.length / 2));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of got.flatMap((g) => g ?? [])) {
    if (seen.has(s) || s === seed || (core.length && core.filter((c) => s.includes(c)).length < need)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

const seedOf = (v: Record<string, string>) => {
  const s = (v.keyword ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  if (s.length < 2) throw new ToolInputError("Enter a word or short phrase first.");
  if (s.split(" ").length > 8) throw new ToolInputError("Use up to 8 words. Short phrases give more ideas.");
  return s;
};

const table = (title: string, list: string[], file: string, note?: string): Block[] =>
  list.length ? [{ kind: "table", title: `${title} (${list.length})`, note, columns: ["Keyword", "Words"], rows: list.map((k) => [k, String(k.split(/\s+/).length)]), csv: `${file}.csv` }] : [];

function tool(engine: Engine, label: string) {
  return async (v: Record<string, string>): Promise<ToolResult> => {
    const seed = seedOf(v);
    const cc = COUNTRY[v.country ?? ""] ?? "US";
    const all = await gather(engine, seed, cc, [seed, `${seed} `, ...LETTERS.map((l) => `${seed} ${l}`), ...(engine === "amazon" ? LINKS.slice(0, 4).map((l) => `${seed} ${l} `) : [...ASKS.slice(0, 7).map((a) => `${a} ${seed}`), ...LINKS.map((l) => `${seed} ${l} `), `best ${seed}`])]);
    if (!all.length) throw new ToolInputError(`${label} has no suggestions for "${seed}". Try a shorter or more common phrase.`);
    const questions = all.filter((k) => QUESTION.test(k));
    /* the visitor's own word doesn't count: "accounting software" is in every row */
    const extra = (k: string) => k.replace(seed, " ").replace(/\bbest (practices?|time|way|ways)\b/g, " ");
    const buying = engine === "amazon" ? [] : all.filter((k) => !QUESTION.test(k) && !/\b(jobs?|salary|meaning|definition|course|courses)\b/.test(k) && BUY.test(extra(k)));
    const rest = all.filter((k) => !questions.includes(k) && !buying.includes(k));
    return {
      headline: `${all.length} keyword ideas for "${seed}"`,
      sub: `Read live from ${label}'s own suggestions.`,
      stats: engine === "amazon" ? undefined : [{ label: "Questions", value: String(questions.length) }, { label: "Buying words", value: String(buying.length) }, { label: "Other ideas", value: String(rest.length) }],
      blocks: [
        ...table("People who may buy", buying, `${seed}-buying`, "They compare, ask for a price or look for the best."),
        ...table("Questions", questions, `${seed}-questions`, "Good subjects for articles and FAQs."),
        ...table(engine === "amazon" ? "Shopping searches" : "More ideas", rest, `${seed}-ideas`),
      ],
    };
  };
}

export const googleKeywords = tool("google", "Google");
export const youtubeKeywords = tool("youtube", "YouTube");
export const amazonKeywords = tool("amazon", "Amazon");
export const bingKeywords = tool("bing", "Bing");

export async function questionFinder(v: Record<string, string>): Promise<ToolResult> {
  const seed = seedOf(v);
  const cc = COUNTRY[v.country ?? ""] ?? "US";
  const words = [...ASKS, "do", "will"];
  const all = (await gather("google", seed, cc, words.flatMap((a) => [`${a} ${seed}`, `${seed} ${a}`]))).filter((k) => new RegExp(`\\b(${words.join("|")})\\b`).test(k));
  if (!all.length) throw new ToolInputError(`Google has no question suggestions for "${seed}". Try a shorter phrase.`);
  const used = new Set<string>();
  const blocks = ASKS.flatMap((a) => {
    const list = all.filter((k) => !used.has(k) && new RegExp(`\\b${a}\\b`).test(k));
    list.forEach((k) => used.add(k));
    return list.length ? [{ kind: "list" as const, title: `${a[0].toUpperCase()}${a.slice(1)} (${list.length})`, items: list }] : [];
  });
  return { headline: `${used.size} questions about "${seed}"`, sub: "From what people type into Google.", blocks };
}
