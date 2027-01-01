"use client";

import { useState } from "react";
import { Card, CopyButton } from "../ui";

/* The referrer names AI apps send. perplexity and copilot use more than one. */
const APPS: [name: string, re: string, on: boolean][] = [
  ["ChatGPT", "chatgpt\\.com|chat\\.openai\\.com", true],
  ["Perplexity", "perplexity\\.ai|perplexity$", true],
  ["Gemini", "gemini\\.google\\.com|bard\\.google\\.com", true],
  ["Microsoft Copilot", "copilot\\.microsoft\\.com|copilot\\.com|edgeservices\\.bing\\.com", true],
  ["Claude", "claude\\.ai", true],
  ["Grok", "grok\\.com|(^|\\.)x\\.ai", true],
  ["DeepSeek", "deepseek\\.com", true],
  ["Meta AI", "meta\\.ai", true],
  ["Mistral", "chat\\.mistral\\.ai", false],
  ["You.com", "(^|\\.)you\\.com", false],
  ["Poe", "(^|\\.)poe\\.com", false],
  ["Phind", "phind\\.com", false],
];

const Row = ({ title, text, note }: { title: string; text: string; note: string }) => (
  <div className="rounded-[14px] border border-white/[0.08] bg-black/30 p-4">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h4 className="text-body-15 font-[500] text-ink">{title}</h4>
        <p className="mt-0.5 text-body-13 text-ink-muted">{note}</p>
      </div>
      <CopyButton text={text} />
    </div>
    <p className="mt-3 break-all font-mono text-[13px] leading-relaxed text-ink-secondary">{text}</p>
  </div>
);

export default function AiTrafficFilter() {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(APPS.map(([n, , d]) => [n, d])));
  const [test, setTest] = useState("");
  const chosen = APPS.filter(([n]) => on[n]);
  const core = chosen.map(([, re]) => re).join("|");
  const regex = core ? `.*(${core}).*` : "";
  const lines = test.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 50);
  const who = (s: string) => chosen.find(([, re]) => new RegExp(re, "i").test(s))?.[0];
  return (
    <div className="grid items-start gap-4 text-left lg:grid-cols-2">
      <Card title="1. Choose the AI apps">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {APPS.map(([n]) => (
            <label key={n} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[12px] border border-white/[0.08] px-3.5 text-body-15 text-ink hover:border-white/20">
              <input type="checkbox" checked={on[n]} onChange={(e) => setOn((s) => ({ ...s, [n]: e.target.checked }))} className="h-4.5 w-4.5 shrink-0 accent-[var(--accent)]" />
              {n}
            </label>
          ))}
        </div>
        <label htmlFor="sources" className="mb-2 mt-6 block text-body-15 font-[500] text-ink">Test it with your own sources <span className="font-[400] text-ink-muted">(optional)</span></label>
        <textarea id="sources" rows={4} value={test} onChange={(e) => setTest(e.target.value.slice(0, 4000))} placeholder={"chatgpt.com / referral\nperplexity.ai / referral\ngoogle / organic"} className="block w-full resize-y rounded-[12px] bg-white/[0.035] px-4 py-3 text-[16px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] placeholder:text-ink-faint focus:shadow-[inset_0_0_0_1px_rgb(236_208_140/0.6),0_0_0_3px_rgb(236_208_140/0.1)] focus:outline-none" />
        {lines.length > 0 && (
          <ul className="mt-3 grid gap-1.5" aria-live="polite">
            {lines.map((l, i) => {
              const w = who(l);
              return (
                <li key={i} className="flex justify-between gap-3 text-body-15">
                  <span className="min-w-0 break-all text-ink-secondary">{l}</span>
                  <span className={w ? "shrink-0 text-accent" : "shrink-0 text-ink-muted"}>{w ?? "Not AI"}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Card title="2. Copy the filter">
        {regex ? (
          <div className="grid gap-3">
            <Row title="Google Analytics filter" note="Session source, matches regex" text={regex} />
            <Row title="Channel group rule" note="Name the channel AI assistants. Source matches regex" text={regex} />
            <Row title="Looker Studio field" note="Add it as a calculated field" text={`CASE WHEN REGEXP_MATCH(Session source, "(?i)${regex.replace(/\\/g, "\\\\")}") THEN "AI assistants" ELSE "Other" END`} />
          </div>
        ) : (
          <p className="text-body-15 text-ink-secondary">Choose at least one app.</p>
        )}
      </Card>
    </div>
  );
}
