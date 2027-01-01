"use client";

import { useMemo, useState } from "react";
import { Card, DownloadButton, Stat, toCsv } from "../ui";

const BOTS: [name: string, re: RegExp, who: string, job: string][] = [
  ["ChatGPT-User", /ChatGPT-User/i, "OpenAI", "Opens a page while a person is asking"],
  ["OAI-SearchBot", /OAI-SearchBot/i, "OpenAI", "Finds pages for ChatGPT search"],
  ["GPTBot", /GPTBot/i, "OpenAI", "Collects text for training"],
  ["Claude-User", /Claude-User/i, "Anthropic", "Opens a page while a person is asking"],
  ["Claude-SearchBot", /Claude-SearchBot/i, "Anthropic", "Finds pages for Claude's search"],
  ["ClaudeBot", /ClaudeBot|anthropic-ai/i, "Anthropic", "Collects text for training"],
  ["Perplexity-User", /Perplexity-User/i, "Perplexity", "Opens a page while a person is asking"],
  ["PerplexityBot", /PerplexityBot/i, "Perplexity", "Finds pages for Perplexity"],
  ["Googlebot", /Googlebot/i, "Google", "Google Search, AI Overviews and AI Mode"],
  ["Bingbot", /bingbot/i, "Microsoft", "Bing and Copilot"],
  ["Meta", /meta-external(agent|fetcher)/i, "Meta", "Meta AI"],
  ["Applebot", /Applebot/i, "Apple", "Siri and Spotlight"],
  ["Amazonbot", /Amazonbot/i, "Amazon", "Alexa and Amazon"],
  ["Bytespider", /Bytespider/i, "ByteDance", "Collects text for training"],
  ["CCBot", /CCBot/i, "Common Crawl", "Open web archive many AI models use"],
  ["MistralAI-User", /MistralAI-User/i, "Mistral", "Opens a page while a person is asking"],
  ["DuckAssistBot", /DuckAssistBot/i, "DuckDuckGo", "DuckDuckGo's AI answers"],
];
const LIVE = new Set(["ChatGPT-User", "Claude-User", "Perplexity-User", "MistralAI-User"]);

function read(text: string) {
  const bots = new Map<string, { n: number; bad: number }>();
  const pages = new Map<string, { n: number; live: number; bots: Set<string> }>();
  const codes = new Map<string, { n: number; bots: Set<string>; path: string }>();
  let lines = 0;
  let hits = 0;
  for (const l of text.split("\n")) {
    if (!l.trim()) continue;
    lines++;
    const b = BOTS.find(([, re]) => re.test(l));
    if (!b) continue;
    hits++;
    const req = /"(?:GET|HEAD|POST|OPTIONS) (\S+)[^"]*"\s+(\d{3})/.exec(l);
    const path = (req?.[1] ?? /"(?:path|url|uri|request_uri|requestPath|ClientRequestURI|ClientRequestPath)"\s*:\s*"([^"]+)"/i.exec(l)?.[1] ?? /\b(?:GET|HEAD)[\s,"]+(\/[^\s",]*)/.exec(l)?.[1] ?? "").split("?")[0];
    const code = req?.[2] ?? /"(?:status|statusCode|status_code|responseStatusCode|EdgeResponseStatus)"\s*:\s*"?(\d{3})/i.exec(l)?.[1] ?? /(?:^|[\s,])([1-5]\d\d)(?=[\s,]|$)/.exec(l)?.[1] ?? "";
    const row = bots.get(b[0]) ?? { n: 0, bad: 0 };
    row.n++;
    if (/^[45]/.test(code)) {
      row.bad++;
      const c = codes.get(`${code} ${path}`) ?? { n: 0, bots: new Set<string>(), path };
      c.n++;
      c.bots.add(b[0]);
      codes.set(`${code} ${path}`, c);
    }
    bots.set(b[0], row);
    if (path && !/\.(js|css|png|jpe?g|svg|webp|gif|ico|woff2?)$/i.test(path)) {
      const p = pages.get(path) ?? { n: 0, live: 0, bots: new Set<string>() };
      p.n++;
      if (LIVE.has(b[0])) p.live++;
      p.bots.add(b[0]);
      pages.set(path, p);
    }
  }
  return {
    lines,
    hits,
    bots: [...bots].sort((a, b) => b[1].n - a[1].n),
    pages: [...pages].sort((a, b) => b[1].live - a[1].live || b[1].n - a[1].n),
    errors: [...codes].sort((a, b) => b[1].n - a[1].n),
  };
}

const SAMPLE = `203.0.113.7 - - [02/Jan/2027:08:11:02 +0000] "GET /pricing HTTP/1.1" 200 18211 "-" "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)"
203.0.113.8 - - [02/Jan/2027:08:12:41 +0000] "GET /blog/setup-guide HTTP/1.1" 200 22014 "-" "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)"
203.0.113.9 - - [02/Jan/2027:08:14:09 +0000] "GET /docs/old-api HTTP/1.1" 404 512 "-" "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)"
198.51.100.4 - - [02/Jan/2027:08:15:30 +0000] "GET / HTTP/1.1" 200 15120 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36"
203.0.113.7 - - [02/Jan/2027:08:16:55 +0000] "GET /pricing HTTP/1.1" 200 18211 "-" "Mozilla/5.0 (compatible; Claude-User/1.0; +Claude-User@anthropic.com)"
203.0.113.5 - - [02/Jan/2027:08:19:12 +0000] "GET /compare HTTP/1.1" 403 310 "-" "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)"`;

const th = "whitespace-nowrap border-b border-white/[0.1] pb-2.5 pr-5 text-body-13 font-[500] text-ink-muted";
const td = "border-b border-white/[0.05] py-2.5 pr-5 align-top text-ink-secondary [overflow-wrap:anywhere]";
function Table({ label, cols, rows }: { label: string; cols: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full border-collapse text-left text-body-15">
        <thead><tr>{cols.map((c) => <th key={c} scope="col" className={th}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={`${td} ${k === 0 ? "min-w-[9rem] !text-ink" : ""}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function BotLog() {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const r = useMemo(() => (text.trim() ? read(text) : null), [text]);
  const open = async (f?: File) => {
    setError("");
    if (!f) return;
    if (/\.(gz|zip)$/i.test(f.name)) return setError("Unpack the file first. We can't read .gz or .zip.");
    if (f.size > 50_000_000) return setError("That file is over 50 MB. Use the log of one day.");
    setText(await f.text());
    setName(f.name);
  };
  return (
    <div className="grid gap-4 text-left">
      <Card>
        <label htmlFor="log" className="mb-2 block text-body-15 font-[500] text-ink">Paste lines from your server log</label>
        <textarea id="log" rows={7} value={name ? "" : text} onChange={(e) => { setName(""); setText(e.target.value); }} placeholder={name ? `Reading ${name}` : '203.0.113.7 - - [02/Jan/2027:08:11:02 +0000] "GET /pricing HTTP/1.1" 200 …'} spellCheck={false} className="block w-full resize-y rounded-[12px] bg-white/[0.035] px-4 py-3 font-mono text-[16px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] placeholder:text-ink-faint focus:shadow-[inset_0_0_0_1px_rgb(236_208_140/0.6),0_0_0_3px_rgb(236_208_140/0.1)] focus:outline-none sm:text-[13px]" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="btn-ghost inline-flex min-h-11 cursor-pointer items-center rounded-[10px] px-4 text-body-15 font-[500] focus-within:ring-2 focus-within:ring-accent">
            Choose a log file
            <input type="file" accept=".log,.txt,.csv,.json,.jsonl,.ndjson" className="sr-only" onChange={(e) => open(e.target.files?.[0])} />
          </label>
          <button type="button" onClick={() => { setName(""); setError(""); setText(SAMPLE); }} className="btn-ghost inline-flex min-h-11 cursor-pointer items-center rounded-[10px] px-4 text-body-15 font-[500]">Try an example</button>
          {text && <button type="button" onClick={() => { setText(""); setName(""); }} className="min-h-11 cursor-pointer px-2 text-body-15 text-ink-secondary underline underline-offset-4 hover:text-ink">Clear</button>}
          <p className="text-body-13 text-ink-muted">Your log stays in your browser. Nothing is sent.</p>
        </div>
        {error && <p role="alert" className="mt-3 text-body-15 text-danger">{error}</p>}
      </Card>

      {r && (
        <>
          <Card title={r.hits ? `${r.hits.toLocaleString("en-US")} visits by bots` : "No AI or search bot in these lines"}>
            <dl className="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr))]" aria-live="polite">
              <Stat label="Lines read" value={r.lines.toLocaleString("en-US")} />
              <Stat label="Different bots" value={r.bots.length} />
              <Stat label="Live visits for a person" value={r.bots.filter(([n]) => LIVE.has(n)).reduce((a, [, x]) => a + x.n, 0).toLocaleString("en-US")} />
              <Stat label="Errors the bots got" value={r.bots.reduce((a, [, x]) => a + x.bad, 0).toLocaleString("en-US")} />
            </dl>
            {!r.hits && <p className="mt-4 text-body-15 text-ink-secondary">Check that your log saves the browser name (user agent). Without it nobody can tell who visited.</p>}
          </Card>
          {r.bots.length > 0 && (
            <Card title="Who came" actions={<DownloadButton name="ai-bots.csv" type="text/csv" label="Download CSV" content={toCsv(["Bot", "Company", "Visits", "Errors", "Job"], r.bots.map(([n, x]) => { const b = BOTS.find((y) => y[0] === n)!; return [n, b[2], String(x.n), String(x.bad), b[3]]; }))} />}>
              <Table label="Bots" cols={["Bot", "Visits", "Errors", "What it does"]} rows={r.bots.map(([n, x]) => [n, x.n.toLocaleString("en-US"), x.bad.toLocaleString("en-US"), BOTS.find((y) => y[0] === n)![3]])} />
            </Card>
          )}
          {r.pages.length > 0 && (
            <Card title="Pages they read" note="Pages opened for a person who was asking come first. Keep those correct and up to date.">
              <Table label="Pages" cols={["Page", "Live visits", "All visits", "Bots"]} rows={r.pages.slice(0, 30).map(([p, x]) => [p, String(x.live), String(x.n), [...x.bots].join(", ")])} />
            </Card>
          )}
          {r.errors.length > 0 && (
            <Card title="Fix these" note="The bot asked for the page and got an error. 404: redirect it. 403: your firewall blocks the bot. 5xx: your server failed.">
              <Table label="Errors" cols={["Page", "Error", "Times", "Bots"]} rows={r.errors.slice(0, 30).map(([k, x]) => [x.path || "-", k.slice(0, 3), String(x.n), [...x.bots].join(", ")])} />
            </Card>
          )}
        </>
      )}
    </div>
  );
}
