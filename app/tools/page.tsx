import type { Metadata } from "next";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";

export const metadata: Metadata = {
  title: "Free AI Visibility Tools — ReachRadar",
  description:
    "Free, instant checks and generators for AI visibility: crawler access, llms.txt, Organization schema, and robots.txt rules. No signup.",
};

const TOOLS = [
  {
    href: "/tools/ai-crawler-check",
    name: "AI Crawler Check",
    line: "Can GPTBot, ClaudeBot and PerplexityBot actually reach your site?",
    note: "Start here",
  },
  {
    href: "/tools/robots-txt",
    name: "robots.txt for AI",
    line: "Generate the rules that unblock the crawlers blocking you today.",
  },
  {
    href: "/tools/llms-txt",
    name: "llms.txt generator",
    line: "Draft the file that tells AI models what your site is.",
  },
  {
    href: "/tools/schema-generator",
    name: "Schema generator",
    line: "Valid Organization JSON-LD, generated from your homepage.",
  },
];

export default function ToolsIndex() {
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="label-mono text-accent">free tools</p>
        <h1 className="mt-3 text-title-40 font-[710] leading-[1.1] text-ink">
          Four checks, no signup
        </h1>
        <p className="mt-4 max-w-2xl text-body-17 leading-relaxed text-ink-secondary">
          These run the same deterministic checks our paid scan runs. No
          account, no email, no credit card. If something is broken, we tell
          you and hand you the fix.
        </p>

        <div className="mt-10 grid gap-3">
          {TOOLS.map(t => (
            <a
              key={t.href}
              href={t.href}
              className="group flex items-start gap-4 rounded-card border border-hairline p-5 transition-colors hover:border-accent/40 hover:bg-surface-raised"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-body-15 font-[590] text-ink">{t.name}</p>
                  {t.note && (
                    <span className="label-mono rounded-sm bg-accent-soft px-2 py-0.5 text-accent">
                      {t.note}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-body-13 text-ink-secondary">{t.line}</p>
              </div>
              <span className="mt-1 shrink-0 text-ink-faint transition-colors group-hover:text-accent">
                →
              </span>
            </a>
          ))}
        </div>

        <div className="mt-10 rounded-card border border-dashed border-hairline-strong p-5">
          <p className="label-mono mb-1.5 text-ink-faint">why these are free</p>
          <p className="text-body-13 leading-relaxed text-ink-muted">
            Every check here is deterministic — it reads your site and tells
            you what it found. That costs us almost nothing, so there is no
            reason to charge for it. What we sell is the part these tools
            cannot answer: whether the fix actually changed what AI says about
            you. That needs the same questions asked repeatedly over weeks, and
            that is{" "}
            <a href="/#checker" className="text-accent hover:underline">
              the scan
            </a>
            .
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
