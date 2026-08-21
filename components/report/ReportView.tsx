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
  profileName,
  email,
}: {
  data: ScanData & { id: string };
  isDemo?: boolean;
  isAuthenticated?: boolean;
  profileName?: string | null;
  email?: string | null;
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
      <NavbarClient
        isAuthenticated={isAuthenticated}
        profileName={profileName}
        email={email}
      />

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
                  label: "broad",
                  value: String(data.broadScore ?? data.score),
                  sub: "category leaders",
                  hint: "Can you appear alongside the top brands in your category? Most smaller brands score 0 here — that's expected and honest.",
                  emphasis: (data.broadScore ?? data.score) > 0,
                },
                {
                  label: "category",
                  value: String(data.categoryScore ?? data.score),
                  sub: band.label,
                  hint: "Your visibility where you actually compete — use-case, audience, and comparison questions. This is the number worth tracking.",
                  emphasis: (data.categoryScore ?? data.score) > 0,
                },
                {
                  label: "named in",
                  value: `${named}/${total}`,
                  sub: "answers",
                  hint: "How many of the AI answers in this report mentioned your brand by name.",
                },
                {
                  label: "sources",
                  value: `${onSources}/${data.sourceList.length}`,
                  sub: "you're on",
                  hint: "Of the websites AI cited, how many already mention you. The rest are your gap list.",
                },
                {
                  label: "outranked by",
                  value: String(ahead),
                  sub: ahead === 1 ? "brand" : "brands",
                  hint: "How many competitors in this scan scored higher than you.",
                },
                {
                  label: "sentiment",
                  value: "",
                  sub: "unlock",
                  hint: "Whether AI recommends you or merely lists you. Available on a paid plan.",
                  locked: true,
                  upgradeFeature: "sentiment",
                },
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
                <UnlockCta isDemo={isDemo} isAuthenticated={isAuthenticated} />
              </Panel>
            </div>
          </Reveal>

          {/* ── Variants (blind spots) ────────────────────────── */}
          {data.variants && data.variants.length > 0 && (
            <Reveal delay={180} className="mt-4">
              <Panel
                label="phrasing variants"
                meta="blind spot detection"
                flush
              >
                <div className="divide-y divide-hairline">
                  {data.variants.map((vr) => (
                    <div key={vr.slot} className="px-5 py-4">
                      <p className="text-body-13 font-[590] text-ink">
                        {vr.originalQuestion}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {vr.variants.map((v, i) => (
                          <span
                            key={i}
                            title={v.phrasing}
                            className={[
                              "inline-block h-2.5 w-2.5 rounded-full",
                              v.dot === "green"
                                ? "bg-emerald-500"
                                : v.dot === "grey"
                                  ? "bg-ink-faint/40"
                                  : "bg-red-500",
                            ].join(" ")}
                          />
                        ))}
                        {vr.blindSpots > 0 && (
                          <span className="label-mono ml-1.5 text-red-500">
                            {vr.blindSpots} blind {vr.blindSpots === 1 ? "spot" : "spots"}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-col gap-1">
                        {vr.variants.map((v, i) => (
                          <p
                            key={i}
                            className={[
                              "text-body-13",
                              v.dot === "green"
                                ? "text-emerald-600"
                                : v.dot === "grey"
                                  ? "text-ink-muted"
                                  : "text-red-500",
                            ].join(" ")}
                          >
                            <span className="mr-1.5">{v.dot === "green" ? "●" : v.dot === "grey" ? "○" : "●"}</span>
                            {v.phrasing}
                            {v.position && <span className="label-mono ml-1.5">#{v.position}</span>}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-hairline px-5 py-3">
                  <p className="text-body-13 text-ink-faint">
                    Same sources, different phrasings. A red dot means this wording never named you — a blind spot worth investigating.
                    Generation-side variance only; retrieval was shared.
                  </p>
                </div>
              </Panel>
            </Reveal>
          )}

          {/* ── Diagnostics — why you weren't named ──────────── */}
          {data.diagnostics && (
            <Reveal delay={210} className="mt-4">
              <Panel
                label="why you weren't named"
                meta={`${data.diagnostics.checks.length} checks`}
                flush
              >
                <div className="divide-y divide-hairline">
                  {data.diagnostics.checks.map((check) => (
                    <div key={check.id} className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={[
                            "inline-block h-2 w-2 rounded-full",
                            check.status === "pass"
                              ? "bg-emerald-500"
                              : check.status === "fail"
                                ? "bg-red-500"
                                : check.status === "warn"
                                  ? "bg-amber-500"
                                  : "bg-ink-faint/40",
                          ].join(" ")}
                        />
                        <p className="text-body-13 font-[590] text-ink">{check.label}</p>
                      </div>
                      <p className="mt-1.5 pl-4 text-body-13 text-ink-secondary">
                        {check.hypothesis}
                      </p>
                      <p className="mt-1 pl-4 text-body-13 text-ink-muted">
                        {check.evidence}
                      </p>
                      {check.couldNotCheck && (
                        <p className="mt-1 pl-4 text-body-13 italic text-ink-faint">
                          Could not check: {check.couldNotCheck}
                        </p>
                      )}
                    </div>
                  ))}
                  {data.diagnostics.citationGapSummary && (
                    <div className="px-5 py-4">
                      <p className="text-body-13 font-[590] text-ink">Citation gap</p>
                      <p className="mt-1.5 text-body-13 text-ink-secondary">
                        {data.diagnostics.citationGapSummary}
                      </p>
                    </div>
                  )}
                </div>
              </Panel>
            </Reveal>
          )}

          {/* ── Cold-knowledge poll ──────────────────────────── */}
          {data.coldKnowledge && (
            <Reveal delay={240} className="mt-4">
              <Panel
                label="does ai know you at all?"
                meta="training-data check"
                flush
              >
                <div className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={[
                        "inline-block h-2 w-2 rounded-full",
                        data.coldKnowledge.known ? "bg-emerald-500" : "bg-red-500",
                      ].join(" ")}
                    />
                    <p className="text-body-13 font-[590] text-ink">
                      {data.coldKnowledge.known ? "Known to AI" : "Not in training data"}
                    </p>
                  </div>
                  <p className="mt-1.5 pl-4 text-body-13 text-ink-secondary">
                    {data.coldKnowledge.summary}
                  </p>
                  {data.coldKnowledge.rawResponse && (
                    <div className="mt-3 pl-4">
                      <details>
                        <summary className="cursor-pointer text-body-13 text-ink-faint hover:text-ink-muted">
                          What AI said (without web search)
                        </summary>
                        <p className="mt-2 whitespace-pre-line text-body-13 text-ink-muted">
                          {data.coldKnowledge.rawResponse}
                        </p>
                      </details>
                    </div>
                  )}
                </div>
              </Panel>
            </Reveal>
          )}

          {/* ── Method ── */}
          <Reveal delay={270} className="mt-6">
            <p className="max-w-[92ch] text-body-13 text-ink-faint">
              <span className="label-mono mr-2 text-ink-faint">method</span>
              We asked {total} buyer questions through live web search and AI
              answer generation — the same retrieve-then-answer path a consumer
              AI assistant uses. Phrasing variants share the same retrieved
              sources but vary the question wording — this measures generation-side
              variance only. Diagnostic checks use direct HTTP requests, not AI.
              The cold-knowledge check asks AI without web search to separate
              &ldquo;not in training data&rdquo; from &ldquo;known but not
              retrieved.&rdquo; AI answers vary between runs — treat this as a
              snapshot.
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
