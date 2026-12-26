/* Checks that the shortlist pages only say what ChatGPT said (25 Dec 2026).

   For every topic: each checked brand appears in its answer, each "best for"
   pick quotes words that are really in the run it names, and every brand used
   in guides.ts is in the checked list with a website.

   Run:  node --experimental-strip-types scripts/shortlist-verify.mjs
   Exits 1 on the first problem list. No network, no cost. */

import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

/* checked.ts imports "@/lib/…" like the app does; plain Node needs a hint */
registerHooks({
  resolve: (spec, ctx, next) =>
    next(spec.startsWith("@/") ? new URL(`../${spec.slice(2)}.ts`, import.meta.url).href : spec, ctx),
});
const { GUIDES } = await import("../lib/shortlists/guides.ts");
const { CHECKED } = await import("../lib/shortlists/checked.ts");

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
/* links → their text, then words only: tables, bold and bullets do not matter */
const words = (s) =>
  s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const problems = [];
/* checked names that an answer may write in a shorter or longer way */
const ALIASES = {
  "Zoho CRM": ["zoho"],
  "Stripe Billing": ["stripe"],
  "Semrush AI Visibility Toolkit": ["semrush"],
  "Ahrefs Brand Radar": ["ahrefs"],
  "Scrunch AI": ["scrunch"],
  "Surfer SEO": ["surfer"],
  "Google Analytics 4": ["ga4", "google analytics"],
  "Sona AI Visibility": ["sona"],
  "v0 by Vercel": ["v0"],
  "Salesforce Agentforce": ["agentforce"],
};

for (const q of read("../lib/shortlists/questions.json")) {
  const checked = CHECKED[q.slug];
  const guide = GUIDES[q.slug];
  if (!checked || !guide) {
    console.log(`- ${q.slug}: not published (${checked ? "no guide" : "answers not checked"})`);
    continue;
  }
  const runs = new Map(read(`../lib/shortlists/runs/${q.slug}.json`).runs.map((r) => [String(r.run), words(r.answer)]));
  const brands = new Set(Object.values(checked.runs).flat());
  for (const [run, named] of Object.entries(checked.runs)) {
    const text = runs.get(run);
    if (!text) problems.push(`${q.slug}: run ${run} is checked but not saved`);
    else
      for (const b of named)
        if (![b, ...(ALIASES[b] ?? [])].some((n) => text.includes(words(n)))) problems.push(`${q.slug} run ${run}: "${b}" is not in the answer`);
  }
  for (const b of brands) if (!guide.tools[b]?.[0]) problems.push(`${q.slug}: no website for "${b}"`);
  for (const b of Object.keys(guide.tools)) if (!brands.has(b)) problems.push(`${q.slug}: "${b}" has a tool entry but was never named`);
  for (const p of guide.picks) {
    if (!brands.has(p.brand)) problems.push(`${q.slug}: pick "${p.brand}" was never named`);
    if (!checked.runs[p.run]) problems.push(`${q.slug}: pick "${p.need}" points to run ${p.run}, which is not shown`);
    if (!runs.get(String(p.run))?.includes(words(p.quote))) problems.push(`${q.slug} run ${p.run}: quote not found: ${p.quote}`);
  }
  for (const v of guide.vs) for (const b of [v.a, v.b]) if (!brands.has(b)) problems.push(`${q.slug}: vs "${b}" was never named`);
  console.log(`- ${q.slug}: ${Object.keys(checked.runs).length} answers, ${brands.size} brands, ${guide.picks.length} picks`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("\nAll quotes and brands are in the saved answers.");
