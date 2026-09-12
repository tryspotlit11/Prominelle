"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import { Panel, PanelHeader, PanelBody, EmptyNote } from "@/components/app/Panel";
import type { AuditRun, AuditPageRow } from "@/lib/audit";
import type { AuditCheck } from "@/lib/audit/checks/access";

interface Props {
  run: AuditRun | null;
  pages: AuditPageRow[];
  domain: string | null;
  clientId: string | null;
  siteId: string | null;
}

export default function AuditPages({
  run,
  pages,
  domain,
  clientId,
  siteId,
}: Props) {
  const [expandedPage, setExpandedPage] = useState<string | null>(null);
  const [pageChecks, setPageChecks] = useState<{
    accessChecks: AuditCheck[];
    contentChecks: AuditCheck[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function togglePage(pageId: string) {
    if (expandedPage === pageId) {
      setExpandedPage(null);
      setPageChecks(null);
      return;
    }

    setExpandedPage(pageId);
    setLoading(true);
    try {
      const res = await fetch(`/api/audit/pages?pageId=${pageId}`);
      if (res.ok) {
        const data = await res.json();
        setPageChecks(data);
      }
    } catch {
      setPageChecks(null);
    } finally {
      setLoading(false);
    }
  }

  // ── Empty states ────────────────────────────────────────────────────
  if (!domain) {
    return (
      <div className="grid gap-4">
        <HeaderCard />
        <Panel>
          <PanelHeader
            label="pages"
            title="Page-level audit"
            hint="Per-page content analysis showing what AI bots can actually read."
          />
          <PanelBody>
            <EmptyNote>
              Run your first scan to add a brand — then run an audit from
              &ldquo;Can AI reach you&rdquo; to see page-level results here.
            </EmptyNote>
          </PanelBody>
        </Panel>
      </div>
    );
  }

  if (!run || pages.length === 0) {
    return (
      <div className="grid gap-4">
        <HeaderCard />
        <Panel>
          <PanelHeader
            label="pages"
            title="Page-level audit"
            hint="Per-page content analysis showing what AI bots can actually read."
          />
          <PanelBody>
            <EmptyNote>
              No audit results yet. Run an audit from &ldquo;Can AI reach
              you&rdquo; first — content checks run automatically for each page.
            </EmptyNote>
          </PanelBody>
        </Panel>
      </div>
    );
  }

  const avgContent = run.scoreContent ?? 0;
  const scoreTone: "accent" | "neutral" | "missing" =
    avgContent >= 70 ? "accent" : avgContent >= 40 ? "neutral" : "missing";

  return (
    <div className="grid gap-4">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <Card variant="plate" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-mono text-accent">reach / can AI read you</p>
            <h1 className="mt-2 text-title-32 text-ink">
              Content readiness{" "}
              <span className="text-ink-muted font-normal">— {domain}</span>
            </h1>
            <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
              Per-page analysis: can AI bots read your content without JavaScript?
              Is it structured so AI can cite it? Pages are scored on static text,
              headings, structured data, descriptions, and freshness.
            </p>
          </div>

          <div className="text-right">
            <p className="label-mono text-ink-faint">content score</p>
            <p className="mt-1 text-title-24 text-ink">{avgContent}%</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Chip tone={scoreTone} mono>
            {pages.filter((p) => (p.scoreContent ?? 0) >= 70).length} good
          </Chip>
          <Chip tone="neutral" mono>
            {pages.filter((p) => {
              const s = p.scoreContent ?? 0;
              return s >= 40 && s < 70;
            }).length}{" "}
            needs work
          </Chip>
          <Chip tone="missing" mono>
            {pages.filter((p) => (p.scoreContent ?? 0) < 40).length} poor
          </Chip>
          <Chip tone="quiet" mono>
            {pages.length} page{pages.length !== 1 ? "s" : ""} analyzed
          </Chip>
        </div>
      </Card>

      {/* ── Page table ─────────────────────────────────────────────── */}
      <Panel>
        <PanelHeader
          label="pages"
          title="Page-level content checks"
          hint="C1-C8: static text, headings, structured data, description, OG tags, freshness, word count, semantic HTML. Click a row to see details."
        />
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>page</th>
                <th>access</th>
                <th>content</th>
                <th>words</th>
                <th>TTFB</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => {
                const isExpanded = expandedPage === page.id;
                const contentScore = page.scoreContent ?? 0;
                const accessScore = page.scoreAccess ?? 0;

                return (
                  <PageRow
                    key={page.id}
                    page={page}
                    isExpanded={isExpanded}
                    loading={loading && isExpanded}
                    checks={isExpanded ? pageChecks : null}
                    contentScore={contentScore}
                    accessScore={accessScore}
                    onToggle={() => togglePage(page.id)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* ── How to read this ───────────────────────────────────────── */}
      <Panel>
        <PanelHeader
          label="guide"
          title="What these checks mean"
          hint="Each check tests one aspect of content readability for AI bots."
        />
        <PanelBody>
          <div className="grid gap-4 sm:grid-cols-2">
            <CheckGuide id="C1" label="Static text" desc="Words visible in raw HTML without JavaScript. AI bots (except Googlebot) can't run JS." />
            <CheckGuide id="C2" label="Headings" desc="H1 presence and hierarchy. AI uses headings to understand your topic structure." />
            <CheckGuide id="C3" label="Structured data" desc="JSON-LD schema markup. Helps AI categorize your content (Article, FAQ, HowTo)." />
            <CheckGuide id="C4" label="Meta description" desc="The summary AI uses when deciding whether to cite your page." />
            <CheckGuide id="C5" label="Open Graph" desc="OG tags for rich previews. Feeds into how AI displays your link." />
            <CheckGuide id="C6" label="Freshness" desc="Date signals (datePublished, dateModified). AI deprioritizes undated content." />
            <CheckGuide id="C7" label="Word count" desc="Pages under 200 words rarely get cited. 500+ is the sweet spot." />
            <CheckGuide id="C8" label="Semantic HTML" desc="<main> and <article> tags help AI find your content vs. nav/footer." />
          </div>
        </PanelBody>
      </Panel>
    </div>
  );
}

/* ── Page row with expandable detail ────────────────────────────────── */

function PageRow({
  page,
  isExpanded,
  loading,
  checks,
  contentScore,
  accessScore,
  onToggle,
}: {
  page: AuditPageRow;
  isExpanded: boolean;
  loading: boolean;
  checks: { accessChecks: AuditCheck[]; contentChecks: AuditCheck[] } | null;
  contentScore: number;
  accessScore: number;
  onToggle: () => void;
}) {
  const urlPath = (() => {
    try {
      return new URL(page.url).pathname;
    } catch {
      return page.url;
    }
  })();

  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer transition-colors hover:bg-surface-raised/50"
      >
        <td>
          <span className="font-[510] text-ink" title={page.url}>
            {urlPath === "/" ? "/" : urlPath.replace(/\/$/, "")}
          </span>
        </td>
        <td>
          <ScoreChip score={accessScore} />
        </td>
        <td>
          <ScoreChip score={contentScore} />
        </td>
        <td className="text-ink-muted tabular-nums">—</td>
        <td className="text-ink-muted tabular-nums">
          {page.ttfbMs > 0 ? `${page.ttfbMs}ms` : "—"}
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan={5} className="!p-0">
            <div className="border-t border-hairline bg-surface-raised/30 px-5 py-4">
              {loading ? (
                <p className="text-body-13 text-ink-muted">Loading checks…</p>
              ) : checks ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {checks.contentChecks.length > 0 && (
                    <div>
                      <p className="label-mono mb-2 text-accent">content checks</p>
                      <div className="grid gap-1.5">
                        {checks.contentChecks.map((c) => (
                          <CheckRow key={c.id} check={c} />
                        ))}
                      </div>
                    </div>
                  )}
                  {checks.accessChecks.length > 0 && (
                    <div>
                      <p className="label-mono mb-2 text-ink-faint">access checks</p>
                      <div className="grid gap-1.5">
                        {checks.accessChecks.map((c) => (
                          <CheckRow key={c.id} check={c} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-body-13 text-ink-muted">
                  Could not load check details.
                </p>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ── Small components ───────────────────────────────────────────────── */

function ScoreChip({ score }: { score: number }) {
  const tone: "accent" | "neutral" | "missing" =
    score >= 70 ? "accent" : score >= 40 ? "neutral" : "missing";
  return (
    <Chip tone={tone} mono>
      {score}%
    </Chip>
  );
}

function CheckRow({ check }: { check: AuditCheck }) {
  const statusIcon =
    check.status === "pass"
      ? "+"
      : check.status === "warn"
        ? "~"
        : check.status === "fail"
          ? "-"
          : "?";
  const statusColor =
    check.status === "pass"
      ? "text-accent"
      : check.status === "warn"
        ? "text-amber-400"
        : check.status === "fail"
          ? "text-red-400"
          : "text-ink-muted";

  const detail = (check.evidence as Record<string, unknown>)?.detail as string;

  return (
    <div className="flex items-start gap-2 text-body-13">
      <span className={`w-4 shrink-0 text-center font-[700] ${statusColor}`}>
        {statusIcon}
      </span>
      <div className="min-w-0">
        <span className="font-[510] text-ink">{check.label}</span>
        {detail && (
          <p className="mt-0.5 text-ink-muted leading-snug">{detail}</p>
        )}
      </div>
    </div>
  );
}

function CheckGuide({
  id,
  label,
  desc,
}: {
  id: string;
  label: string;
  desc: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="label-mono shrink-0 text-accent">{id}</span>
      <div>
        <p className="text-body-13 font-[510] text-ink">{label}</p>
        <p className="mt-0.5 text-body-13 text-ink-muted leading-snug">{desc}</p>
      </div>
    </div>
  );
}

function HeaderCard() {
  return (
    <Card variant="plate" className="p-5 sm:p-6">
      <p className="label-mono text-accent">reach / can AI read you</p>
      <h1 className="mt-3 text-title-32 text-ink">Content readiness</h1>
      <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
        Per-page analysis: how much of your content AI bots can actually read
        (static text), how well it is structured for AI consumption (headings,
        schema), and how ready it is to be cited (description, freshness).
      </p>
    </Card>
  );
}
