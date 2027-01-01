/* Crops the sharp app captures into the site's product pictures
   (public/images/app, used through lib/shots.ts).
   Run: node scripts/make-app-shots.cjs <folder with the 2x captures> */
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/make-app-shots.cjs <captures folder>");
const out = path.join(__dirname, "..", "public", "images", "app");

/* name: [capture, x, y, width, height] in CSS pixels (captures are 2x) */
const CROPS = {
  overview: ["overview", 0, 0, 1280, 800],
  prompts: ["prompts", 0, 0, 1280, 800],
  competitors: ["competitors", 0, 0, 1280, 800],
  sources: ["sources", 0, 0, 1280, 800],
  improve: ["moves", 0, 0, 1280, 800],
  content: ["content", 0, 0, 1280, 800],
  editor: ["editor-geo", 0, 0, 1280, 800],
  answer: ["answer", 97, 33, 1087, 690],
  "card-ranking": ["overview", 874, 943, 380, 444],
  "card-next": ["overview", 874, 577, 380, 377],
  "card-trend": ["prompts", 290, 468, 964, 473],
  "card-radar": ["overview", 290, 1384, 488, 622],
  "card-table": ["competitors", 290, 483, 886, 534],
  "card-sentiment": ["sentiment", 290, 913, 964, 520],
  "card-reads": ["sources", 290, 939, 564, 552],
  "card-sources": ["sources", 290, 1487, 964, 560],
  "card-searches": ["fanouts", 290, 496, 964, 480],
  "card-prompts": ["prompts", 290, 936, 964, 600],
  "card-question": ["prompt-win", 290, 596, 564, 262],
  "card-site": ["site", 290, 184, 964, 700],
  "card-connect": ["connections", 538, 210, 716, 532],
  "card-ask": ["agent", 290, 131, 964, 345],
  "card-listed": ["listed", 290, 292, 964, 372],
  "card-waiting": ["listed", 290, 134, 964, 170],
  "card-moves": ["moves", 290, 298, 964, 526],
  "card-plan": ["content", 290, 164, 964, 336],
  "card-score": ["editor", 842, 66, 428, 560],
  "card-facts": ["editor-geo", 842, 66, 428, 610],
  "card-publish": ["editor-publish", 842, 66, 428, 462],
  setup: ["setup", 52, 100, 612, 710],

  /* the same screens at phone width (captures named m-…, 390 wide) */
  "p-answer": ["m-answer", 0, 92, 390, 760],
  "p-compete": ["m-competitors", 0, 345, 390, 550],
  "p-ranking": ["m-overview", 0, 2254, 390, 434],
  "p-moves": ["m-moves", 0, 198, 390, 760],
  "p-prompts": ["m-prompts", 0, 300, 390, 672],
  "p-trend": ["m-prompts", 0, 976, 390, 550],
  "p-reads": ["m-sources", 0, 1586, 390, 662],
  "p-sentiment": ["m-sentiment", 0, 1714, 390, 620],
  "p-searches": ["m-fanm", 0, 1380, 390, 560],
  "p-site": ["m-site", 0, 302, 390, 660],
  "p-listed": ["m-listed", 0, 620, 390, 726],
  "p-ask": ["m-agent", 0, 172, 390, 480],
  "p-plan": ["m-content", 0, 256, 390, 760],
  "p-editor": ["m-editor-geo", 0, 194, 390, 720],
  "p-connect": ["m-connections", 0, 334, 390, 550],
  "p-waiting": ["m-moves", 0, 198, 390, 264],
  "p-question": ["m-prompt-win", 0, 1208, 390, 252],
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  await Promise.all(
    Object.entries(CROPS).map(async ([name, [cap, x, y, w, h]]) => {
      const img = sharp(path.join(src, `${cap}.png`)).extract({ left: x * 2, top: y * 2, width: w * 2, height: h * 2 });
      const info = await img.resize({ width: Math.min(w * 2, 2000) }).webp({ quality: 84 }).toFile(path.join(out, `${name}.webp`));
      console.log(`${name} ${info.width}x${info.height} ${Math.round(info.size / 1024)}kB`);
    }),
  );
})();
