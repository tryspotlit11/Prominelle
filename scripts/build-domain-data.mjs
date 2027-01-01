/* Builds lib/free-tools/data/domains.bin: link rank and Chrome popularity for
   the domains that matter, for the authority and traffic checkers.

   Sources, both free and public:
   - Common Crawl web graph, domain ranks. Sorted by harmonic centrality, so
     the first part of the file holds the best connected domains. We keep the
     PageRank position, which orders real sites better.
   - Chrome UX Report top list (rank buckets), via zakird/crux-top-lists.

   Run: node scripts/build-domain-data.mjs <ranks-head.gz> <crux.csv.gz>
   Get the two files first (the numbers change every month):
     curl -r 0-62000000 -o ranks-head.gz https://data.commoncrawl.org/projects/hyperlinkgraph/<graph>/domain/<graph>-domain-ranks.txt.gz
     curl -L -o crux.csv.gz https://raw.githubusercontent.com/zakird/crux-top-lists/main/data/global/current.csv.gz
   Then update DATA in lib/free-tools/authority.ts.

   Format: records sorted by a 35-bit hash of the domain:
     varint(hash - previous hash), then 2 bytes: link rank on a log scale in
     13 bits (0 = none, steps of 0.23%) and popularity bucket in 3 bits.
   An unknown domain hits another one's record about once in 12,000 times. */
import { createHash } from "node:crypto";
import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { constants, createGunzip } from "node:zlib";

const [ranksFile, cruxFile] = process.argv.slice(2);
const key = (d) => Math.floor(createHash("sha1").update(d).digest().readUIntBE(0, 5) / 32);
const TWO = /\.(co|com|org|net|gov|edu|ac|gob|nom|or|ne|go|gen)\.[a-z]{2}$/;
/* on these, every subdomain is a site of its own */
const SHARED = /\.(github\.io|vercel\.app|netlify\.app|pages\.dev|web\.app|blogspot\.com|wordpress\.com|myshopify\.com|wixsite\.com|webflow\.io|substack\.com|herokuapp\.com)$/;
const root = (h) => SHARED.test(h) ? h : h.split(".").slice(TWO.test(h) ? -3 : -2).join(".");

/* the head of a gzip file ends in the middle: keep the lines we got */
async function* lines(file) {
  const gz = createGunzip({ finishFlush: constants.Z_SYNC_FLUSH });
  const src = createReadStream(file);
  src.pipe(gz);
  const rl = createInterface({ input: gz, crlfDelay: Infinity });
  let last = null;
  for await (const l of rl) {
    if (last !== null) yield last;
    last = l;
  }
}

const rec = new Map();
for await (const l of lines(ranksFile)) {
  if (l[0] === "#") continue;
  const c = l.split("\t");
  const pr = Number(c[2]);
  if (!pr || !c[4]) continue;
  rec.set(key(c[4].split(".").reverse().join(".")), { pr, b: 0 });
}
const ranked = rec.size;
const BUCKETS = [1000, 5000, 10000, 50000, 100000, 500000, 1000000];
for await (const l of lines(cruxFile)) {
  const i = l.lastIndexOf(",");
  const b = BUCKETS.indexOf(Number(l.slice(i + 1))) + 1;
  if (!b) continue;
  const d = root(new URL(l.slice(0, i)).hostname.replace(/^www\./, ""));
  const k = key(d);
  const r = rec.get(k);
  if (!r) rec.set(k, { pr: 0, b });
  else if (!r.b || b < r.b) r.b = b;
}
const out = [];
const varint = (n) => {
  while (n >= 128) out.push((n % 128) | 128), (n = Math.floor(n / 128));
  out.push(n);
};
let prev = 0;
for (const k of [...rec.keys()].sort((a, b) => a - b)) {
  const r = rec.get(k);
  varint(k - prev);
  const two = (r.pr ? Math.round(Math.log(r.pr) * 430) + 1 : 0) * 8 + r.b;
  out.push(two >> 8, two & 255);
  prev = k;
}
writeFileSync("lib/free-tools/data/domains.bin", Buffer.from(out));
console.log(`${ranked} ranked, ${rec.size} in all, ${(out.length / 1e6).toFixed(1)} MB`);
