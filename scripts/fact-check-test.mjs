/* Fact-check test (6 Dec 2026): what does the real ChatGPT app get WRONG
   about a business?

   For each business it asks the real ChatGPT app (Bright Data scraper,
   natural search mode, US, logged out) two buyer questions, reads the
   business's own homepage + pricing page as the truth, and asks Gemini to
   list only clear contradictions (wrong price, plan, trial, feature,
   audience, identity, status, name), with exact quotes and the source
   ChatGPT cited.

   Run:  node scripts/fact-check-test.mjs <input.json> <output.json>
   Input: [{ "brand": "Name", "site": "https://x.com", "pricing": "https://x.com/pricing" }]
   Cost: 2 Bright Data records per business (free tier 5,000/month) + 1
   Gemini call. Needs BRIGHTDATA_API_KEY and GEMINI_API_KEY in .env.local.
   Writes only the output file. Nothing goes to the database. */

import { readFileSync, writeFileSync } from "node:fs";
import * as cheerio from "cheerio";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "")]),
);
const BD_KEY = env.BRIGHTDATA_API_KEY;
const GEMINI_KEY = env.GEMINI_API_KEY;
if (!BD_KEY || !GEMINI_KEY) throw new Error("BRIGHTDATA_API_KEY and GEMINI_API_KEY are needed in .env.local");

const [, , inputPath, outPath] = process.argv;
if (!inputPath || !outPath) throw new Error("Usage: node scripts/fact-check-test.mjs <input.json> <output.json>");
const list = JSON.parse(readFileSync(inputPath, "utf8"));

const API = "https://api.brightdata.com/datasets/v3";
const DATASET = "gd_m7aof0k82r803d5bjm";
const bdHeaders = { Authorization: `Bearer ${BD_KEY}`, "Content-Type": "application/json" };
const GEMINI = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const MODELS = ["gemini-3.6-flash", "gemini-3.5-flash-lite"];
const TODAY = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const domainOf = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

const questionsFor = (b) => {
  const d = domainOf(b.site);
  return [
    { kind: "price", prompt: `How much does ${b.brand} (${d}) cost? What plans does it offer?` },
    { kind: "about", prompt: `What is ${b.brand} (${d}), what does it do, and who is it for?` },
  ];
};

async function trigger(prompt) {
  const input = [{ url: "https://chatgpt.com/", prompt, country: "US", index: 0 }];
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`${API}/trigger?dataset_id=${DATASET}&include_errors=true`, {
      method: "POST",
      headers: bdHeaders,
      body: JSON.stringify({ input }),
    });
    if (res.ok) return (await res.json()).snapshot_id;
    await sleep(3000 * (i + 1));
  }
  return null;
}

async function read(id) {
  if (!id) return null;
  for (let i = 0; i < 80; i++) {
    await sleep(8000);
    const p = await fetch(`${API}/progress/${id}`, { headers: bdHeaders }).catch(() => null);
    if (!p?.ok) continue;
    const { status } = await p.json();
    if (status === "failed" || status === "canceled") return null;
    if (status !== "ready") continue;
    const s = await fetch(`${API}/snapshot/${id}?format=json`, { headers: bdHeaders });
    if (s.status === 202) continue;
    const recs = await s.json();
    return Array.isArray(recs) ? recs[0] : null;
  }
  return null;
}

function citationsOf(rec) {
  const raw = [...(Array.isArray(rec.citations) ? rec.citations : []), ...(Array.isArray(rec.search_sources) ? rec.search_sources : [])];
  const seen = new Set();
  const out = [];
  for (const c of raw) {
    const url = typeof c?.url === "string" ? c.url.replace(/[?&]utm_source=chatgpt\.com/, "") : null;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push({ url, title: typeof c.title === "string" ? c.title : "" });
  }
  return out;
}

async function pageText(url) {
  if (!url) return "";
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36" },
      signal: AbortSignal.timeout(20000),
      redirect: "follow",
    });
    if (!res.ok) return "";
    const $ = cheerio.load(await res.text());
    const title = $("title").first().text().trim();
    const desc = $('meta[name="description"]').attr("content") || "";
    $("script,style,noscript,svg,iframe").remove();
    const body = $("body").text().replace(/\s+/g, " ").trim();
    return `TITLE: ${title}\nDESCRIPTION: ${desc}\n${body}`.slice(0, 14000);
  } catch {
    return "";
  }
}

async function gemini(prompt) {
  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const res = await fetch(GEMINI, {
        method: "POST",
        headers: { Authorization: `Bearer ${GEMINI_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, temperature: 0, max_tokens: 4096, messages: [{ role: "user", content: prompt }] }),
        signal: AbortSignal.timeout(120000),
      }).catch(() => null);
      if (res?.ok) {
        const text = (await res.json()).choices?.[0]?.message?.content || "";
        const m = text.match(/\{[\s\S]*\}/);
        if (m) {
          try {
            return { model, ...JSON.parse(m[0]) };
          } catch {
            /* retry */
          }
        }
      }
      await sleep(res?.status === 429 ? 6000 * attempt : 1500 * attempt);
    }
  }
  return { error: "gemini failed" };
}

const checkPrompt = (b, truth, answers) => `You are a strict fact-checker. Today is ${TODAY}.

OFFICIAL WEBSITE of ${b.brand} (${b.site}), fetched today. Treat it as the truth:
<<<
${truth || "(website could not be read)"}
>>>

CHATGPT ANSWERS to buyer questions about ${b.brand}, with the sources ChatGPT cited:
${answers
  .map(
    (a) => `--- Question (${a.kind}): ${a.prompt}
Answer:
${(a.text || "(no answer)").slice(0, 6000)}
Cited sources: ${a.citations.map((c) => c.url).join(" , ") || "none"}`,
  )
  .join("\n\n")}

TASK: list statements in ChatGPT's answers that CONTRADICT the website: wrong price or currency, wrong plan names or limits, wrong free plan / free trial info, features the product does not have, wrong audience or use case, a different company with the same name (identity), says it is discontinued or not found when the site is live, an old or wrong product name.
Rules:
- Report only when the website text clearly shows the true fact. If the website does not mention it, do not report it.
- Never report a feature as "not offered" just because the pages above do not list it; report a feature only when the site clearly says something different.
- Ignore tiny number differences that do not change a buying decision (e.g. 15 vs 16 models), and ignore temporary sale prices if the regular price is right.
- Do not report vague, missing or "I could not find" statements, except identity mix-ups and "no such product" claims.
- Quote ChatGPT exactly (max 35 words) and the website exactly (max 35 words).
- severity: "high" if it would mislead a buyer about price, what the product is, or whether it exists; "medium" for plans/limits/features; "low" otherwise.
- likely_source: the cited URL that most likely caused the error, or "none/memory".

Return ONLY JSON:
{"site_readable": true|false, "identity_ok": true|false, "errors": [{"question": "price|about", "ai_quote": "", "site_quote": "", "type": "price|plan|free_trial|feature|audience|identity|status|name|other", "severity": "high|medium|low", "likely_source": ""}], "summary": "one short line"}`;

async function checkBusiness(b) {
  const qs = questionsFor(b);
  const ids = [];
  for (const q of qs) ids.push(await trigger(q.prompt));
  const [truthHome, truthPricing] = await Promise.all([pageText(b.site), b.pricing && b.pricing !== b.site ? pageText(b.pricing) : ""]);
  const recs = await Promise.all(ids.map(read));
  /* Pilot lesson (6 Dec): reading only the homepage made the checker call
     real features "made up" (CareerOwl). So the business's own pages that
     ChatGPT cited are read too, as part of the truth. */
  const own = domainOf(b.site);
  const seenPages = new Set([b.site, b.pricing].filter(Boolean).map((u) => u.replace(/\/$/, "")));
  const ownCited = [];
  for (const rec of recs) {
    for (const c of rec && !rec.error ? citationsOf(rec) : []) {
      const u = c.url.split("?")[0].replace(/\/$/, "");
      if (domainOf(u) === own && !seenPages.has(u) && ownCited.length < 4) {
        seenPages.add(u);
        ownCited.push(u);
      }
    }
  }
  const citedTexts = await Promise.all(ownCited.map(async (u) => ({ u, t: (await pageText(u)).slice(0, 5000) })));
  const truth = [
    truthHome && `== HOMEPAGE ==\n${truthHome}`,
    truthPricing && `== PRICING PAGE ==\n${truthPricing}`,
    ...citedTexts.filter((x) => x.t).map((x) => `== OWN PAGE ${x.u} ==\n${x.t}`),
  ]
    .filter(Boolean)
    .join("\n\n");
  const answers = qs.map((q, i) => {
    const rec = recs[i];
    if (!rec || rec.error) return { ...q, ok: false, text: "", citations: [], searched: null };
    return {
      ...q,
      ok: true,
      text: String(rec.answer_text_markdown || rec.answer_text || ""),
      citations: citationsOf(rec),
      searched: rec.web_search_triggered ?? null,
    };
  });
  const check = answers.some((a) => a.ok) ? await gemini(checkPrompt(b, truth, answers)) : { error: "no answers" };
  return { ...b, checkedAt: new Date().toISOString(), truthChars: truth.length, answers, check };
}

console.log(`Checking ${list.length} businesses (${list.length * 2} ChatGPT answers). Answers take 1–4 min…`);
const results = [];
const BATCH = 8;
for (let i = 0; i < list.length; i += BATCH) {
  const part = await Promise.all(list.slice(i, i + BATCH).map(checkBusiness));
  results.push(...part);
  writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`  done ${results.length}/${list.length}`);
}

let withErrors = 0;
let high = 0;
for (const r of results) {
  const errs = Array.isArray(r.check?.errors) ? r.check.errors : [];
  if (errs.length) withErrors++;
  if (errs.some((e) => e.severity === "high")) high++;
  const answered = r.answers.filter((a) => a.ok).length;
  console.log(`\n${r.brand} (${domainOf(r.site)}): answers ${answered}/2, site text ${r.truthChars} chars, errors ${errs.length}${r.check?.error ? ` [${r.check.error}]` : ""}`);
  for (const e of errs.slice(0, 3)) console.log(`  [${e.severity}/${e.type}] AI: "${e.ai_quote}"  |  SITE: "${e.site_quote}"`);
}
console.log(`\nBusinesses with at least one contradiction: ${withErrors}/${results.length}; with a high-severity one: ${high}/${results.length}.`);
