"use client";

import { useId, useState } from "react";
import Link from "next/link";
import * as m from "motion/react-m";
import { CTA } from "@/lib/site-data";
import type { ToolId } from "@/lib/tools";
import type { Artefact } from "@/lib/artefacts";
import type { BotCrawlResult } from "@/lib/diagnostics";

interface CrawlerResult {
  domain: string;
  robotsTxtExists: boolean;
  bots: BotCrawlResult[];
  blockedCount: number;
  patch: Artefact | null;
}

interface GeneratorResult {
  domain: string;
  brandName: string;
  artefact: Artefact;
  derivedFromSite: boolean;
  /** llms.txt only: what the site already serves at /llms.txt */
  existing?: {
    found: boolean;
    status: number;
    hasTitle: boolean;
    hasSummary: boolean;
    linkCount: number;
    bytes: number;
  };
}

type Result = CrawlerResult | GeneratorResult;

function isCrawler(r: Result): r is CrawlerResult {
  return "bots" in r;
}

/* Who runs each crawler, in a few words — so "OAI-SearchBot" means
   something to a marketer. Display only; the list of bots checked comes
   from the API response. */
const BOT_INFO: Record<string, string> = {
  GPTBot: "OpenAI · model training",
  "ChatGPT-User": "OpenAI · fetches pages for ChatGPT users",
  "OAI-SearchBot": "OpenAI · ChatGPT search",
  ClaudeBot: "Anthropic · web crawler",
  PerplexityBot: "Perplexity · search index",
  Googlebot: "Google · Search crawler",
  "Google-Extended": "Google · AI training control",
};

const FILE_LABEL: Record<string, string> = {
  "robots-txt": "robots.txt",
  "llms-txt": "llms.txt",
  "json-ld": "Organization JSON-LD",
};

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── icons ─────────────────────────────────────────────────────────── */

function Check({ size = 12, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function Cross({ size = 11, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className={className} aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function InfoIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.5" />
    </svg>
  );
}

/* ── the code panel ───────────────────────────────────────────────── */

/* Light, honest syntax tint. It only colours what is already there — the
   text copied is always the untouched artefact content. */
function tint(line: string, kind: string): React.ReactNode {
  if (kind === "robots-txt") {
    if (line.startsWith("#")) return <span className="text-ink-muted">{line}</span>;
    const kv = line.match(/^([A-Za-z-]+:)(.*)$/);
    if (kv) {
      return (
        <>
          <span className="text-accent">{kv[1]}</span>
          <span className="text-ink">{kv[2]}</span>
        </>
      );
    }
  }

  if (kind === "llms-txt") {
    if (line.startsWith("## ")) return <span className="font-[550] text-accent">{line}</span>;
    if (line.startsWith("# ")) return <span className="font-[550] text-ink">{line}</span>;
    if (line.startsWith("> ")) return <span className="text-ink">{line}</span>;
    const link = line.match(/^(- \[)(.+?)(\]\()(.+?)(\))$/);
    if (link) {
      return (
        <>
          <span className="text-ink-muted">{link[1]}</span>
          <span className="text-ink">{link[2]}</span>
          <span className="text-ink-muted">{link[3]}</span>
          <span className="text-accent">{link[4]}</span>
          <span className="text-ink-muted">{link[5]}</span>
        </>
      );
    }
  }

  if (kind === "json-ld") {
    if (line.trimStart().startsWith("<")) return <span className="text-ink-muted">{line}</span>;
    const kv = line.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
    if (kv) {
      return (
        <>
          {kv[1]}
          <span className="text-accent">{kv[2]}</span>
          <span className="text-ink-muted">{kv[3]}</span>
          <span className="text-ink">{kv[4]}</span>
        </>
      );
    }
  }

  return line;
}

function CodePanel({ content, kind }: { content: string; kind: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const lines = content.replace(/\n$/, "").split("\n");
  const label = FILE_LABEL[kind] ?? kind;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  };

  return (
    <div className="overflow-hidden rounded-[16px] bg-[#070707] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),0_24px_60px_-30px_rgb(0_0_0/0.9)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] py-2 pl-4 pr-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
          </span>
          <span className="truncate font-mono text-[12.5px] text-ink-secondary">{label}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-body-13 font-[500] transition-colors duration-200 ${
            state === "copied"
              ? "bg-accent/15 text-accent"
              : "bg-white/[0.05] text-ink-secondary hover:bg-white/[0.09] hover:text-ink"
          }`}
        >
          {state === "copied" ? (
            <>
              <Check size={12} /> Copied
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="9" y="9" width="11" height="11" rx="2.5" />
                <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
              </svg>
              {state === "failed" ? "Copy failed" : "Copy"}
            </>
          )}
          <span className="sr-only"> {label}</span>
        </button>
      </div>
      <span role="status" className="sr-only">
        {state === "copied" ? `${label} copied to clipboard` : state === "failed" ? "Copy failed. Select the text and copy it manually." : ""}
      </span>

      <pre className="overflow-x-auto py-4 font-mono text-[12.5px] leading-[1.75] text-ink-secondary">
        <code className="block min-w-fit">
          {lines.map((line, i) => (
            <span key={i} className="grid grid-cols-[2.75rem_minmax(0,1fr)] pr-5">
              <span aria-hidden className="select-none pr-4 text-right text-white/25">
                {i + 1}
              </span>
              <span className="whitespace-pre-wrap break-words">{tint(line, kind) || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/* ── crawler result ───────────────────────────────────────────────── */

type BotState = "allowed" | "blocked" | "unknown";

function botState(bot: BotCrawlResult): BotState {
  if (bot.httpBlocked || bot.robotsBlocked) return "blocked";
  if (bot.httpStatus === 0) return "unknown";
  return "allowed";
}

function reasonFor(bot: BotCrawlResult): React.ReactNode {
  if (bot.robotsBlocked && bot.httpBlocked) {
    return (
      <>
        robots.txt, and server returned <span className="numeric">{bot.httpStatus}</span>
      </>
    );
  }
  if (bot.robotsBlocked) return "Blocked in robots.txt";
  if (bot.httpStatus === 0) return "No response in time";
  return (
    <>
      Server returned <span className="numeric">{bot.httpStatus}</span>
    </>
  );
}

const PILL: Record<BotState, { label: string; cls: string }> = {
  allowed: { label: "Allowed", cls: "bg-accent/[0.12] text-accent" },
  blocked: { label: "Blocked", cls: "bg-danger/[0.12] text-danger" },
  unknown: { label: "No response", cls: "bg-white/[0.06] text-ink-muted" },
};

function BotRow({ bot, index }: { bot: BotCrawlResult; index: number }) {
  const state = botState(bot);
  const pill = PILL[state];

  return (
    <m.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08 + index * 0.05, ease: EASE }}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-white/[0.05] px-5 py-3.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,12.5rem)_auto] sm:px-6"
    >
      <span className="min-w-0">
        <span className="block font-mono text-[13px] text-ink">{bot.name}</span>
        {BOT_INFO[bot.name] && (
          <span className="mt-0.5 block text-body-13 text-ink-muted">{BOT_INFO[bot.name]}</span>
        )}
      </span>
      <span className="order-last col-span-2 text-body-13 text-ink-muted sm:order-none sm:col-span-1">
        {reasonFor(bot)}
      </span>
      <span className={`inline-flex items-center gap-1.5 justify-self-end rounded-full px-2.5 py-1 text-body-13 font-[500] ${pill.cls}`}>
        {state === "allowed" && <Check size={11} />}
        {state === "blocked" && <Cross size={10} />}
        {pill.label}
      </span>
    </m.li>
  );
}

function CrawlerReport({ result }: { result: CrawlerResult }) {
  const states = result.bots.map(botState);
  const total = result.bots.length;
  const unknown = states.filter((s) => s === "unknown").length;
  const httpBlocked = result.bots.filter((b) => b.httpBlocked);
  const httpCodes = [...new Set(httpBlocked.map((b) => b.httpStatus))].join(" or ");
  const blocked = result.blockedCount > 0;

  const headline = blocked
    ? `${result.blockedCount} of ${total} AI crawlers are blocked`
    : unknown > 0
      ? "No AI crawlers are blocked"
      : `All ${total} AI crawlers can reach your site`;

  return (
    <div className="grid gap-4">
      <section aria-labelledby="crawler-result" className="surface-premium overflow-hidden rounded-[20px]">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="flex min-w-0 gap-4">
            <span
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                blocked ? "bg-danger/[0.12] text-danger" : "bg-accent/[0.12] text-accent"
              }`}
            >
              {blocked ? <Cross size={15} /> : <Check size={16} />}
            </span>
            <div className="min-w-0">
              <h2 id="crawler-result" className="text-title-24 text-ink">
                {headline}
              </h2>
              <p className="mt-1.5 text-body-15 text-ink-secondary">
                {result.robotsTxtExists
                  ? <>We read <span className="font-mono text-[13px] text-ink">{result.domain}/robots.txt</span> and requested your homepage as each bot.</>
                  : <>No robots.txt found at <span className="font-mono text-[13px] text-ink">{result.domain}</span>. We requested your homepage as each bot.</>}
                {unknown > 0 && !blocked && (
                  <> {unknown} didn&apos;t answer in time, so we couldn&apos;t confirm {unknown === 1 ? "it" : "them"}.</>
                )}
              </p>
            </div>
          </div>

          {/* one mark per crawler — the verdict at a glance */}
          <div aria-hidden className="flex shrink-0 gap-1 sm:mt-2">
            {states.map((s, i) => (
              <m.span
                key={i}
                initial={{ scaleY: 0.3, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.05, ease: EASE }}
                className={`h-6 w-2 rounded-full ${
                  s === "blocked" ? "bg-danger" : s === "allowed" ? "bg-accent" : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>

        <ul className="border-t border-white/[0.06]">
          {result.bots.map((b, i) => (
            <BotRow key={b.name} bot={b} index={i} />
          ))}
        </ul>
      </section>

      {httpBlocked.length > 0 && (
        <p className="flex gap-3 rounded-[16px] border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 text-body-15 text-ink-secondary">
          <InfoIcon className="mt-[3px] shrink-0 text-ink-muted" />
          <span>
            {httpBlocked.length === total ? "Every crawler" : httpBlocked.map((b) => b.name).join(", ")}{" "}
            {httpBlocked.length === 1 || httpBlocked.length === total ? "was" : "were"} refused
            by your server (HTTP <span className="numeric">{httpCodes}</span>). That
            block usually sits in a firewall, CDN or hosting setting, so robots.txt
            lines alone won&apos;t lift it.
          </span>
        </p>
      )}

      {result.patch ? (
        <div className="grid gap-3">
          <p className="text-body-15 text-ink-secondary">
            Add these lines to your <span className="font-mono text-[13px] text-ink">robots.txt</span> to let them in:
          </p>
          <CodePanel content={result.patch.content} kind={result.patch.type} />
          <p className="text-body-13 text-ink-muted">
            If your file already has a group for one of these crawlers, change
            its Disallow line instead of adding a second group. Then run this
            check again.
          </p>
        </div>
      ) : (
        <p className="flex items-center gap-2.5 px-1 text-body-15 text-ink-secondary">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Check size={10} />
          </span>
          Nothing to add to robots.txt.
        </p>
      )}
    </div>
  );
}

/* ── generator result ─────────────────────────────────────────────── */

function nextStep(kind: string, domain: string): React.ReactNode {
  if (kind === "llms-txt") {
    return (
      <>
        Save it as a plain-text file at{" "}
        <span className="font-mono text-[13px] text-ink">https://{domain}/llms.txt</span>.
        Remove any linked page your site doesn&apos;t have, and add the pages
        that matter most.
      </>
    );
  }
  if (kind === "json-ld") {
    return (
      <>
        Paste it inside the <span className="font-mono text-[13px] text-ink">&lt;head&gt;</span>{" "}
        of your homepage. Add your social and review profile URLs to{" "}
        <span className="font-mono text-[13px] text-ink">sameAs</span>, then
        check it with a schema validator.
      </>
    );
  }
  return null;
}

/* The live-file check shown above an llms.txt draft. */
function LlmsTxtCheckList({ domain, check }: { domain: string; check: NonNullable<GeneratorResult["existing"]> }) {
  const rows: { ok: boolean; label: string }[] = check.found
    ? [
        { ok: true, label: `Found at ${domain}/llms.txt (${check.bytes.toLocaleString()} characters)` },
        { ok: check.hasTitle, label: check.hasTitle ? "Has a # title line" : "No # title line with your name" },
        { ok: check.hasSummary, label: check.hasSummary ? "Has a > one-line summary" : "No > summary line" },
        {
          ok: check.linkCount > 0,
          label: check.linkCount > 0 ? `Lists ${check.linkCount} page link${check.linkCount === 1 ? "" : "s"}` : "Lists no [page](url) links",
        },
      ]
    : [
        {
          ok: false,
          label: check.status
            ? `No llms.txt at ${domain}/llms.txt (it returned ${check.status === 200 ? "an HTML page" : check.status})`
            : `No llms.txt could be read at ${domain}/llms.txt`,
        },
      ];
  return (
    <div className="rounded-[14px] border border-white/[0.08] bg-white/[0.025] px-4 py-3">
      <p className="text-body-13 font-[550] text-ink">Your current llms.txt</p>
      <ul className="mt-2 grid gap-1.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-start gap-2.5 text-body-15 text-ink-secondary">
            <span className={`mt-[5px] shrink-0 ${r.ok ? "text-accent" : "text-ink-muted"}`}>
              {r.ok ? <Check size={11} /> : <Cross size={11} />}
            </span>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-body-13 text-ink-muted">
        {check.found ? "Below is a fresh draft from your homepage, to compare or replace it." : "Below is a draft you can publish."}
      </p>
    </div>
  );
}

function GeneratorReport({ result }: { result: GeneratorResult }) {
  const step = nextStep(result.artefact.type, result.domain);

  return (
    <section aria-labelledby="generator-result" className="surface-premium grid gap-4 rounded-[20px] p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1 pt-1">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/[0.12] text-accent">
          <Check size={12} />
        </span>
        <h2 id="generator-result" className="text-body-17 font-[500] text-ink">
          Generated for {result.brandName}
        </h2>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-0.5 font-mono text-[12px] text-ink-secondary">
          {result.domain}
        </span>
      </div>

      {result.existing && <LlmsTxtCheckList domain={result.domain} check={result.existing} />}

      {!result.derivedFromSite && (
        <p className="flex gap-3 rounded-[14px] border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-body-15 text-ink-secondary">
          <InfoIcon className="mt-[3px] shrink-0 text-ink-muted" />
          <span>
            We couldn&apos;t read a description from the site, so edit the text
            before publishing.
          </span>
        </p>
      )}

      <CodePanel content={result.artefact.content} kind={result.artefact.type} />

      {step && (
        <div className="flex gap-3 px-1 pb-1">
          <span className="mt-0.5 shrink-0 text-body-13 font-[550] text-accent">Next</span>
          <p className="text-body-15 text-ink-secondary">{step}</p>
        </div>
      )}
    </section>
  );
}

/* ── next step (Otterly: every result ends in one line that says what to
   do next) ── */

function NextStep() {
  return (
    <div className="mt-4 flex flex-col gap-4 rounded-[18px] border border-accent/25 bg-accent/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <p className="text-body-15 font-[550] text-ink">Track this every week</p>
        <p className="mt-0.5 text-body-13 text-ink-secondary">
          Free account, no card. The full scan also shows whether AI names you.
        </p>
      </div>
      <Link
        href={CTA.primaryHref}
        className="btn-primary group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
      >
        {CTA.primary}
        <Arrow />
      </Link>
    </div>
  );
}

/* ── loading ──────────────────────────────────────────────────────── */

function Pending({ domain, crawler }: { domain: string; crawler: boolean }) {
  return (
    <div className="surface-premium rounded-[20px] p-5 sm:p-6" aria-hidden>
      <p className="flex items-center gap-2.5 text-body-15 font-[500] text-ink">
        <span className="dot-ping inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span className="truncate">
          {crawler ? "Checking" : "Reading"} {domain}
        </span>
      </p>
      <div className="mt-5 grid gap-2.5">
        {Array.from({ length: crawler ? 6 : 5 }).map((_, i) => (
          <span
            key={i}
            className="h-3 animate-pulse rounded-full bg-white/[0.05]"
            style={{ width: `${crawler ? 92 - (i % 3) * 14 : 70 - (i % 4) * 12}%`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── the runner ───────────────────────────────────────────────────── */

const TRUST = ["Free", "No signup", "Results in seconds"];

export default function ToolRunner({
  tool,
  placeholder = "yourdomain.com",
  cta = "Run check",
  label = "Website to check",
}: {
  tool: ToolId;
  placeholder?: string;
  cta?: string;
  /** Accessible name for the input. */
  label?: string;
}) {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const inputId = useId();
  const errorId = useId();

  const crawlerTool = tool === "ai-crawler-check" || tool === "robots-txt";

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool, domain: domain.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl text-left">
      <form
        onSubmit={run}
        className="mx-auto max-w-[480px]"
      >
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        <div className="scan-field flex items-center gap-2 p-1 pl-3.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-muted" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          <input
            id={inputId}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder={placeholder}
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-10 min-w-0 flex-1 bg-transparent text-[16px] text-ink placeholder:text-ink-faint focus:outline-none focus-visible:shadow-none sm:text-[14px]"
          />
          <button
            type="submit"
            disabled={loading || !domain.trim()}
            className="btn-primary group inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 text-[14px] font-[500] sm:text-[13px]"
          >
            {loading ? "Checking…" : cta}
            {!loading && <Arrow />}
          </button>
        </div>

        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-1">
          {TRUST.map((t) => (
            <li key={t} className="flex items-center gap-1.5 text-[12px] text-ink-muted">
              <Check size={12} className="text-accent" />
              {t}
            </li>
          ))}
        </ul>
      </form>

      {/* announced to screen readers; the visible states are below */}
      <p className="sr-only" aria-live="polite">
        {loading
          ? `Checking ${domain.trim()}…`
          : result
            ? "Results are ready below."
            : ""}
      </p>

      <div className="mt-5 empty:hidden">
        {error && (
          <p
            id={errorId}
            role="alert"
            className="mx-auto flex max-w-xl items-start gap-3 rounded-[16px] border border-danger/25 bg-danger/[0.06] px-4 py-3 text-body-15 text-danger"
          >
            <InfoIcon className="mt-[3px] shrink-0" />
            {error}
          </p>
        )}

        {loading && <Pending domain={domain.trim()} crawler={crawlerTool} />}

        {result && (
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {isCrawler(result) ? (
              <CrawlerReport result={result} />
            ) : (
              <GeneratorReport result={result} />
            )}
            <NextStep />
          </m.div>
        )}
      </div>
    </div>
  );
}
