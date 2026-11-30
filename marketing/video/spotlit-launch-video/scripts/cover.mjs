// The custom thumbnails: node scripts/cover.mjs
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), onProgress: () => {} });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
for (const fmt of ["16x9", "9x16"]) {
  const composition = await selectComposition({ serveUrl, id: `Cover-${fmt}`, puppeteerInstance: browser, chromiumOptions });
  await renderStill({
    composition,
    serveUrl,
    frame: 0,
    output: path.resolve("out", `spotlit-launch-cover-${fmt}.png`),
    imageFormat: "png",
    puppeteerInstance: browser,
    chromiumOptions,
    logLevel: "error",
  });
  console.log("cover", fmt);
}
await browser.close({ silent: true });
process.exit(0);
