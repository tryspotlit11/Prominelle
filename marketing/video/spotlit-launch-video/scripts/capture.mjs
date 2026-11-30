// Captures the REAL Spotlit app, with the REAL scan of tryspotlit.com, at 3x, so the film can
// move across real screens instead of redrawn mockups.
//
// It reads from a throwaway read-only copy of the app on localhost:3111 (see README).
// For every screen it saves:
//   <name>.png        the screen as it is
//   <name>-base.png   the same screen with the animated parts hidden (rows, pills)
// and it records where each part sits (src/screens.json), so the film can reveal them one by one.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.resolve("public/screens");
const BASE = "http://localhost:3111";
const DPR = 3;
const SPOTLIT_CLIENT = "a91d533c-281d-491b-9492-d2ab5ad6bedd";
fs.mkdirSync(OUT, { recursive: true });

const only = process.argv.slice(2);
const want = (n) => only.length === 0 || only.includes(n);

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: DPR,
  colorScheme: "dark",
  timezoneId: "UTC",
  locale: "en-US",
});
await ctx.addCookies([{ name: "rr_active_client", value: SPOTLIT_CLIENT, url: BASE }]);
const page = await ctx.newPage();

const FREEZE = `
  *,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;
    transition-duration:.001s!important;transition-delay:0s!important;caret-color:transparent!important}
  nextjs-portal,[data-nextjs-toast]{display:none!important}
  ::-webkit-scrollbar{display:none!important}
  html{scrollbar-width:none!important}
`;

async function open(route) {
  await page.goto(BASE + route, { waitUntil: "load", timeout: 240000 });
  await page.addStyleTag({ content: FREEZE });
  await settle();
}

/** Wait for fonts and every logo, so no screen is captured half loaded. */
async function settle(ms = 2500) {
  await page.evaluate(() => document.fonts.ready);
  await page
    .waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 25000 })
    .catch(() => console.warn("  (some images did not load)"));
  await page.waitForTimeout(ms);
}

const manifest = {};
const manifestPath = path.resolve("src/screens.json");
if (fs.existsSync(manifestPath)) Object.assign(manifest, JSON.parse(fs.readFileSync(manifestPath, "utf8")));

/**
 * Save one screen.
 *  parts: { groupName: cssSelector | { text: string[] } }  -> rects saved per group
 *  hide:  group names hidden in the -base image
 */
async function grab(name, locator, { parts = {}, hide = [] } = {}) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const rects = await locator.evaluate((root, parts) => {
    const R = root.getBoundingClientRect();
    const rel = (el) => {
      const r = el.getBoundingClientRect();
      return { x: +(r.left - R.left).toFixed(2), y: +(r.top - R.top).toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
    };
    const byText = (text) => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        if (n.textContent.trim() === text) return n.parentElement;
      }
      const w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w2.nextNode())) {
        if (n.textContent.includes(text)) return n.parentElement;
      }
      return null;
    };
    const out = {};
    window.__groups = {};
    for (const [group, sel] of Object.entries(parts)) {
      let els;
      if (typeof sel === "string") els = [...root.querySelectorAll(sel)];
      else els = sel.text.map(byText).filter(Boolean);
      window.__groups[group] = els;
      out[group] = els.map(rel);
    }
    return { w: R.width, h: R.height, parts: out };
  }, parts);

  await locator.screenshot({ path: path.join(OUT, `${name}.png`), scale: "device", animations: "disabled" });
  if (hide.length) {
    await page.evaluate((hide) => {
      for (const g of hide) for (const el of window.__groups[g] || []) el.style.visibility = "hidden";
    }, hide);
    await page.waitForTimeout(150);
    await locator.screenshot({ path: path.join(OUT, `${name}-base.png`), scale: "device", animations: "disabled" });
    await page.evaluate((hide) => {
      for (const g of hide) for (const el of window.__groups[g] || []) el.style.visibility = "";
    }, hide);
  }
  manifest[name] = { w: rects.w, h: rects.h, dpr: DPR, hasBase: hide.length > 0, parts: rects.parts };
  console.log(`  ${name}: ${Math.round(rects.w)}x${Math.round(rects.h)}`, Object.fromEntries(Object.entries(rects.parts).map(([k, v]) => [k, v.length])));
}

const card = (title) => page.locator("section", { has: page.getByRole("heading", { name: title, exact: true }) }).first();

// ── Overview ─────────────────────────────────────────────────────────
if (want("overview")) {
  console.log("overview");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open("/app");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(OUT, "overview_wide.png"), animations: "disabled" });
  manifest.overview_wide = { w: 1440, h: 1000, dpr: DPR, hasBase: false, parts: {} };
  await grab("verdict", page.locator('section[aria-label="Verdict"]').first());
  await grab("ranking", page.locator('section[aria-labelledby="ranking-card-title"]'), {
    parts: { rows: "ol > li" },
    hide: ["rows"],
  });
  await grab("nextpage", card("Your next page"));
  await grab("latest", card("Latest answers"), {
    parts: { rows: "tbody tr", pills: { text: ["Missing"] } },
    hide: [],
  });
}

// ── The answer, as Spotlit shows it ──────────────────────────────────
if (want("answer")) {
  console.log("answer");
  await page.setViewportSize({ width: 1440, height: 2700 });
  await open("/app");
  await page.getByText("What is the best AI visibility monitoring software right now?").last().click();
  await page.waitForTimeout(1500);
  await page.addStyleTag({
    content: `.rr-modal{max-height:none!important;overflow:visible!important} .rr-modal *{max-height:none!important} .rr-modal [class*="overflow-y"],.rr-modal [class*="overflow-auto"]{overflow:visible!important}`,
  });
  await settle(3500);
  await grab("answer", page.locator(".rr-modal"), {
    parts: {
      bubble: {
        text: ["What is the best AI visibility monitoring software right now?"],
      },
      pill: { text: ["Didn't name you", "Didn’t name you"] },
      missing: { text: ["Spotlit is missing from this answer."] },
      head: { text: ["BRANDS RANKED", "Brands ranked"] },
      sourcesHead: { text: ["SOURCES IT CITED", "Sources it cited"] },
      brands: { text: ["Profound", "Peec", "Otterly.AI", "Scrunch", "Semrush", "Measure", "Ahrefs"] },
    },
  });
  // Rects of everything useful in the answer column, for scripted light moves.
  const blocks = await page.locator(".rr-modal").evaluate((root) => {
    const R = root.getBoundingClientRect();
    const out = [];
    root.querySelectorAll("h1,h2,h3,h4,p,li,ol,ul,img,button,a,aside,section").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return;
      out.push({ t: el.tagName.toLowerCase(), x: Math.round(r.left - R.left), y: Math.round(r.top - R.top), w: Math.round(r.width), h: Math.round(r.height), s: (el.textContent || "").trim().slice(0, 46) });
    });
    return out;
  });
  fs.writeFileSync(path.resolve("scripts/answer-blocks.json"), JSON.stringify(blocks, null, 0));
  await page.setViewportSize({ width: 1440, height: 1000 });
}

// ── Prompts ──────────────────────────────────────────────────────────
if (want("prompts")) {
  console.log("prompts");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open("/app/prompts");
  await grab("prompts_verdict", page.locator('section[aria-label="Verdict"]').first());
  await grab("prompts_table", page.locator("section", { has: page.locator("table") }).first(), {
    parts: { rows: "tbody tr", pills: "tbody tr td:nth-child(2) > *" },
    hide: ["pills"],
  });
}

// ── Sources ──────────────────────────────────────────────────────────
if (want("sources")) {
  console.log("sources");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open("/app/sources");
  await grab("sources_verdict", page.locator('section[aria-label="Verdict"]').first());
  await grab("sources_table", page.locator("section", { has: page.locator("table") }).first(), {
    parts: { rows: "tbody tr" },
    hide: [],
  });
}

// ── Content: what to write next ──────────────────────────────────────
if (want("content")) {
  console.log("content");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open("/app/content");
  await grab("write_first", card("Write for these questions first"), {
    parts: {
      questions: {
        text: [
          "What is the best AI visibility monitoring software right now?",
          "What are the top AI search monitoring tools available?",
          "What are the best affordable Profound alternatives for AI search tracking?",
          "Best Otterly.AI alternatives for marketing agencies",
        ],
      },
      write: 'a[href*="/app/content/new"]',
    },
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(OUT, "content_wide.png"), animations: "disabled" });
  manifest.content_wide = { w: 1440, h: 1000, dpr: DPR, hasBase: false, parts: {} };
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
await browser.close();
console.log("done");
