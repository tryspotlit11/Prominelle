"use client";

import { useState } from "react";
import NavbarClient from "@/components/chrome/NavbarClient";
import Footer from "@/components/chrome/Footer";
import Reveal from "@/components/motion/Reveal";
import Chip from "@/components/ui/Chip";
import Panel from "@/components/report/Panel";
import MetricStrip from "@/components/report/MetricStrip";
import EvidencePanel from "@/components/report/EvidencePanel";
import BrandRanking from "@/components/report/BrandRanking";
import SourceTable from "@/components/report/SourceTable";
import UnlockCta from "@/components/report/UnlockCta";
import {
  scoreBand,
  buildEvidence,
  buildRanking,
  aheadOfYou,
} from "@/lib/verdict";
import type { ScanData } from "@/lib/store";

/* Eight rows is where a source list stops being evidence and starts being a
   data dump. The rest is the most honest thing we have to gate. */
const SOURCE_LIMIT = 8;

export default function ReportView({
  data,
  isDemo = false,
  isAuthenticated = false,
}: {
  data: ScanData & { id: string };
  isDemo?: boolean;
  isAuthenticated?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const band = scoreBand(data.score);
  const named = data.questions.filter((q) => q.mentioned).length;
  const total = data.questions.length;

  const ranking = buildRanking(data.questions, data.brandName, data.competitors);
  const ahead = aheadOfYou(ranking);
  const evidence = buildEvidence(
    data.questions,
    data.brandName,
    data.competitors,
  );

  const sources = data.sourceList.slice(0, SOURCE_LIMIT);
  const hiddenSources = Math.max(0, data.sourceList.length - SOURCE_LIMIT);
  const onSources = data.sourceList.filter((s) => s.brandPresent).length;

  const dateLabel = data.createdAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(data.createdAt))
    : null;

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <NavbarClient isAuthenticated={isAuthenticated} />

      {/* Wide, not centred-column: this is an instrument readout, and every
          product in the category presents it as a grid of panels rather than
          a scrolling document. The whole report lands in about one screen. */}
      <main className="relative px-5 pt-24 pb-16 sm:px-6">
        <div className="relative mx-auto max-w-7xl">
          {isDemo && (
            <Reveal className="mb-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-card border border-accent-medium bg-accent-soft px-4 py-2.5">
                <Chip tone="accent" mono>
                  sample
                </Chip>
                <span className="text-body-13 text-ink-secondary">
                  Fictional brand, real report format.
                </span>
                <a
                  href="/#checker"
                  className="text-body-13 font-[510] text-accent underline-offset-4 hover:underline"
                >
                  Scan your own domain →
                </a>
              </div>
            </Reveal>
          )}

          {/* ── Title bar ────────────────────────────────────────
              Trakkr's top strip: identity on the left, provenance and
              actions on the right. The sample-size line is the cheapest
              trust signal available and every credible tool states it. */}
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-hairline pb-4">
              <div className="min-w-0">
                <p className="label-mono mb-2 text-ink-faint">
                  ai visibility report
                </p>
                <h1 className="text-title-32 text-ink">{data.brandName}</h1>
                <p className="numeric mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-13 text-ink-muted">
                  <span className="font-mono">{data.domain}</span>
                  <Dot />
                  <span>{data.category}</span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="label-mono numeric text-ink-faint">
                  {total} questions · {data.sourceList.length} sources
                  {dateLabel && ` · ${dateLabel}`}
                </span>
                {!isDemo && (
                  <button
                    onClick={copy}
                    className="btn-ghost label-mono shrink-0 cursor-pointer px-3.5 py-1.5"
                  >
                    {copied ? "copied" : "share"}
                  </button>
                )}
              </div>
            </div>
          </Reveal>

          {/* ── Verdict ──────────────────────────────────────────
              A bare 0 reads as a grade. The band label turns the same number
              into a diagnosis, which is both kinder and more accurate — no
              signal in an AI answer means no data exists yet, not that the
              brand was judged and rejected. */}
          <Reveal delay={60} className="mt-5">
            <p className="text-title-24 text-ink">
              {named === 0 ? (
                <>
                  AI answered {total} buyer questions about{" "}
                  <span className="text-ink-secondary">{data.category}</span>.
                  You were named in none.
                </>
              ) : (
                <>
                  AI answered {total} buyer questions about{" "}
                  <span className="text-ink-secondary">{data.category}</span>.
                  You were named in{" "}
                  <span className="numeric text-accent">{named}</span>.
                </>
              )}{" "}
              <span className="text-ink-muted">
                {band.note}
                {ahead > 0 &&
                  ` ${ahead} ${ahead === 1 ? "brand was" : "brands were"} named more often.`}
              </span>
            </p>
          </Reveal>

          <Reveal delay={90} className="mt-5">
            <MetricStrip
              metrics={[
                {
                  label: "visibility",
                  value: String(data.score),
                  sub: band.label,
                  emphasis: data.score > 0,
                },
                { label: "named in", value: `${named}/${total}`, sub: "answers" },
                {
                  label: "sources",
                  value: `${onSources}/${data.sourceList.length}`,
                  sub: "you're on",
                },
                {
                  label: "outranked by",
                  value: String(ahead),
                  sub: ahead === 1 ? "brand" : "brands",
                },
                { label: "sentiment", value: "", sub: "unlock", locked: true },
              ]}
            />
          </Reveal>

          {/* ── The grid ─────────────────────────────────────────
              Two rows of two panels. Evidence and rankings answer "am I
              there?"; sources and the gate answer "what now?". */}
          <Reveal delay={120} className="mt-4">
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              {evidence.length > 0 && (
                <Panel
                  label="what we asked, and what the ai said"
                  meta={`${evidence.length} questions`}
                  flush
                  className="lg:col-span-7"
                >
                  <EvidencePanel items={evidence} />
                </Panel>
              )}

              <Panel
                label="who gets named"
                meta={`of ${total} answers`}
                flush
                className={evidence.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}
              >
                <BrandRanking rows={ranking} />
              </Panel>
            </div>
          </Reveal>

          <Reveal delay={150} className="mt-4">
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              <Panel
                label="where those answers came from"
                meta={`top ${sources.length} of ${data.sourceList.length}`}
                flush
                className="lg:col-span-7"
              >
                <SourceTable sources={sources} hidden={hiddenSources} />
              </Panel>

              <Panel
                label="not in this report"
                meta="account required"
                flush
                className="lg:col-span-5"
              >
                <UnlockCta isDemo={isDemo} />
              </Panel>
            </div>
          </Reveal>

          {/* ── Method ──
              Stated plainly because the claim we can defend is narrower than
              the one this category usually makes. We run live web search and
              generate an answer from it — the same retrieve-then-answer shape
              a consumer AI uses — but this is our run, not a transcript of
              ChatGPT's. */}
          <Reveal delay={180} className="mt-6">
            <p className="max-w-[92ch] text-body-13 text-ink-faint">
              <span className="label-mono mr-2 text-ink-faint">method</span>
              We asked {total} buyer questions through live web search and AI
              answer generation — the same retrieve-then-answer path a consumer
              AI assistant uses. These are our runs, not a transcript of any one
              product, and AI answers vary between runs, so treat this as a
              snapshot rather than a ranking. Research puts brand-owned domains
              at roughly 3–18% of AI citations, which is why this report leads
              with the sources.
            </p>
          </Reveal>
        </div>
      </main>

      <Footer />
    </>
  );
}

function Dot() {
  return <span className="h-1 w-1 rounded-full bg-ink-faint" aria-hidden />;
}
