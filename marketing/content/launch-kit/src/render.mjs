// Renders the launch images: node render.mjs (run from this folder's parent repo with the launch-video node_modules).
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(here, "../../../video/spotlit-launch-video/package.json"));
const { chromium } = require("playwright-core");

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
await page.goto(pathToFileURL(path.join(here, "slides.html")).href);
await page.evaluate(() => document.fonts.ready);
const names = { s1: "1-does-ai-recommend-you", s2: "2-every-page-ai-trusts", s3: "3-what-to-write-first" };
for (const [id, name] of Object.entries(names)) {
  await page.locator(`#${id}`).screenshot({ path: path.join(here, "..", `${name}.png`) });
  console.log("wrote", name);
}
await browser.close();
