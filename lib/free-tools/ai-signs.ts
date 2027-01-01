/* AI content detector. Counts writing habits that are common in text from AI
   apps and shows each one. It gives no "x% AI", because nobody can prove that
   from the text alone. Everything is counted here; no model is asked. */

import { ToolInputError, loadPage } from "./http";
import { readFacts } from "./page";
import { sentencesOf, wordsOf } from "./text";
import type { CheckItem, ToolResult } from "./types";

const PHRASES = [
  "in today's fast-paced", "in today's digital", "in the ever-evolving", "ever-evolving", "ever-changing landscape", "in the realm of", "in the world of", "navigate the complexities", "navigating the complexities", "it's important to note", "it is important to note", "it's worth noting", "it is worth noting", "delve into", "delves into", "dive into", "dive deep", "deep dive", "unlock the power", "unlock the full potential", "unlock the potential", "harness the power", "game-changer", "game changer", "a testament to", "rich tapestry", "tapestry of", "plays a crucial role", "plays a vital role", "play a crucial role", "play a pivotal role", "plays a pivotal role", "at the forefront", "cutting-edge", "seamlessly integrate", "seamless integration", "seamlessly", "elevate your", "empower you", "empowers you", "empowering", "streamline your", "take your business to the next level", "to the next level", "look no further", "whether you're a", "whether you are a", "in conclusion", "in summary", "furthermore", "moreover", "additionally", "when it comes to", "not only", "stands out as", "fostering", "underscores the", "underscore the", "multifaceted", "holistic approach", "a myriad of", "myriad of", "plethora of", "treasure trove", "embark on", "embarking on", "leverage", "robust", "comprehensive guide", "bustling", "ensuring that", "the key takeaway", "let's explore", "serves as a", "invaluable", "transformative", "revolutionize", "revolutionizing",
];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RE = PHRASES.map((p) => [p, new RegExp(`(?<![\\p{L}])${esc(p)}(?![\\p{L}])`, "giu")] as const);
const short = (s: string, n = 130) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function aiSigns(v: Record<string, string>): Promise<ToolResult> {
  const given = v.text.trim();
  let text = given;
  let from = "your text";
  if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(given)) {
    const page = await loadPage(given);
    const f = readFacts(page);
    /* running text only: menus and buttons would spoil the sentence count */
    text = f.paragraphs.filter((p) => wordsOf(p).length >= 8).join("\n");
    from = new URL(page.url).hostname.replace(/^www\./, "") + new URL(page.url).pathname;
  }
  text = text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const words = wordsOf(text).length;
  if (words < 120) throw new ToolInputError(`We need at least 120 words of running text. This has ${words}.`);
  const sentences = sentencesOf(text);
  const len = sentences.map((s) => wordsOf(s).length);
  const mean = len.reduce((a, b) => a + b, 0) / len.length;
  const spread = Math.sqrt(len.reduce((a, b) => a + (b - mean) ** 2, 0) / len.length) / mean;
  const per = (n: number) => (n / words) * 1000;

  const hits = RE.map(([p, re]) => ({ p, n: (text.match(re) ?? []).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const stock = hits.reduce((a, x) => a + x.n, 0);
  const dash = (text.match(/\s?—\s?|\s–\s/g) ?? []).length;
  const three = (text.match(/\b[\p{L}-]+, [\p{L}-]+(?: [\p{L}-]+)?,? and [\p{L}-]+/giu) ?? []);
  const contrast = text.match(/\b(?:it'?s|this is|that'?s|is|are|isn't|aren't)?\s?not (?:just|only|merely|simply)\b[^.!?\n]{3,90}?(?:,|;|—|–|-)?\s?(?:but|it'?s|they'?re)\b/gi) ?? [];
  const starts = new Map<string, number>();
  for (const s of sentences) { const w = wordsOf(s.toLowerCase())[0] ?? ""; if (w) starts.set(w, (starts.get(w) ?? 0) + 1); }
  const [topStart, topN] = [...starts].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
  const exact = (text.match(/\b\d[\d.,%]*\b/g) ?? []).length;
  const me = (text.match(/(?<![\p{L}])(?:I|I'm|I've|my|we tested|we tried|we asked|we found)(?![\p{L}])/gu) ?? []).length;

  const signs: (CheckItem & { p: number })[] = [
    per(stock) >= 8 ? { p: 30, tone: "fail", label: `${stock} stock phrases`, detail: hits.slice(0, 10).map((x) => `${x.p}${x.n > 1 ? ` (${x.n})` : ""}`).join(", "), fix: "Cut them. The sentence nearly always works better without." } : per(stock) >= 3 ? { p: 15, tone: "warn", label: `${stock} stock phrases`, detail: hits.slice(0, 10).map((x) => `${x.p}${x.n > 1 ? ` (${x.n})` : ""}`).join(", "), fix: "Replace them with what you really mean." } : { p: 0, tone: "pass", label: stock ? `Only ${stock} stock phrase${stock > 1 ? "s" : ""}` : "No stock phrases", detail: hits.map((x) => x.p).join(", ") || undefined },
    sentences.length < 8 ? { p: 0, tone: "info", label: "Too few sentences to judge the rhythm" } : spread < 0.38 ? { p: 20, tone: "fail", label: "Sentences are nearly all the same length", detail: `About ${Math.round(mean)} words each.`, fix: "Mix short sentences with long ones. Read it aloud to hear it." } : spread < 0.5 ? { p: 9, tone: "warn", label: "Sentence length changes only a little", detail: `About ${Math.round(mean)} words each.`, fix: "Add a few very short sentences." } : { p: 0, tone: "pass", label: "Sentence length changes naturally", detail: `From ${Math.min(...len)} to ${Math.max(...len)} words.` },
    per(dash) >= 6 ? { p: 12, tone: "warn", label: `${dash} long dashes`, fix: "Use a full stop or a comma for most of them." } : { p: 0, tone: "pass", label: dash ? `${dash} long dash${dash > 1 ? "es" : ""}, nothing unusual` : "No long dashes" },
    per(three.length) >= 8 ? { p: 12, tone: "warn", label: `${three.length} lists of three`, detail: three.slice(0, 3).map((x) => `"${x}"`).join("  "), fix: "Keep the one thing that matters in each." } : { p: 0, tone: "pass", label: three.length ? `${three.length} list${three.length > 1 ? "s" : ""} of three, nothing unusual` : "No lists of three" },
    contrast.length >= 2 ? { p: 10, tone: "warn", label: `"Not just this, but that" ${contrast.length} times`, detail: short((contrast[0] ?? "").trim()), fix: "Say what it is. Leave out what it is not." } : { p: 0, tone: "pass", label: "No \"not just this, but that\" habit" },
    sentences.length >= 8 && topN / sentences.length > 0.3 ? { p: 6, tone: "warn", label: `${topN} of ${sentences.length} sentences start with "${topStart}"`, fix: "Change some of the openings." } : { p: 0, tone: "pass", label: "Sentences start in different ways" },
    !exact && !me ? { p: 10, tone: "warn", label: "No numbers and no first-hand words", fix: "Add what only you know: a price, a date, a test, a mistake, a customer." } : { p: 0, tone: "pass", label: "It has details of its own", detail: [exact && `${exact} numbers`, me && `${me} first-hand words such as "I" or "we tested"`].filter(Boolean).join(", ") },
  ];
  const points = signs.reduce((a, s) => a + s.p, 0);
  const level = points >= 45 ? "Many" : points >= 20 ? "Some" : "Few";
  const marked = sentences.map((s) => ({ s, n: RE.reduce((a, [, re]) => a + (s.match(re) ?? []).length, 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 12);
  const order = { fail: 0, warn: 1, pass: 2, info: 3 };
  return {
    headline: `${level} signs of AI writing`,
    sub: `In ${from}. These are habits, not proof. People write this way too.`,
    stats: [{ label: "Words", value: words.toLocaleString("en-US") }, { label: "Signs found", value: `${signs.filter((s) => s.p).length} of 7` }, { label: "Stock phrases", value: String(stock) }, { label: "Words in a sentence", value: String(Math.round(mean)) }],
    blocks: [
      { kind: "checks", title: "What we looked at", items: [...signs].sort((a, b) => order[a.tone] - order[b.tone]).map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix })) },
      ...(marked.length ? [{ kind: "list" as const, title: "Sentences to rewrite first", items: marked.map((x) => short(x.s, 260)) }] : []),
      { kind: "note", tone: "info", text: "Never use this, or any detector, to accuse a student or a writer. All of them are wrong at times, most often about people who write in a second language." },
    ],
  };
}
