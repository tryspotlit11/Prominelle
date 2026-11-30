// The three fresh real ChatGPT answers (scripts/fresh), shown through the real answer component in the
// local capture copy, at 3x. Records where the first named brands sit so the film can land on them.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.resolve("public/screens");
const BASE = "http://localhost:3111";
const NAMES = ["crm", "agency", "shoes"];

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 3000 }, deviceScaleFactor: 3, colorScheme: "dark", timezoneId: "UTC", locale: "en-US" });
const page = await ctx.newPage();
const results = { date: "5 Nov 2026" };

for (const name of NAMES) {
  console.log(name);
  await page.goto(`${BASE}/vc/${name}`, { waitUntil: "load", timeout: 240000 });
  await page.addStyleTag({ content: `*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001s!important;transition-delay:0s!important} nextjs-portal{display:none!important} ::-webkit-scrollbar{display:none!important} html,body{background:#111111!important}` });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 25000 }).catch(() => console.warn("  images still loading"));
  await page.waitForTimeout(3500);
  const root = page.locator(".rr-modal");
  const info = await root.evaluate((el) => {
    const R = el.getBoundingClientRect();
    const rel = (n) => {
      const r = n.getBoundingClientRect();
      return { x: Math.round(r.left - R.left), y: Math.round(r.top - R.top), w: Math.round(r.width), h: Math.round(r.height) };
    };
    const marks = [...el.querySelectorAll("mark")].map((m) => ({ ...rel(m), text: m.textContent.trim() }));
    const heads = [...el.querySelectorAll("h1,h2,h3,h4,strong,b")].map((h) => ({ ...rel(h), text: h.textContent.trim().slice(0, 48) }));
    return { w: R.width, h: R.height, marks: marks.slice(0, 30), heads: heads.slice(0, 16) };
  });
  await root.screenshot({ path: path.join(OUT, `f_${name}.png`), scale: "device", animations: "disabled" });
  console.log("  size", info.w, info.h);
  console.log("  marks", info.marks.slice(0, 12).map((m) => `${m.y}:${m.text}`).join(" | "));
  console.log("  heads", info.heads.slice(0, 10).map((m) => `${m.y}:${m.text}`).join(" | "));
  results[name] = { file: `f_${name}.png`, w: info.w, h: info.h, marks: info.marks, heads: info.heads };
}
fs.writeFileSync("src/fresh-raw.json", JSON.stringify(results, null, 1));
await browser.close();
