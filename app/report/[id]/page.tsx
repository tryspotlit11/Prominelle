"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ScoreGauge from "@/components/ScoreGauge";
import ReportBreakdown from "@/components/ReportBreakdown";
import ShareOfVoice from "@/components/ShareOfVoice";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import SpotlightCard from "@/components/SpotlightCard";
import type { ScanResult } from "@/lib/scoring";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<(ScanResult & { id: string; createdAt: string }) | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/report/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setData)
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center px-6 pt-24">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] mb-2">Report not found</h1>
            <p className="text-[var(--ink-secondary)] mb-6">This scan may have expired or the link is invalid.</p>
            <a
              href="/"
              className="btn-gradient rounded-full px-6 py-2.5 text-white font-medium active:scale-[0.98]"
            >
              Run a new scan
            </a>
          </div>
        </main>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-[var(--ink-secondary)]">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" strokeLinecap="round" />
            </svg>
            Loading report...
          </div>
        </main>
      </>
    );
  }

  const { visible, invisible, avgPosition } = data.summary;

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-24 px-6">
        <div className="mx-auto max-w-3xl">
          {/* Header */}
          <Reveal className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-medium text-[var(--ink-secondary)] mb-5 shadow-[var(--shadow-sm)]">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              AI Visibility Report
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--ink)]">
              {data.businessName}
            </h1>
            <p className="mt-2.5 text-[var(--ink-secondary)]">
              {data.industry} &middot; {data.questions.length} AI queries analyzed
            </p>
          </Reveal>

          {/* Score card */}
          <Reveal delay={100}>
            <SpotlightCard className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 shadow-[var(--shadow-lg)] mb-6">
              <ScoreGauge score={data.score} />

              {/* Stats row */}
              <div className="mt-10 grid grid-cols-3 gap-4 text-center">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                  <p className="text-2xl font-bold tracking-[-0.02em] text-[var(--score-high)]" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {visible}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Visible</p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                  <p className="text-2xl font-bold tracking-[-0.02em] text-[var(--score-low)]" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {invisible}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Invisible</p>
                </div>
                <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                  <p className="text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {avgPosition ? `#${avgPosition}` : "—"}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Avg. position</p>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Share of voice */}
          {data.competitors.length > 0 && (
            <Reveal delay={150}>
              <SpotlightCard className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-md)] mb-6">
                <ShareOfVoice
                  data={data.shareOfVoice}
                  businessName={data.businessName}
                />
              </SpotlightCard>
            </Reveal>
          )}

          {/* Breakdown */}
          <Reveal delay={200}>
            <SpotlightCard className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-md)] mb-6">
              <ReportBreakdown questions={data.questions} />
            </SpotlightCard>
          </Reveal>

          {/* CTA */}
          <Reveal delay={250}>
            <div className="text-center rounded-[var(--radius)] border border-[var(--accent-medium)] bg-[var(--accent-soft)] p-10">
              <h3 className="text-lg font-bold tracking-[-0.01em] text-[var(--ink)] mb-2">
                Want to improve your AI visibility?
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] mb-6 max-w-md mx-auto leading-relaxed">
                We&apos;re building tracking and optimization tools. Leave your email to get early access.
              </p>
              <form className="flex max-w-sm mx-auto gap-2" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="you@company.com"
                  className="flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] shadow-[var(--shadow-sm)] focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-medium)] transition-all duration-200"
                />
                <button
                  type="submit"
                  className="btn-gradient rounded-full px-5 py-2.5 text-sm text-white font-medium cursor-pointer active:scale-[0.97]"
                >
                  Notify me
                </button>
              </form>
            </div>
          </Reveal>

          {/* Share */}
          <Reveal delay={300}>
            <div className="mt-10 text-center">
              <p className="text-sm text-[var(--ink-muted)] mb-3">Share this report</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all duration-200 cursor-pointer shadow-[var(--shadow-sm)] active:scale-[0.97]"
              >
                {copied ? (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--score-high)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                    </svg>
                    Copy link
                  </>
                )}
              </button>
            </div>
          </Reveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
