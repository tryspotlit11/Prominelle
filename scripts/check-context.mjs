// Finds research that no context file links to, and links in the context files that lead nowhere.
// Run: node scripts/check-context.mjs   (exit code 1 when something needs fixing)
// It checks links only. Whether the lessons themselves were saved still needs a read.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const contextDir = path.join(root, "docs/context");
const rel = (file) => path.relative(root, file).replaceAll("\\", "/");

const linked = new Set();
const broken = [];
for (const name of fs.readdirSync(contextDir).filter((f) => f.endsWith(".md"))) {
  const text = fs.readFileSync(path.join(contextDir, name), "utf8");
  for (const [, target] of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(target)) continue;
    const file = path.resolve(contextDir, decodeURIComponent(target));
    if (fs.existsSync(file)) linked.add(rel(file));
    else broken.push(`${name}: ${target}`);
  }
  // Paths written in plain text or backticks count too.
  for (const [found] of text.matchAll(/(?:marketing|docs)\/[\w./-]+/g)) linked.add(found.replace(/[/.]+$/, ""));
}

const notes = ["marketing/research", "marketing/competitors", "docs/notes"].flatMap((dir) =>
  fs.readdirSync(path.join(root, dir), { recursive: true })
    .map((f) => `${dir}/${String(f).replaceAll("\\", "/")}`)
    .filter((f) => f.endsWith(".md")),
);

const folderOnly = [];
const unlinked = [];
for (const note of notes) {
  if (linked.has(note)) continue;
  // The folder, or an overview inside it, being linked is enough to find the note.
  const folder = note.split("/").slice(0, 3).join("/");
  const reachable = folder !== note && [...linked].some((l) => l === folder || l.startsWith(`${folder}/`));
  (reachable ? folderOnly : unlinked).push(note);
}

console.log(`${notes.length} notes: ${notes.length - folderOnly.length - unlinked.length} linked, ${folderOnly.length} through their folder, ${unlinked.length} not linked`);
if (unlinked.length) console.log("\nNot linked from any context file:\n" + unlinked.map((f) => `  ${f}`).join("\n"));
if (broken.length) console.log("\nBroken links:\n" + broken.map((f) => `  ${f}`).join("\n"));
process.exitCode = unlinked.length || broken.length ? 1 : 0;
