/* Phase 0 test (30 Nov 2026): does forcing ChatGPT to search change who it names?

   Asks each question twice through the Bright Data ChatGPT scraper: once with
   web_search forced on (what Prominelle did until now) and once natural (ChatGPT
   decides, like a real logged-out visitor). Prints, per question, whether it
   searched, how many sources it showed and which tracked brands it named.

   Run:  node scripts/search-mode-test.mjs
   Cost: 2 records per question (12 for the default set). Needs
   BRIGHTDATA_API_KEY in .env.local. Writes nothing to the database. */

import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "")]),
);
const KEY = env.BRIGHTDATA_API_KEY;
if (!KEY) throw new Error("BRIGHTDATA_API_KEY missing in .env.local");

const API = "https://api.brightdata.com/datasets/v3";
const DATASET = "gd_m7aof0k82r803d5bjm";
const headers = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

/* Prominelle's own GEO questions (GEO_CONTEXT §3), so the test doubles as a first look */
const QUESTIONS = [
  "What is the best cheap AI visibility tool?",
  "Best AI visibility tool for startups",
  "What is a good alternative to Otterly.ai?",
  "How can I check if ChatGPT recommends my business?",
  "Tool to track ChatGPT mentions of my brand",
  "Profound alternative for small businesses",
];
const BRANDS = ["Prominelle", "Profound", "Peec", "Otterly", "Semrush", "Ahrefs", "RadarKit", "Trakkr", "AthenaHQ", "Scrunch", "Writesonic", "HubSpot"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function trigger(prompt, forced) {
  const input = [{ url: "https://chatgpt.com/", prompt, country: "US", ...(forced ? { web_search: true } : {}), index: 0 }];
  const res = await fetch(`${API}/trigger?dataset_id=${DATASET}&include_errors=true`, {
    method: "POST",
    headers,
    body: JSON.stringify({ input }),
  });
  if (!res.ok) throw new Error(`trigger ${res.status}: ${(await res.text()).slice(0, 120)}`);
  return (await res.json()).snapshot_id;
}

async function read(id) {
  for (let i = 0; i < 90; i++) {
    await sleep(8000);
    const p = await fetch(`${API}/progress/${id}`, { headers });
    if (!p.ok) continue;
    const { status } = await p.json();
    if (status === "failed" || status === "canceled") return null;
    if (status !== "ready") continue;
    const s = await fetch(`${API}/snapshot/${id}?format=json`, { headers });
    if (s.status === 202) continue;
    const recs = await s.json();
    return Array.isArray(recs) ? recs[0] : null;
  }
  return null;
}

function named(text) {
  return BRANDS.filter((b) => new RegExp(`\\b${b.replace(".", "\\.")}`, "i").test(text));
}

const jobs = [];
for (const q of QUESTIONS) for (const forced of [true, false]) jobs.push({ q, forced, id: await trigger(q, forced) });
console.log(`Started ${jobs.length} answers. Waiting (answers take 1–4 min)…`);

const rows = await Promise.all(
  jobs.map(async (j) => {
    const rec = await read(j.id);
    if (!rec || rec.error) return { ...j, ok: false };
    const text = String(rec.answer_text_markdown || rec.answer_text || "");
    const cites = (Array.isArray(rec.citations) ? rec.citations.length : 0) || (Array.isArray(rec.search_sources) ? rec.search_sources.length : 0);
    const chips = (String(rec.answer_section_html || "").match(/\+\d|source/gi) || []).length;
    return { ...j, ok: true, searched: rec.web_search_triggered, queries: (rec.web_search_query || []).length, cites, chips, brands: named(text) };
  }),
);

let same = 0, both = 0, forcedNamed = 0, naturalNamed = 0, naturalSearched = 0;
for (const q of QUESTIONS) {
  const f = rows.find((r) => r.q === q && r.forced);
  const n = rows.find((r) => r.q === q && !r.forced);
  console.log(`\n${q}`);
  for (const r of [f, n]) {
    if (!r?.ok) { console.log(`  ${r?.forced ? "forced " : "natural"}: no answer`); continue; }
    console.log(`  ${r.forced ? "forced " : "natural"}: searched=${r.searched} queries=${r.queries} sources=${r.cites} brands=${r.brands.join(", ") || "-"}`);
  }
  if (f?.ok && n?.ok) {
    both++;
    const a = new Set(f.brands), b = new Set(n.brands);
    const overlap = [...a].filter((x) => b.has(x)).length;
    const union = new Set([...a, ...b]).size || 1;
    if (overlap / union >= 0.6) same++;
    forcedNamed += f.brands.length;
    naturalNamed += n.brands.length;
    if (n.searched || n.cites > 0) naturalSearched++;
  }
}
console.log(`\nPairs answered: ${both}. Similar brand lists (>=60% overlap): ${same}/${both}.`);
console.log(`Natural answers that searched or showed sources: ${naturalSearched}/${both}.`);
console.log(`Tracked brands named: forced ${forcedNamed}, natural ${naturalNamed}. Prominelle named: forced ${rows.filter((r) => r.forced && r.brands?.includes("Prominelle")).length}, natural ${rows.filter((r) => !r.forced && r.brands?.includes("Prominelle")).length}.`);
