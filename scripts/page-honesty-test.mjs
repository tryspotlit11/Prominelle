/* What a page is about and may claim: subject, borrowed claims, our row in
   the table, prices read from a tool's own page. No network, no AI.
   Run: node scripts/page-honesty-test.mjs */
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
const root = fileURLToPath(new URL("..", import.meta.url)).replace(/[\\/]$/, "");
const jiti = createJiti(import.meta.url, { alias: { "@": root }, fsCache: false });
const h = await jiti.import("@/lib/content/honest.ts");
const { priceText } = await jiti.import("@/lib/content/official.ts");
const { slugify } = await jiti.import("@/lib/content/markdown.ts");

/* subject */
const alt = { kind: "alternatives", rival: "Peec" };
const vs = { kind: "compare", rival: "Peec" };
const plan = (title) => ({ title, description: "", slug: "x", sections: [] });
const fixed = h.keepSubject(plan("Best AI visibility tracking tools startups 2026"), alt, "Prominelle", slugify, 2026);
assert.equal(fixed.title, "Best Peec alternatives in 2026");
assert.match(fixed.slug, /peec-alternatives/);
assert.equal(h.keepSubject(plan("7 Peec AI alternatives for startups (2026)"), alt, "Prominelle", slugify).title, "7 Peec AI alternatives for startups (2026)");
assert.match(h.keepSubject(plan("Peec review 2026"), vs, "Prominelle", slugify, 2026).title, /^Prominelle vs Peec/);
assert.equal(h.keepSubject(plan("Anything"), undefined, "Prominelle", slugify).title, "Anything");
assert.equal(h.mentions("public speech", "peec"), false);

/* borrowed "how we did it" claims */
const lie = "Every price above was read directly from each vendor's public pricing page ([RecoProof](https://recoproof.com/a)).";
for (const s of [lie, "All prices were checked in December.", "We tested 12 tools.", "Every competitor detail below comes from the vendor's own site, checked in October 2026.", "Every competitor detail below was checked on the vendor's own site in October 2026.", "These tools were carefully reviewed by experts."]) assert.equal(h.claimsMethod(s), true, s);
for (const s of ["Plans start at $29 a month.", "Prominelle checks if the fix worked.", "Buyers read reviews before they pick.", "Prices are listed per month.", "Check the price on the vendor's own site.", "ChatGPT reads your site and recommends tools.", "You can read more on the vendor's own page.", "It tracks 50 prompts and is priced by engine.", "We built Prominelle, so read this with that in mind."]) assert.equal(h.claimsMethod(s), false, s);
const md = `Intro stays. ${lie} Per prompt, plans cost $1.22 ([RecoProof](https://recoproof.com/a)).\n\n${lie}\n\n- We tested it.\n- Keep me.\n\n### Are the prices checked?\n\n| Price was checked | b |`;
const out = h.dropMethodClaims(md, "alternatives");
assert.ok(!out.includes("Every price above") && !out.includes("We tested"));
assert.ok(out.startsWith("Intro stays. Per prompt, plans cost $1.22 ([RecoProof](https://recoproof.com/a))."));
assert.ok(out.includes("- Keep me.") && out.includes("### Are the prices checked?") && out.includes("| Price was checked | b |"));
assert.equal(h.dropMethodClaims("We tested it.", "review"), "We tested it.");

/* facts: a tool's own page beats a blog's price */
const facts = [{ text: "Peec AI costs $95 a month.", url: "u", domain: "d" }, { text: "Otterly costs $29 a month.", url: "u", domain: "d" }, { text: lie, url: "u", domain: "d" }, { text: "Peec tracks brands in 100 countries.", url: "u", domain: "d" }];
assert.deepEqual(h.usableFacts(facts, [{ name: "Peec" }]).map((f) => f.text.slice(0, 11)), ["Otterly cos", "Peec tracks"]);

assert.deepEqual(h.usableFacts(facts, [{ name: "Peec" }], vs, "Prominelle").map((f) => f.text.slice(0, 11)), ["Peec tracks"]);

const wide = { subject: vs, brand: { name: "Prominelle" }, searches: ["best tools", "prominelle vs peec"], topics: ["budget"], entities: ["Peec AI", "Frase"], rivals: ["Peec", "Scrunch"], rivalsNamed: [{ name: "Peec" }, { name: "Semrush" }], official: [{ name: "Prominelle" }, { name: "Peec" }, { name: "Semrush" }], latestAnswer: "x" };
const f2 = h.focusSubject(wide);
assert.deepEqual([f2.searches, f2.topics, f2.entities, f2.rivals, f2.rivalsNamed.length, f2.official.length], [["prominelle vs peec"], [], ["Peec AI"], ["Peec"], 1, 2]);
assert.equal(h.focusSubject({ ...wide, subject: alt }).rivals.length, 2);

/* our row */
const table = "Text\n\n| Tool | Price | Best for |\n| :--- | :--- | --- |\n| **Otterly** | $29 | Small |\n| Peec | $95 | Teams |\n\nAfter";
const t = h.tableWithoutBrand(table, "Prominelle");
const row = (cells) => h.addBrandRow(table, t, cells, "Prominelle", "Plans from $29 a month");
assert.match(row(["Prominelle", "From $29/mo", "SaaS"]), /\| Peec \| \$95 \| Teams \|\n\| \*\*Prominelle\*\* \(our product\) \| From \$29\/mo \| SaaS \|\n\nAfter/);
assert.match(row(["Prominelle", "$2", "SaaS"]), /\(our product\) \| — \| SaaS/);
assert.match(row(["Prominelle", "$19/mo", "a|b"]), /\| — \| a\/b \|/);
assert.equal(row(["one"]), table);
assert.equal(h.tableWithoutBrand(table.replace("Otterly", "Prominelle"), "Prominelle"), null);
assert.equal(h.tableWithoutBrand("| | Prominelle | Peec |\n|---|---|---|\n| Price | a | b |\n| X | a | b |", "Prominelle"), null);

/* prices split across elements */
const html = "<body><nav>$1</nav><h1>Pricing</h1><div><h3>Starter</h3><p><span>$</span><span>89</span><span>/ month</span></p><li>50 prompts</li></div></body>";
assert.match(priceText(html), /Starter · \$89 · \/ month · 50 prompts/);
assert.equal(priceText("<body><p>Contact sales</p></body>"), "");
console.log("page honesty: all checks passed");
