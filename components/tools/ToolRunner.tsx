"use client";

import { useState } from "react";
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
}

type Result = CrawlerResult | GeneratorResult;

function isCrawler(r: Result): r is CrawlerResult {
  return "bots" in r;
}

function CopyBlock({ content, label }: { content: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="rounded-card border border-hairline">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
        <p className="label-mono text-ink-faint">{label}</p>
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="label-mono cursor-pointer rounded-sm border border-hairline px-3 py-1 text-ink-secondary transition-colors hover:border-accent hover:text-accent"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-ink-secondary">
        {content}
      </pre>
    </div>
  );
}

function BotRow({ bot }: { bot: BotCrawlResult }) {
  const blocked = bot.httpBlocked || bot.robotsBlocked;
  const reason = bot.robotsBlocked
    ? "blocked in robots.txt"
    : bot.httpBlocked
      ? `HTTP ${bot.httpStatus}`
      : bot.httpStatus === 0
        ? "no response"
        : `HTTP ${bot.httpStatus}`;

  return (
    <div className="flex items-center gap-3 border-b border-hairline py-2.5 last:border-b-0">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          blocked ? "bg-red-400" : "bg-emerald-500"
        }`}
      />
      <span className="flex-1 font-mono text-[12px] text-ink">{bot.name}</span>
      <span className="text-[11px] text-ink-faint">{reason}</span>
      <span
        className={`label-mono w-16 text-right ${
          blocked ? "text-red-400" : "text-emerald-500"
        }`}
      >
        {blocked ? "blocked" : "allowed"}
      </span>
    </div>
  );
}

export default function ToolRunner({
  tool,
  placeholder = "yourdomain.com",
  cta = "Run check",
}: {
  tool: ToolId;
  placeholder?: string;
  cta?: string;
}) {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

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
    <div className="grid gap-6">
      <form onSubmit={run} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={domain}
          onChange={e => setDomain(e.target.value)}
          placeholder={placeholder}
          aria-label="Domain"
          className="flex-1 rounded-control border border-hairline bg-surface-alt px-4 py-3 text-body-15 text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading || !domain.trim()}
          className="shrink-0 cursor-pointer rounded-control bg-accent px-6 py-3 text-body-13 font-[590] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Checking…" : cta}
        </button>
      </form>

      {error && (
        <p className="rounded-card border border-red-400/30 bg-red-400/5 px-4 py-3 text-body-13 text-red-400">
          {error}
        </p>
      )}

      {result && isCrawler(result) && (
        <div className="grid gap-4">
          <div
            className={`rounded-card border p-5 ${
              result.blockedCount > 0
                ? "border-red-400/30 bg-red-400/5"
                : "border-hairline"
            }`}
          >
            <p className="text-title-24 font-[650] text-ink">
              {result.blockedCount > 0
                ? `${result.blockedCount} of ${result.bots.length} AI crawlers blocked`
                : "All AI crawlers can reach your site"}
            </p>
            <p className="mt-1 text-body-13 text-ink-secondary">
              {result.robotsTxtExists
                ? `We read ${result.domain}/robots.txt and requested your homepage as each bot.`
                : `No robots.txt found at ${result.domain}. We requested your homepage as each bot.`}
            </p>
          </div>

          <div className="rounded-card border border-hairline px-5 py-2">
            {result.bots.map(b => (
              <BotRow key={b.name} bot={b} />
            ))}
          </div>

          {result.patch && (
            <>
              <p className="text-body-13 text-ink-secondary">
                Add this to your <code className="text-ink">robots.txt</code> to
                unblock them:
              </p>
              <CopyBlock content={result.patch.content} label="robots.txt" />
            </>
          )}
        </div>
      )}

      {result && !isCrawler(result) && (
        <div className="grid gap-4">
          <p className="text-body-13 text-ink-secondary">
            Generated for <span className="text-ink">{result.brandName}</span>
            {!result.derivedFromSite && (
              <span className="text-ink-faint">
                {" "}
                — we couldn&apos;t read a description from the site, so edit
                the text before publishing.
              </span>
            )}
          </p>
          <CopyBlock
            content={result.artefact.content}
            label={result.artefact.type}
          />
        </div>
      )}
    </div>
  );
}
