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
import ConfidencePanel from "@/components/report/ConfidencePanel";
import {
  scoreBand,
  buildEvidence,
  buildRanking,
} from "@/lib/verdict";
import type { ScanData } from "@/lib/store";
import type { WhitelabelConfig } from "@/lib/whitelabel";

const SOURCE_LIMIT = 8;

export default function ReportView({
  data,
  isDemo = false,
  isAuthenticated = false,
  profileName,
  email,
  whitelabel,
}: {
  data: ScanData & { id: string };
  isDemo?: boolean;
  isAuthenticated?: boolean;
  profileName?: string | null;
  email?: string | null;
  whitelabel?: WhitelabelConfig | null;
}) {
  const [copied, setCopied] = useState(false);

  const band = scoreBand(data.score);
  const categoryBand = scoreBand(data.categoryScore ?? data.score);
  const named = data.questions.filter((q) => q.mentioned).length;
  const total = data.questions.length;

  const ranking = buildRanking(data.questions, data.brandName, data.competitors);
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

  const hasRepeatStats = data.repeatStats && Object.keys(data.repeatStats).length > 0;
  const repeatEntries = hasRepeatStats
    ? Object.values(data.repeatStats!).filter(s => s.runCount > 0)
    : [];
  const repeatSlotCount = repeatEntries.length;
  const repeatRunCount = repeatEntries.length > 0 ? repeatEntries[0].runCount : 0;

  const confidenceSentence = hasRepeatStats && repeatSlotCount > 0
    ? ` We asked the ${repeatSlotCount} highest-value question${repeatSlotCount > 1 ? "s" : ""} ${repeatRunCount} times each — you appeared in ${repeatEntries.filter(s => s.mentionRate > 0).length === repeatSlotCount ? "all runs" : `${repeatEntries.filter(s => s.mentionRate > 0).length} of ${repeatSlotCount}`}.`
    : "";

  const overallConfidence = data.overallConfidence ?? 0;

  const accentOverride = whitelabel?.color
    ? ({ "--accent": whitelabel.color, "--accent-soft": `${whitelabel.color}14` } as React.CSSProperties)
    : undefined;

  return (
    <div style={accentOverride}>
      <NavbarClient
        isAuthenticated={isAuthenticated}
        profileName={profileName}
        email={email}
        whitelabelName={whitelabel?.name}
        whitelabelLogo={whitelabel?.logo}
      />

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

          {/* ── Title bar ── */}
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-hairline pb-4">
              <div className="min-w-0">
                <p className="label-mono mb-2 text-ink-faint">
                  {whitelabel
                    ? `${whitelabel.name} · ai visibility report`
                    : "ai visibility report"}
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
                  {data.promptSetFrozen && (
                    <span
                      className="ml-1 cursor-help border-b border-dashed border-ink-faint/50"
                      title="These 8 questions were fixed on your first scan and never change. That is what makes your score comparable over time."
                    >
                      · questions locked
                    </span>
                  )}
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

          {/* ── Verdict + confidence sentence ── */}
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
                {data.rank > 1 &&
                  ` ${data.rank - 1} ${data.rank - 1 === 1 ? "brand" : "brands"} scored higher.`}
                {confidenceSentence}
              </span>
            </p>
          </Reveal>

          {/* ── MetricStrip — now with confidence + broad ── */}
          <Reveal delay={90} className="mt-5">
            <MetricStrip
              metrics={[
                {
                  label: "visibility",
                  value: String(data.score),
                  sub: overallConfidence > 0
                    ? `${band.label} · ±${100 - overallConfidence}% variance`
                    : band.label,
                  hint: "Your overall AI visibility score — combines broad category presence and category-specific answers.",
                  emphasis: data.score > 0,
                },
                {
                  label: "broad",
                  value: String(data.broadScore ?? 0),
                  sub: "general presence",
                  hint: "How visible you are in broad category questions — discovery and general-purpose searches.",
                  emphasis: (data.broadScore ?? 0) > 0,
                },
                {
                  label: "category",
                  value: String(data.categoryScore ?? data.score),
                  sub: categoryBand.label,
                  hint: "Your visibility where you actually compete — use-case, audience, and comparison questions. This is the number worth tracking.",
                  emphasis: (data.categoryScore ?? data.score) > 0,
                },
                {
                  label: "mentions",
                  value: `${named}/${total}`,
                  sub: "questions naming you",
                  hint: "How many of the AI answers in this report mentioned your brand by name.",
                },
                {
                  label: "sources",
                  value: `${onSources}/${data.sourceList.length}`,
                  sub: "citations you're on",
                  hint: "Of the websites AI cited, how many already mention you. The rest are your gap list.",
                },
                {
                  label: "rank",
                  value: `#${data.rank}/${data.totalInCategory}`,
                  sub: "against competitors",
                  hint: "Your position against the competitors in this scan. Rank 1 means AI named you most often.",
                  emphasis: data.rank === 1,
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

          {/* ── ★ HOW SURE ARE WE — the hero panel ── */}
          {hasRepeatStats && (
            <Reveal delay={110} className="mt-4">
              <Panel
                label="how sure are we"
                meta={`${repeatSlotCount} question${repeatSlotCount > 1 ? "s" : ""} · ${repeatRunCount} runs each`}
                flush
              >
                <ConfidencePanel
                  repeatStats={data.repeatStats!}
                  questions={data.questions}
                />
              </Panel>
            </Reveal>
          )}

          {/* ── Evidence + Ranking grid ── */}
          <Reveal delay={120} className="mt-4">
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              {evidence.length > 0 && (
                <Panel
                  label="what we asked, and what the ai said"
                  meta={`${evidence.length} questions`}
                  flush
                  className="lg:col-span-7"
                >
                  <EvidencePanel items={evidence} brandName={data.brandName} questions={data.questions} />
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

          {/* ── Sources + Unlock grid ── */}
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

        </div>
      </main>

      {whitelabel ? (
        <footer className="plate-sunken border-t border-hairline">
          <div className="mx-auto max-w-6xl px-6 py-8 text-center">
            <p className="label-mono text-ink-faint">
              Report by{" "}
              <span className="text-ink-secondary">{whitelabel.name}</span>
            </p>
            <p className="mt-1 text-[11px] text-ink-faint">
              Powered by ReachRadar
            </p>
          </div>
        </footer>
      ) : (
        <Footer />
      )}
    </div>
  );
}

function Dot() {
  return <span className="h-1 w-1 rounded-full bg-ink-faint" aria-hidden />;
}
