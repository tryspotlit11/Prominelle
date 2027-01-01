/* The still picture that stands in for the homepage's live dashboard until it
   has loaded (components/home/AppDemo.tsx). Taken from /demo itself, so the
   picture and the live page match exactly.
   Run with the site up: node scripts/make-demo-poster.mjs [http://localhost:3000] */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9222 + Math.floor(Math.random() * 500);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "demo-poster-"));
const browser = spawn(chrome, ["--headless=new", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) {
  if (await fetch(`http://127.0.0.1:${port}/json/version`).then(() => true, () => false)) break;
  await sleep(250);
}

for (const s of [
  { file: "demo-desktop", width: 1440, height: 940, scale: 1.5, out: 2000 },
  { file: "demo-phone", width: 390, height: 780, scale: 2, out: 780 },
]) {
  const tab = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    waiting.get(m.id)?.(m.result);
  };
  const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  await send("Emulation.setDeviceMetricsOverride", { width: s.width, height: s.height, deviceScaleFactor: s.scale, mobile: s.width < 600 });
  await send("Page.navigate", { url: `${base}/demo` });
  await sleep(6000);
  await send("Runtime.evaluate", { expression: 'document.querySelector("nextjs-portal")?.remove()' });
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  await sharp(Buffer.from(data, "base64")).resize({ width: s.out }).webp({ quality: 82 }).toFile(`public/images/app/${s.file}.webp`);
  const m = await sharp(`public/images/app/${s.file}.webp`).metadata();
  console.log(s.file, m.width, m.height);
  ws.close();
}
browser.kill();
await sleep(500);
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
process.exit(0);
