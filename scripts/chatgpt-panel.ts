/* Ask the real ChatGPT app a fixed set of questions several times each and
   save what it said: the brands it named (in order), the pages it cited and
   the searches it ran. Used for the public ChatGPT Shortlist pages and for
   Spotlit's own mentions-gap check (SEO_CONTEXT §3 v3, 16 Dec 2026).

   Run:  npx jiti scripts/chatgpt-panel.ts <questions.json> <out.json> [runs=3] [country=US]
   questions.json: [{ "slug": "...", "question": "..." }, ...]
   Cost: one Bright Data record per question per run. Needs
   BRIGHTDATA_API_KEY in .env.local. Writes nothing to the database. */

import { readFileSync, writeFileSync } from "node:fs";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const [qFile, outFile, runsArg, countryArg] = process.argv.slice(2);
if (!qFile || !outFile) throw new Error("usage: chatgpt-panel.ts <questions.json> <out.json> [runs] [country]");
const RUNS = Number(runsArg || 3);
const COUNTRY = (countryArg || "US").toLowerCase();
const questions = JSON.parse(readFileSync(qFile, "utf8")) as { slug: string; question: string }[];

const { triggerChatGPT, readChatGPTSnapshot } = await import("../lib/brightdata");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* "N. Name — note" lines → names, in the order ChatGPT gave them. */
function brandsFrom(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split("\n")) {
    const m = raw.match(/^\s*\d+\.\s+(.+?)(?:\s+[—–-]\s+|:\s|\s+\(|$)/);
    if (!m) continue;
    const name = m[1].replace(/[*_`#]/g, "").replace(/\s+/g, " ").trim();
    if (name && name.length <= 40 && !out.includes(name)) out.push(name);
  }
  return out;
}

type Run = {
  ok: boolean;
  brands: string[];
  citations: { url: string; title: string; domain: string }[];
  searchQueries: string[];
  webSearch: boolean | null;
  text: string;
};

const jobs: { qi: number; run: number; id: string }[] = [];
for (let qi = 0; qi < questions.length; qi++) {
  for (let run = 0; run < RUNS; run++) {
    const id = await triggerChatGPT({ prompt: questions[qi].question, country: COUNTRY });
    jobs.push({ qi, run, id });
  }
}
console.log(`Started ${jobs.length} answers (${questions.length} questions × ${RUNS}). Waiting…`);

const results = new Map<string, Run>();
const deadline = Date.now() + 25 * 60_000;
while (results.size < jobs.length && Date.now() < deadline) {
  await sleep(10_000);
  await Promise.all(
    jobs
      .filter((j) => !results.has(j.id))
      .map(async (j) => {
        const s = await readChatGPTSnapshot(j.id);
        if (s.state === "running") return;
        if (s.state === "failed" || !s.answer) {
          results.set(j.id, { ok: false, brands: [], citations: [], searchQueries: [], webSearch: null, text: "" });
          return;
        }
        const a = s.answer;
        results.set(j.id, {
          ok: true,
          brands: brandsFrom(a.text),
          citations: a.citations,
          searchQueries: a.searchQueries,
          webSearch: a.webSearch,
          text: a.text,
        });
      }),
  );
  console.log(`  ${results.size}/${jobs.length} done`);
}

const collectedAt = new Date().toISOString();
const out = questions.map((q, qi) => ({
  ...q,
  country: COUNTRY.toUpperCase(),
  collectedAt,
  runs: jobs
    .filter((j) => j.qi === qi)
    .map((j) => results.get(j.id) ?? { ok: false, brands: [], citations: [], searchQueries: [], webSearch: null, text: "" }),
}));
writeFileSync(outFile, JSON.stringify(out, null, 2));
console.log(`Saved ${outFile}`);
for (const q of out) {
  const ok = q.runs.filter((r) => r.ok);
  const counts = new Map<string, number>();
  for (const r of ok) for (const b of r.brands) counts.set(b, (counts.get(b) ?? 0) + 1);
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([b, n]) => `${b} ${n}/${ok.length}`);
  console.log(`\n${q.question}  (${ok.length}/${q.runs.length} answered)\n  ${top.join(" · ") || "-"}`);
}
