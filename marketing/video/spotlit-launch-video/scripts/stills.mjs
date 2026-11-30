// Render chosen frames to look at them: node scripts/stills.mjs <16x9|9x16> <outDir> <scale> f1 f2 f3 ...
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";

const [, , fmt, outDir, scale, ...frames] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), onProgress: () => {} });
const id = `Film-${fmt}`;
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, chromiumOptions: { gl: "angle" } });
const t0 = Date.now();
for (const fr of frames) {
  const frame = Number(fr);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: path.join(outDir, `${fmt}-${String(frame).padStart(4, "0")}.png`),
    imageFormat: "png",
    scale: Number(scale),
    puppeteerInstance: browser,
    chromiumOptions: { gl: "angle" },
    logLevel: "error",
  });
  process.stdout.write(`${frame} `);
}
console.log(`\ndone in ${((Date.now() - t0) / 1000).toFixed(1)}s for ${frames.length} frames`);
await browser.close({ silent: true });
process.exit(0);
