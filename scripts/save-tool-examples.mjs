/* Runs the first example of each free tool for real and keeps a short copy of
   the result. The tool pages show it, so a reader (and a search engine) sees
   what comes out before typing anything.
   Run: npx tsx scripts/save-tool-examples.mjs [server|ai|slug slug ...]
   Add --second to only test the second example button; that saves nothing. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
for (const l of readFileSync(".env.local", "utf8").split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, ""); }
const { FREE_TOOLS } = await import("../lib/free-tools/catalog.ts");
const { GUIDE } = await import("../lib/free-tools/guides/index.ts");
const { RUN } = await import("../lib/free-tools/run.ts");
const { write } = await import("../lib/free-tools/writer.ts");

const FILE = "lib/free-tools/data/examples.json";
const second = process.argv.includes("--second");
const args = process.argv.slice(2).filter((a) => a !== "--second");
const mode = args[0] === "server" || args[0] === "ai" ? args[0] : "";
const list = FREE_TOOLS.filter((t) => t.mode !== "widget" && GUIDE[t.slug]?.tries?.length > (second ? 1 : 0) && (mode ? t.mode === mode : args.includes(t.slug)));
const trim = (b) => {
  const c = { ...b };
  if (c.kind === "table") { c.more = Math.max(0, c.rows.length - 6); c.rows = c.rows.slice(0, 6); delete c.csv; }
  if (c.kind === "checks") { c.more = Math.max(0, c.items.length - 5); c.items = c.items.slice(0, 5); }
  if (c.kind === "list") { c.more = Math.max(0, c.items.length - 6); c.items = c.items.slice(0, 6); }
  if (c.kind === "code" && c.content.length > 900) c.content = `${c.content.slice(0, 900)}\n…`;
  if (c.kind === "text" && c.content.length > 1400) c.content = `${c.content.slice(0, 1400)}…`;
  if (!c.more) delete c.more;
  return c;
};
const got = {};
const one = async (t) => {
  const s = GUIDE[t.slug].tries[second ? 1 : 0];
  const values = Object.fromEntries(t.fields.map((f) => [f.name, s.values[f.name] ?? (f.type === "select" ? f.options[0] : "")]));
  const began = Date.now();
  try {
    const r = t.mode === "ai" ? await write(t.slug, values) : await RUN[t.slug](values);
    got[t.slug] = { date: new Date().toISOString().slice(0, 10), result: { headline: r.headline, sub: r.sub, score: r.score, stats: r.stats, blocks: r.blocks.slice(0, 3).map(trim) } };
    console.log(`ok   ${t.slug} ${Date.now() - began}ms | ${r.headline} | ${r.score ?? ""}`);
  } catch (e) {
    console.log(`FAIL ${t.slug} ${e.message}`);
  }
};
const queue = [...list];
await Promise.all(Array.from({ length: mode === "ai" ? 1 : 4 }, async () => {
  while (queue.length) {
    await one(queue.shift());
    if (mode === "ai") await new Promise((r) => setTimeout(r, 2500));
  }
}));
if (second) process.exit(0);
/* read again right before writing: two runs can be busy at once */
const all = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
writeFileSync(FILE, `${JSON.stringify(Object.fromEntries(Object.entries({ ...all, ...got }).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);
