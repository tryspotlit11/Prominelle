/* Shared by scripts/shortlist-run.mjs and scripts/shortlist-collect.mjs:
   Bright Data access, the question list, and turning one ChatGPT record into
   a saved run in lib/shortlists/runs/<slug>.json. */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "")]),
);
const KEY = env.BRIGHTDATA_API_KEY;
if (!KEY) throw new Error("BRIGHTDATA_API_KEY missing in .env.local");

export const API = "https://api.brightdata.com/datasets/v3";
export const DATASET = "gd_m7aof0k82r803d5bjm";
export const headers = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** fetch that tries again when the connection was never made, so nothing is sent (or paid) twice */
export async function connect(url, opts, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      return await fetch(url, opts);
    } catch (e) {
      if (i >= tries || e.cause?.code !== "UND_ERR_CONNECT_TIMEOUT") throw e;
      await sleep(3000);
    }
  }
}
export const QUESTIONS = JSON.parse(readFileSync(new URL("../lib/shortlists/questions.json", import.meta.url), "utf8"));

const OUT = new URL("../lib/shortlists/runs/", import.meta.url);
const RAW = process.env.SHORTLIST_RAW_DIR; // optional: keep full records (with HTML) outside the repo

export function load(q) {
  const file = new URL(`${q.slug}.json`, OUT);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { slug: q.slug, question: q.question, runs: [] };
}

export function save(d) {
  mkdirSync(OUT, { recursive: true });
  d.runs.sort((a, b) => a.run - b.run);
  writeFileSync(new URL(`${d.slug}.json`, OUT), JSON.stringify(d, null, 2) + "\n");
}

const clean = (u) => {
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) if (k.startsWith("utm_")) x.searchParams.delete(k);
    return x.toString();
  } catch {
    return u;
  }
};
const pages = (list) =>
  Array.isArray(list)
    ? [...new Map(list.filter((c) => typeof c?.url === "string").map((c) => [clean(c.url), { url: clean(c.url), title: c.title || "" }])).values()]
    : [];

/** One Bright Data record → a saved run, or null when it holds no answer. */
export function toRun(rec, n, snapshot, slug) {
  if (!rec || rec.error || rec.error_code) return null;
  const answer = (rec.answer_text_markdown || rec.answer_text || "").trim();
  if (!answer) return null;
  if (RAW) {
    mkdirSync(RAW, { recursive: true });
    writeFileSync(`${RAW}/${slug}-${n}.json`, JSON.stringify(rec));
  }
  return {
    run: n,
    snapshot,
    at: rec.timestamp || new Date().toISOString(),
    country: "US",
    webSearch: typeof rec.web_search_triggered === "boolean" ? rec.web_search_triggered : null,
    searches: [].concat(rec.web_search_query || []).filter(Boolean),
    citations: pages(rec.citations),
    searchSources: pages(rec.search_sources),
    answer,
  };
}

export const nextRun = (d) => Math.max(0, ...d.runs.map((r) => r.run)) + 1;
