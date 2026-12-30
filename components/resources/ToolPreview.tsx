import type { CSSProperties } from "react";
import type { ToolId } from "@/lib/tools";
import type { FreeToolId } from "@/components/resources/tools";
import { compare, money } from "@/lib/calc/visibility";
import { feeRows } from "@/lib/calc/fees";
import { instantTopics } from "@/lib/shortlists/instant";
import InView from "@/components/site/InView";
import { Window } from "@/components/site/fragments";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Static pictures of what each tool hands back. Illustrative only — the
   site's one fictional brand (lib/demo-data.ts) — and always labelled, so a
   preview is never read as someone's real result. */

const D = DEMO_SCAN.domain;
const NAME = DEMO_SCAN.brandName;

type Kind = "c" | "k" | "j" | "h" | "a" | "q" | "l" | "";

export const TOOL_CODE: Partial<Record<ToolId, { file: string; lines: [Kind, string][] }>> = {
  "robots-txt": {
    file: "robots.txt",
    lines: [
      ["c", "# Allow PerplexityBot to crawl your site"],
      ["k", "User-agent:| PerplexityBot"],
      ["k", "Allow:| /"],
      ["", ""],
      ["c", "# Allow GPTBot to crawl your site"],
      ["k", "User-agent:| GPTBot"],
      ["k", "Allow:| /"],
    ],
  },
  "llms-txt": {
    file: "llms.txt",
    lines: [
      ["h", `# ${NAME}`],
      ["", ""],
      ["q", "> Email marketing for small teams"],
      ["", ""],
      ["a", "## Docs"],
      ["", ""],
      ["l", `- [Homepage](https://${D})`],
      ["l", `- [About](https://${D}/about)`],
    ],
  },
  "schema-generator": {
    file: "Organization JSON-LD",
    lines: [
      ["c", '<script type="application/ld+json">'],
      ["", "{"],
      ["j", '  "@context":| "https://schema.org",'],
      ["j", '  "@type":| "Organization",'],
      ["j", `  "name":| "${NAME}",`],
      ["j", `  "url":| "https://${D}",`],
      ["j", '  "sameAs":| []'],
    ],
  },
};

function Line({ kind, text }: { kind: Kind; text: string }) {
  if (kind === "k" || kind === "j") {
    const [key, value] = text.split("|");
    return (
      <>
        <span className="text-accent">{key}</span>
        <span className="text-ink">{value}</span>
      </>
    );
  }
  const cls: Record<string, string> = {
    c: "text-ink-muted",
    h: "font-[550] text-ink",
    a: "font-[550] text-accent",
    q: "text-ink",
    l: "text-ink-secondary",
  };
  return <span className={cls[kind] ?? "text-ink-secondary"}>{text || " "}</span>;
}

const BOTS: [string, boolean][] = [
  ["GPTBot", true],
  ["ClaudeBot", true],
  ["PerplexityBot", false],
  ["OAI-SearchBot", true],
];

/* The newer tools show a real result (prices) or sample questions as rows. */
const ROWS: Partial<Record<FreeToolId, { title: string; tag: string; rows: [string, string][] }>> = {
  "visibility-checker": {
    title: "Help desk for SaaS",
    tag: "Real answers",
    rows: (() => {
      const t = instantTopics().find((x) => x.slug === "best-help-desk-software-for-saas")!;
      return t.tools.slice(0, 4).map((x): [string, string] => [x.name, `${x.runs} of ${t.answers}`]);
    })(),
  },
  "question-finder": {
    title: D,
    tag: "Sample · fictional brand",
    rows: [
      ["Best email tool for small teams", "Best"],
      ["Cheapest email tool that is good", "Price"],
      ["Mailchimp alternatives", "Switching"],
      ["Email tool for online shops", "Buyer"],
    ],
  },
  "claude-skill": {
    title: "SKILL.md",
    tag: "What it does",
    rows: [
      ["Learn the product", "Step 1"],
      ["Write 10 buyer questions", "Step 2"],
      ["Check AI can read the site", "Step 3"],
      ["Find the pages behind answers", "Step 4"],
    ],
  },
  "cost-calculator": {
    title: "50 questions, daily, 3 apps",
    tag: "Real prices",
    rows: compare({ questions: 50, daily: true, apps: ["chatgpt", "aimode", "gemini"] })
      .fits.slice(0, 4)
      .map((f) => [f.tool.name, money(f.price)]),
  },
  "fee-calculator": {
    title: "$10,000 a month",
    tag: "Real fees",
    rows: feeRows({ volume: 10000, average: 50, foreign: 0 })
      .slice(0, 4)
      .map((r) => [r.name, `$${Math.round(r.month)}`]),
  },
};

/* Small card preview for the tools index. */
export default function ToolPreview({ id }: { id: FreeToolId }) {
  const simple = ROWS[id];
  const code = TOOL_CODE[id as ToolId];

  return (
    <div
      aria-hidden
      className="relative h-[184px] overflow-hidden rounded-[14px] bg-[#070707] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]"
    >
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2">
        <span className="font-mono text-[11.5px] text-ink-muted">{simple ? simple.title : code ? code.file : D}</span>
        <span className="text-[11px] text-ink-muted">{simple ? simple.tag : "Sample · fictional brand"}</span>
      </div>

      {simple ? (
        <ul className="px-3 py-2">
          {simple.rows.map(([name, value]) => (
            <li key={name} className="flex items-center justify-between gap-3 border-b border-white/[0.05] px-1 py-[7px] last:border-0">
              <span className="truncate text-[12.5px] text-ink">{name}</span>
              <span className="numeric shrink-0 text-[12px] text-ink-secondary">{value}</span>
            </li>
          ))}
        </ul>
      ) : code ? (
        <pre className="px-4 py-3 font-mono text-[11.5px] leading-[1.7]">
          {code.lines.map(([k, t], n) => (
            <span key={n} className="flex">
              <span className="w-6 shrink-0 select-none text-white/20">{n + 1}</span>
              <span className="whitespace-pre">
                <Line kind={k} text={t} />
              </span>
            </span>
          ))}
        </pre>
      ) : (
        <ul className="px-3 py-2">
          {BOTS.map(([name, ok]) => (
            <li key={name} className="flex items-center justify-between border-b border-white/[0.05] px-1 py-[7px] last:border-0">
              <span className="font-mono text-[12px] text-ink">{name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11.5px] font-[500] ${
                  ok ? "bg-accent/[0.12] text-accent" : "bg-danger/[0.12] text-danger"
                }`}
              >
                {ok ? "Allowed" : "Blocked"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* the panel sinks into the card rather than stopping at a hard edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#070707] to-transparent" />
    </div>
  );
}

/* Full-size sample output for a tool page: the generated file in an app
   window, lines typing in once on view. */
export function CodeSample({ id, className = "" }: { id: ToolId; className?: string }) {
  const code = TOOL_CODE[id];
  if (!code) return null;
  return (
    <InView className={className}>
      <Window title={code.file} bodyClassName="py-4">
        <pre className="overflow-x-auto font-mono text-[12.5px] leading-[1.8]">
          <code className="block min-w-fit">
            {code.lines.map(([k, t], n) => (
              <span
                key={n}
                className="fx-rise grid grid-cols-[2.75rem_minmax(0,1fr)] pr-5"
                style={{ "--i": n } as CSSProperties}
              >
                <span aria-hidden className="select-none pr-4 text-right text-white/25">
                  {n + 1}
                </span>
                <span className="whitespace-pre">
                  <Line kind={k} text={t} />
                </span>
              </span>
            ))}
          </code>
        </pre>
      </Window>
    </InView>
  );
}

/* Sample output of the AI crawler check, shaped like the real result card
   (components/tools/ToolRunner.tsx) and listing the same six crawlers
   the check really tests. */
const SAMPLE_BOTS: { name: string; by: string; ok: boolean; why: string }[] = [
  { name: "GPTBot", by: "OpenAI · model training", ok: true, why: "Server returned 200" },
  { name: "ChatGPT-User", by: "OpenAI · fetches pages for users", ok: true, why: "Server returned 200" },
  { name: "OAI-SearchBot", by: "OpenAI · ChatGPT search", ok: true, why: "Server returned 200" },
  { name: "ClaudeBot", by: "Anthropic · web crawler", ok: true, why: "Server returned 200" },
  { name: "PerplexityBot", by: "Perplexity · search index", ok: false, why: "Blocked in robots.txt" },
  { name: "Googlebot", by: "Google · Search crawler", ok: true, why: "Server returned 200" },
];

export function CrawlerSample({ className = "" }: { className?: string }) {
  const blocked = SAMPLE_BOTS.filter((b) => !b.ok).length;
  return (
    <InView className={className}>
      <Window title={`AI crawler check · ${D}`} bodyClassName="p-0">
        <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
          <div className="fx-rise" style={{ "--i": 0 } as CSSProperties}>
            <p className="text-body-15 font-[500] text-ink">
              {blocked} of {SAMPLE_BOTS.length} AI crawlers are blocked
            </p>
            <p className="mt-1 text-[12px] text-ink-muted">Read robots.txt and requested the homepage as each bot.</p>
          </div>
          <div aria-hidden className="flex shrink-0 gap-1 pt-1">
            {SAMPLE_BOTS.map((b, k) => (
              <span
                key={b.name}
                className={`fx-grow-y h-5 w-1.5 rounded-full ${b.ok ? "bg-accent" : "bg-danger"}`}
                style={{ "--i": k + 1 } as CSSProperties}
              />
            ))}
          </div>
        </div>
        <ul className="border-t border-white/[0.06]">
          {SAMPLE_BOTS.map((b, k) => (
            <li
              key={b.name}
              className="fx-rise flex items-center justify-between gap-3 border-b border-white/[0.05] px-4 py-2.5 last:border-0 sm:px-5"
              style={{ "--i": k + 2 } as CSSProperties}
            >
              <span className="min-w-0">
                <span className="block font-mono text-[12.5px] text-ink">{b.name}</span>
                <span className="block truncate text-[11px] text-ink-muted">{b.by}</span>
              </span>
              <span className="hidden flex-1 text-right text-[11px] text-ink-muted sm:block">{b.why}</span>
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-[500] ${
                  b.ok ? "bg-accent/[0.12] text-accent" : "bg-danger/[0.12] text-danger"
                }`}
              >
                {b.ok ? "Allowed" : "Blocked"}
              </span>
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}
