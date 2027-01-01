/* Checks the free-tool catalogue: unique slugs and texts, lengths, related
   links that exist, and a runner or widget behind every tool.
   Run: node --import tsx scripts/check-free-tools.mjs */
import { readFileSync } from "node:fs";
import { ALL_TOOLS, FREE_TOOLS, toolCard } from "../lib/free-tools/catalog.ts";
import { GUIDE } from "../lib/free-tools/guides/index.ts";
import { HAND_GUIDES } from "../lib/free-tools/guides/hand.ts";
import { GUIDES as POSTS } from "../lib/guides/index.ts";
import { titlePx, descPx } from "../lib/free-tools/text.ts";

const run = readFileSync("lib/free-tools/run.ts", "utf8");
const writer = readFileSync("lib/free-tools/writer.ts", "utf8");
const widget = readFileSync("components/free-tools/Widget.tsx", "utf8");
const bad = [];
const seen = new Map();
const once = (kind, v, slug) => {
  const k = `${kind}:${v.toLowerCase()}`;
  if (seen.has(k)) bad.push(`${slug}: same ${kind} as ${seen.get(k)}: ${v.slice(0, 60)}`);
  seen.set(k, slug);
};
const has = (src, slug) => src.includes(`"${slug}"`) || new RegExp(`\\b${slug}:`).test(src);
for (const t of ALL_TOOLS) once("slug", t.slug, t.slug), once("line", t.line, t.slug);
const linked = new Set();
for (const t of FREE_TOOLS) {
  for (const k of ["title", "description", "lede", "limits"]) once(k, t[k], t.slug);
  for (const [q, a] of t.faq) once("question", q, t.slug), once("answer", a, t.slug);
  for (const s of t.sections) for (const p of s.p) once("paragraph", p, t.slug);
  const full = `${t.title} | Prominelle`;
  if (titlePx(t.title) > 580) bad.push(`${t.slug}: title ${titlePx(t.title)}px`);
  if (descPx(t.description) > 960 || t.description.length < 90) bad.push(`${t.slug}: description ${t.description.length} chars, ${descPx(t.description)}px`);
  for (const r of t.related) toolCard(r) ? linked.add(r) : bad.push(`${t.slug}: related "${r}" does not exist`);
  if (t.related.includes(t.slug)) bad.push(`${t.slug}: links to itself`);
  if (!has(t.mode === "server" ? run : t.mode === "ai" ? writer : widget, t.slug)) bad.push(`${t.slug}: nothing runs it`);
  if (t.mode !== "widget" && !t.fields?.length) bad.push(`${t.slug}: no fields`);
  const g = GUIDE[t.slug];
  if (!g) bad.push(`${t.slug}: no guide`);
  else {
    for (const [q, a] of g.faq) once("question", q, t.slug), once("answer", a, t.slug);
    for (const p of [...g.what.p, ...g.mistakes, ...g.uses.map((x) => x[1]), ...g.improve.items.map((x) => x[1])]) if (p.length > 25) once("paragraph", p, t.slug);
    once("heading", g.what.h, t.slug);
    for (const s of t.sections) if (s.h === g.what.h) bad.push(`${t.slug}: heading twice: ${s.h}`);
    for (const b of g.blog ?? []) if (!POSTS.some((x) => x.slug === b)) bad.push(`${t.slug}: blog "${b}" does not exist`);
    for (const x of g.tries ?? []) {
      for (const k of Object.keys(x.values)) if (!t.fields?.some((f) => f.name === k)) bad.push(`${t.slug}: try has unknown field ${k}`);
      for (const f of t.fields ?? []) {
        const v = x.values[f.name];
        if (!v && !f.optional && f.type !== "select") bad.push(`${t.slug}: try leaves ${f.name} empty`);
        if (v && f.options && !f.options.includes(v)) bad.push(`${t.slug}: try has unknown option ${v}`);
      }
    }
    if (t.mode !== "widget" && !t.fields?.some((f) => f.type === "image") && !g.tries?.length) bad.push(`${t.slug}: no example`);
    const all = JSON.stringify([t, g]);
    if (/[\u2014\u2013]/.test(all)) bad.push(`${t.slug}: long dash in the text`);
  }
}
for (const [k, g] of Object.entries(HAND_GUIDES)) {
  for (const [q, a] of g.faq) once("question", q, k), once("answer", a, k);
  for (const p of [...g.what.p, ...g.mistakes, ...g.uses.map((x) => x[1]), ...g.improve.items.map((x) => x[1])]) if (p.length > 25) once("paragraph", p, k);
}
for (const k of Object.keys(GUIDE)) if (!FREE_TOOLS.some((t) => t.slug === k)) bad.push(`guide for unknown tool ${k}`);
for (const t of ALL_TOOLS) if (!linked.has(t.slug)) console.log(`note: no tool page links to ${t.slug}`);
console.log(bad.length ? bad.join("\n") : `OK: ${FREE_TOOLS.length} tool pages, ${ALL_TOOLS.length} tools in all`);
process.exitCode = bad.length ? 1 : 0;
