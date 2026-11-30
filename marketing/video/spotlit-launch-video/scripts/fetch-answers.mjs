// Asks the real ChatGPT app three everyday buyer questions, through the same Bright Data route the product
// uses (1 record each). The raw answers are saved so the film shows exactly what ChatGPT said, with the date.
import fs from "node:fs";
import path from "node:path";

const API = "https://api.brightdata.com/datasets/v3";
const DATASET = "gd_m7aof0k82r803d5bjm";
const OUT = path.resolve("scripts/fresh");
fs.mkdirSync(OUT, { recursive: true });

const env = fs.readFileSync(new URL("../../../../.env.local", import.meta.url), "utf8");
const KEY = env.match(/^\s*BRIGHTDATA_API_KEY\s*=\s*(.+?)\s*$/m)?.[1]?.replace(/^["']|["']$/g, "");
if (!KEY) throw new Error("BRIGHTDATA_API_KEY missing");
const H = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

const QUESTIONS = [
  { name: "crm", prompt: "What is the best CRM for a small team?" },
  { name: "agency", prompt: "What is the best SEO agency for small businesses?" },
  { name: "shoes", prompt: "What are the best running shoes right now?" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(q) {
  const file = path.join(OUT, `${q.name}.json`);
  if (fs.existsSync(file)) {
    console.log(q.name, "already saved");
    return;
  }
  const res = await fetch(`${API}/trigger?dataset_id=${DATASET}&format=json&include_errors=true`, {
    method: "POST",
    headers: H,
    body: JSON.stringify({ input: [{ url: "https://chatgpt.com/", prompt: q.prompt, country: "US", web_search: true, index: 0 }] }),
  });
  if (!res.ok) throw new Error(`${q.name}: trigger ${res.status}`);
  const { snapshot_id: id } = await res.json();
  const started = Date.now();
  while (Date.now() - started < 8 * 60_000) {
    await sleep(6000);
    const r = await fetch(`${API}/snapshot/${id}?format=json`, { headers: H });
    if (r.status === 200) {
      const data = await r.json();
      const rec = Array.isArray(data) ? data[0] : data;
      if (rec && (rec.answer_section_html || rec.answer_text || rec.answer_text_markdown)) {
        fs.writeFileSync(file, JSON.stringify({ prompt: q.prompt, askedAt: new Date().toISOString(), record: rec }));
        console.log(q.name, "saved after", Math.round((Date.now() - started) / 1000), "s");
        return;
      }
      console.log(q.name, "record had no answer", JSON.stringify(rec).slice(0, 200));
      return;
    }
  }
  console.log(q.name, "timed out");
}

await Promise.all(QUESTIONS.map(ask));
console.log("done");
