"use client";

import { Fragment, useState } from "react";
import type { Block, CheckItem, Tone, ToolResult } from "@/lib/free-tools/types";
import { Card, CopyButton, DownloadButton, GooglePreview, Stat, toCsv } from "./ui";

const TONE: Record<Tone, { word: string; cls: string; path: string }> = {
  pass: { word: "Good", cls: "bg-accent/15 text-accent", path: "M20 6L9 17l-5-5" },
  warn: { word: "Improve", cls: "bg-white/[0.12] text-ink", path: "M12 6v7M12 17.5v.5" },
  fail: { word: "Fix", cls: "bg-danger/15 text-danger", path: "M18 6L6 18M6 6l12 12" },
  info: { word: "Info", cls: "bg-white/[0.07] text-ink-muted", path: "M12 11v6M12 7v.5" },
};

function Mark({ tone }: { tone: Tone }) {
  const t = TONE[tone];
  return (
    <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${t.cls}`}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={t.path} />
      </svg>
      <span className="sr-only">{t.word}:</span>
    </span>
  );
}

/** Under a shortened example: how much was left out. */
const More = ({ n }: { n?: number }) => (n ? <p className="mt-3 text-body-13 text-ink-muted">And {n.toLocaleString("en-US")} more in the full result.</p> : null);

function Checks({ items }: { items: CheckItem[] }) {
  return (
    <ul className="divide-y divide-white/[0.06]">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
          <Mark tone={it.tone} />
          <div className="min-w-0">
            <p className="text-body-15 font-[500] text-ink">{it.label}</p>
            {it.detail && <p className="mt-0.5 break-words text-body-13 text-ink-muted">{it.detail}</p>}
            {it.fix && it.tone !== "pass" && <p className="mt-1 break-words text-body-15 text-ink-secondary">{it.fix}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Makes web addresses clickable; everything else stays plain text. */
export function Linked({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s,]+)/g).map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white">
            {p}
          </a>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

const SHOW = 15;

function Table({ b }: { b: Extract<Block, { kind: "table" }> }) {
  const [open, setOpen] = useState(false);
  const rows = open ? b.rows : b.rows.slice(0, SHOW);
  const head = b.columns.some(Boolean);
  const isKeywords = b.columns[0] === "Keyword";
  return (
    <Card
      title={b.title}
      note={b.note}
      actions={
        b.csv ? (
          <>
            {isKeywords && <CopyButton text={b.rows.map((r) => r[0]).join("\n")} label="Copy all" />}
            <DownloadButton name={b.csv} type="text/csv" content={toCsv(b.columns, b.rows)} label="Download CSV" />
          </>
        ) : undefined
      }
    >
      <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6" tabIndex={0} role="region" aria-label={b.title}>
        <table className="w-full border-collapse text-left text-body-15">
          {head && (
            <thead>
              <tr>
                {b.columns.map((c, i) => (
                  <th key={i} scope="col" className="whitespace-nowrap border-b border-white/[0.1] pb-2.5 pr-5 text-body-13 font-[500] text-ink-muted">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-white/[0.05] last:border-0">
                {r.map((c, k) => (
                  <td key={k} className={`max-w-[26rem] py-2.5 pr-5 align-top [overflow-wrap:anywhere] ${k === 0 ? "min-w-[9rem] text-ink" : c.length > 24 ? "min-w-[12rem] text-ink-secondary" : "text-ink-secondary"} ${c === "Blocked" ? "font-[500] !text-danger" : ""}`}>
                    <Linked text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {b.rows.length > SHOW && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="btn-ghost mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-[9px] px-4 text-body-13 font-[500]">
          {open ? "Show less" : `Show all ${b.rows.length}`}
        </button>
      )}
      <More n={b.more} />
    </Card>
  );
}

function One({ b }: { b: Block }) {
  switch (b.kind) {
    case "checks":
      return (
        <Card title={b.title}>
          <Checks items={b.items} />
          <More n={b.more} />
        </Card>
      );
    case "table":
      return <Table b={b} />;
    case "code":
      return (
        <Card title={b.title} note={b.note} actions={<><CopyButton text={b.content} />{b.filename && <DownloadButton name={b.filename} content={b.content} />}</>}>
          <pre tabIndex={0} className="max-h-[28rem] overflow-auto rounded-[12px] border border-white/[0.08] bg-black/40 p-4 font-mono text-[13px] leading-[1.7] text-ink-secondary">{b.content}</pre>
        </Card>
      );
    case "list":
      return (
        <Card title={b.title} note={b.note} actions={b.items.length > 1 ? <CopyButton text={b.items.join("\n")} /> : undefined}>
          {b.items.length ? (
            <ul className="divide-y divide-white/[0.05]">
              {b.items.map((x, i) => (
                <li key={i} className="break-words py-2 text-body-15 text-ink-secondary first:pt-0 last:pb-0">{x}</li>
              ))}
            </ul>
          ) : (
            <p className="text-body-15 text-ink-muted">None</p>
          )}
          <More n={b.more} />
        </Card>
      );
    case "text": {
      const numbered = /^\d+$/.test(b.title);
      return (
        <section className="surface-premium rounded-[18px] p-4 text-left sm:p-5">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              {!numbered && <h3 className="mb-2 text-body-17 font-[500] text-ink">{b.title}</h3>}
              <p className="whitespace-pre-wrap break-words text-body-17 leading-relaxed text-ink">{b.content}</p>
              {b.note && <p className="mt-2 text-body-13 text-ink-muted">{b.note}</p>}
            </div>
            <CopyButton text={b.content} />
          </div>
        </section>
      );
    }
    case "snippet":
      return (
        <Card title={b.title}>
          <GooglePreview url={b.url} title={b.heading} description={b.description} />
        </Card>
      );
    case "note":
      return (
        <div className="flex gap-3.5 rounded-[16px] border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 text-left text-body-15 text-ink-secondary">
          <Mark tone={b.tone} />
          <p className="min-w-0 break-words">
            <Linked text={b.text} />
          </p>
        </div>
      );
  }
}

function Ring({ score }: { score: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? "var(--accent)" : score >= 55 ? "var(--signal-mid)" : "var(--danger)";
  return (
    <div className="relative h-28 w-28 shrink-0" role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} />
      </svg>
      <span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="numeric text-[30px] font-[500] leading-none text-ink">{score}</span>
        <span className="mt-1 text-[12px] text-ink-muted">of 100</span>
      </span>
    </div>
  );
}

export default function Results({ result, example = false }: { result: ToolResult; example?: boolean }) {
  /* inside the saved example the page already has a heading above it */
  const H = example ? "h3" : "h2";
  return (
    <div className="grid gap-4">
      <section className="surface-premium rounded-[20px] p-5 text-left sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {result.score !== undefined && <Ring score={result.score} />}
          <div className="min-w-0">
            <H className="break-words text-title-24 text-ink">{result.headline}</H>
            {result.sub && <p className="mt-1.5 break-words text-body-15 text-ink-secondary">{result.sub}</p>}
          </div>
        </div>
        {result.stats && result.stats.length > 0 && (
          <dl className="mt-5 grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr))]">
            {result.stats.map((s) => (
              <Stat key={s.label} {...s} />
            ))}
          </dl>
        )}
      </section>
      {result.blocks.map((b, i) => (
        <One key={i} b={b} />
      ))}
    </div>
  );
}
