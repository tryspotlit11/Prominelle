// Real ChatGPT answers as Spotlit shows them, from real saved scans.
// For each: the full Spotlit view, and a clean view (only the conversation) that the typed question flows into.
// Reads from the local read-only copy of the app (see README).
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.resolve("public/screens");
const BASE = "http://localhost:3111";
const MAX_H = 2300; // css px kept below the top of the answer

const SHOTS = JSON.parse(fs.readFileSync(path.resolve("scripts/answers.json"), "utf8"));
const only = process.argv.slice(2);

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const results = fs.existsSync("src/answers.json") ? JSON.parse(fs.readFileSync("src/answers.json", "utf8")) : {};

for (const shot of SHOTS) {
  if (only.length && !only.includes(shot.name)) continue;
  console.log(shot.name);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 3000 }, deviceScaleFactor: 3, colorScheme: "dark", timezoneId: "UTC", locale: "en-US" });
  await ctx.addCookies([
    { name: "rr_active_client", value: shot.client, url: BASE },
  ]);
  const page = await ctx.newPage();
  await page.goto(BASE + "/app", { waitUntil: "load", timeout: 240000 });
  await page.addStyleTag({ content: `*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001s!important;transition-delay:0s!important;caret-color:transparent!important} nextjs-portal{display:none!important} ::-webkit-scrollbar{display:none!important}` });
  await page.waitForTimeout(3500);
  await page.getByText(shot.question, { exact: true }).last().click({ timeout: 20000 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: `.rr-modal{max-height:none!important;overflow:visible!important;box-shadow:none!important} .rr-modal *{max-height:none!important} .rr-modal [class*="overflow-y"],.rr-modal [class*="overflow-auto"]{overflow:visible!important}` });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 25000 }).catch(() => console.warn("  images still loading"));
  await page.waitForTimeout(3000);

  const modal = page.locator(".rr-modal");
  await modal.screenshot({ path: path.join(OUT, `${shot.name}.png`), scale: "device", animations: "disabled" });

  const info = await modal.evaluate((root, question) => {
    const R = root.getBoundingClientRect();
    const rel = (el) => {
      const r = el.getBoundingClientRect();
      return { x: +(r.left - R.left).toFixed(2), y: +(r.top - R.top).toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
    };
    const all = [...root.querySelectorAll("*")];
    const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    const bubble = all.find((el) => el.tagName === "P" && el.textContent.trim() === question);
    const cs = getComputedStyle(bubble);
    const aside = root.querySelector("aside");
    const header = root.firstElementChild;
    const footer = root.lastElementChild;
    const pill = all.find((el) => /(Didn.t name you|Named you|Named #|Named$)/.test(own(el)) && el.getBoundingClientRect().height < 30 && !aside.contains(el));
    const missing = all.find((el) => /is missing from this answer/.test(el.textContent) && el.children.length <= 1 && el.getBoundingClientRect().height < 60);
    const copy = all.find((el) => el.tagName === "BUTTON" && /Copy/.test(el.textContent));
    const legend = copy ? copy.parentElement : null;
    const logo = all.find((el) => el.tagName === "IMG" && rel(el).x < 60 && rel(el).y > 150);
    const heads = [...root.querySelectorAll("h1,h2,h3,h4")]
      .filter((h) => !aside.contains(h) && !header.contains(h))
      .map((h) => ({ ...rel(h), text: h.textContent.trim().slice(0, 60) }));
    const out = {
      question,
      w: R.width,
      bubble: { ...rel(bubble), fontSize: cs.fontSize, lineHeight: cs.lineHeight },
      aside: rel(aside),
      header: rel(header),
      footer: rel(footer),
      pill: pill ? rel(pill) : null,
      missing: missing ? rel(missing) : null,
      legend: legend ? rel(legend) : null,
      chatgpt: logo ? rel(logo) : null,
      heads,
      panelRows: [...aside.querySelectorAll("ol > li")].map((li) => ({ ...rel(li), text: li.textContent.trim().slice(0, 30) })),
      panelSections: [...aside.querySelectorAll("section")].map(rel),
    };
    for (const el of [aside, header, footer, pill, legend, bubble]) if (el) el.style.visibility = "hidden";
    root.style.borderColor = "transparent";
    return out;
  }, shot.question);

  await page.waitForTimeout(400);
  await modal.screenshot({ path: path.join(OUT, `${shot.name}_clean.png`), scale: "device", animations: "disabled" });
  results[shot.name] = { ...info, cropH: MAX_H, date: shot.date, brand: shot.brand };
  console.log("  heads:", info.heads.slice(0, 7).map((h) => `${Math.round(h.y)}:${h.text}`).join(" | ").slice(0, 400));
  await ctx.close();
}
fs.writeFileSync("src/answers.json", JSON.stringify(results, null, 1));
await browser.close();
