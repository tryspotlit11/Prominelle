"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import { Panel, PanelHeader, PanelBody, EmptyNote } from "@/components/app/Panel";
import type { FanOutResult, SubQuery } from "@/lib/audit/fan-out";

interface Props {
  fanOut: FanOutResult | null;
  domain: string | null;
  clientId: string | null;
  siteId: string | null;
}

export default function AuditFanOut({
  fanOut,
  domain,
  clientId,
  siteId,
}: Props) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRunFanOut() {
    if (!domain || !siteId) return;
    setRunning(true);
    setError(null);

    try {
      const res = await fetch("/api/audit/fan-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, domain, clientId, brandContext: "" }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fan-out failed");
    } finally {
      setRunning(false);
    }
  }

  // ── Empty: no domain ────────────────────────────────────────────────
  if (!domain) {
    return (
      <div className="grid gap-4">
        <HeaderCard />
        <Panel>
          <PanelHeader
            label="fan-out"
            title="Sub-query mapping"
            hint="What sub-queries AI generates when someone asks about your topic."
          />
          <PanelBody>
            <EmptyNote>
              Run your first scan to add a brand — then run a fan-out analysis
              to see which questions your site can answer.
            </EmptyNote>
          </PanelBody>
        </Panel>
      </div>
    );
  }

  // ── Empty: no fan-out yet ───────────────────────────────────────────
  if (!fanOut) {
    return (
      <div className="grid gap-4">
        <Card variant="plate" className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="label-mono text-accent">reach / what AI asks</p>
              <h1 className="mt-2 text-title-32 text-ink">
                Query fan-out{" "}
                <span className="text-ink-muted font-normal">— {domain}</span>
              </h1>
              <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
                When someone asks AI a question about your topic, it breaks it into
                5-8 sub-queries before answering. Run the fan-out to see which
                sub-queries your site answers — and which are content gaps.
              </p>
            </div>
            <button
              onClick={handleRunFanOut}
              disabled={running}
              className="btn-primary shrink-0 px-5 py-2.5 text-body-13 font-[590] disabled:opacity-50"
            >
              {running ? "Analyzing…" : "Run fan-out"}
            </button>
          </div>
          {error && (
            <p className="mt-3 text-body-13 text-red-400">{error}</p>
          )}
        </Card>

        <Panel>
          <PanelHeader
            label="fan-out"
            title="Sub-query mapping"
            hint="Click 'Run fan-out' to generate sub-queries and map them to your pages."
          />
          <PanelBody>
            <EmptyNote>
              No fan-out analysis yet. Click the button above to see what
              sub-queries AI generates about your business — and which ones
              have no matching page.
            </EmptyNote>
          </PanelBody>
        </Panel>
      </div>
    );
  }

  // ── Has results ─────────────────────────────────────────────────────
  const { subQueries, parentQuery, gapCount, coveredCount } = fanOut;
  const total = subQueries.length;
  const coveragePercent = total > 0 ? Math.round((coveredCount / total) * 100) : 0;
  const coverageTone: "accent" | "neutral" | "missing" =
    coveragePercent >= 70 ? "accent" : coveragePercent >= 40 ? "neutral" : "missing";

  const gaps = subQueries.filter((q) => q.isGap);
  const covered = subQueries.filter((q) => !q.isGap);

  return (
    <div className="grid gap-4">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <Card variant="plate" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-mono text-accent">reach / what AI asks</p>
            <h1 className="mt-2 text-title-32 text-ink">
              Query fan-out{" "}
              <span className="text-ink-muted font-normal">— {domain}</span>
            </h1>
            <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
              AI broke <em>&ldquo;{parentQuery}&rdquo;</em> into {total}{" "}
              sub-queries. Your site covers {coveredCount} and has {gapCount}{" "}
              content gap{gapCount !== 1 ? "s" : ""}.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="label-mono text-ink-faint">coverage</p>
              <p className="mt-1 text-title-24 text-ink">{coveragePercent}%</p>
            </div>
            <button
              onClick={handleRunFanOut}
              disabled={running}
              className="btn-primary shrink-0 px-5 py-2.5 text-body-13 font-[590] disabled:opacity-50"
            >
              {running ? "Analyzing…" : "Run again"}
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-body-13 text-red-400">{error}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <Chip tone={coverageTone} mono>
            {coveredCount} covered
          </Chip>
          <Chip tone="missing" mono>
            {gapCount} gap{gapCount !== 1 ? "s" : ""}
          </Chip>
          <Chip tone="quiet" mono>
            {total} sub-queries
          </Chip>
          {fanOut.createdAt && (
            <Chip tone="quiet" mono>
              {new Date(fanOut.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Chip>
          )}
        </div>
      </Card>

      {/* ── Parent query ───────────────────────────────────────────── */}
      <Panel>
        <PanelHeader
          label="question"
          title="What a user asked AI"
          hint="This is a realistic question someone would ask an AI assistant about your business. AI breaks this into hidden sub-queries before answering."
        />
        <PanelBody>
          <p className="text-body-15 text-ink font-[510]">
            &ldquo;{parentQuery}&rdquo;
          </p>
          <p className="mt-2 text-body-13 text-ink-muted">
            AI generated {total} internal sub-queries to answer this. Each one
            is a separate search AI runs behind the scenes.
          </p>
        </PanelBody>
      </Panel>

      {/* ── Content gaps (most important) ──────────────────────────── */}
      {gaps.length > 0 && (
        <Panel>
          <PanelHeader
            label="gaps"
            title="Content gaps"
            hint="Sub-queries with no matching page on your site. Each gap is a topic AI can't answer using your content — a competitor gets cited instead."
            aside={
              <Chip tone="missing" mono>
                {gaps.length} gap{gaps.length !== 1 ? "s" : ""}
              </Chip>
            }
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>sub-query</th>
                  <th>intent</th>
                  <th>status</th>
                </tr>
              </thead>
              <tbody>
                {gaps.map((q, i) => (
                  <SubQueryRow key={i} query={q} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-hairline px-5 py-3">
            <p className="text-body-13 text-ink-faint">
              Each gap = a topic where AI cites a competitor instead of you.
              Create content for these topics to capture the citation.
            </p>
          </div>
        </Panel>
      )}

      {/* ── Covered sub-queries ────────────────────────────────────── */}
      {covered.length > 0 && (
        <Panel>
          <PanelHeader
            label="covered"
            title="Matched sub-queries"
            hint="Sub-queries that match a page on your site. AI may cite these pages when answering."
            aside={
              <Chip tone="accent" mono>
                {covered.length} covered
              </Chip>
            }
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>sub-query</th>
                  <th>matched page</th>
                  <th>confidence</th>
                  <th>intent</th>
                </tr>
              </thead>
              <tbody>
                {covered.map((q, i) => (
                  <SubQueryRow key={i} query={q} showMatch />
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* ── How to use ─────────────────────────────────────────────── */}
      <Panel>
        <PanelHeader
          label="guide"
          title="How fan-out works"
          hint="Understanding how AI breaks questions into sub-queries."
        />
        <PanelBody>
          <div className="grid gap-4 sm:grid-cols-2">
            <GuideBlock
              title="What is fan-out?"
              desc="When someone asks AI a question, it doesn't search once — it breaks the question into 5-10 specific sub-queries and searches for each one separately. The pages that answer the most sub-queries get cited."
            />
            <GuideBlock
              title="Why gaps matter"
              desc="If there's no page on your site for a sub-query, AI will find a competitor's page instead. Each gap is a citation you're losing. Create a page for that topic to capture it."
            />
            <GuideBlock
              title="Intent types"
              desc="Sub-queries have different intents: how-to (tutorials), comparison (vs pages), commercial (pricing), evaluation (reviews/best), informational (definitions), and navigational (finding a specific page)."
            />
            <GuideBlock
              title="What to do next"
              desc="Focus on content gaps first — each one is a missing citation. Then strengthen weak matches by adding the sub-query's keywords to your existing page's H1, description, and body."
            />
          </div>
        </PanelBody>
      </Panel>
    </div>
  );
}

/* ── Sub-query table row ────────────────────────────────────────────── */

function SubQueryRow({
  query,
  showMatch = false,
}: {
  query: SubQuery;
  showMatch?: boolean;
}) {
  const urlPath = (() => {
    if (!query.matchedUrl) return null;
    try {
      return new URL(query.matchedUrl).pathname;
    } catch {
      return query.matchedUrl;
    }
  })();

  const confidenceTone: "accent" | "neutral" | "missing" =
    query.matchScore >= 0.5
      ? "accent"
      : query.matchScore >= 0.25
        ? "neutral"
        : "missing";

  return (
    <tr>
      <td>
        <span className="font-[510] text-ink">{query.query}</span>
        {query.matchReason && (
          <p className="mt-0.5 text-body-13 text-ink-muted">
            {query.matchReason}
          </p>
        )}
      </td>
      {showMatch && (
        <td className="text-ink-secondary">
          {urlPath || "—"}
        </td>
      )}
      {showMatch && (
        <td>
          <Chip tone={confidenceTone} mono>
            {Math.round(query.matchScore * 100)}%
          </Chip>
        </td>
      )}
      <td>
        <Chip tone="quiet" mono>
          {query.intent}
        </Chip>
      </td>
      {!showMatch && (
        <td>
          <Chip tone="missing" mono>
            gap
          </Chip>
        </td>
      )}
    </tr>
  );
}

function GuideBlock({ title, desc }: { title: string; desc: string }) {
  return (
    <div>
      <p className="text-body-13 font-[510] text-ink">{title}</p>
      <p className="mt-1 text-body-13 text-ink-muted leading-snug">{desc}</p>
    </div>
  );
}

function HeaderCard() {
  return (
    <Card variant="plate" className="p-5 sm:p-6">
      <p className="label-mono text-accent">reach / what AI asks</p>
      <h1 className="mt-3 text-title-32 text-ink">Query fan-out</h1>
      <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
        When someone asks AI a question, it secretly breaks it into 5-10
        sub-queries before answering. This tool shows you those sub-queries
        and tells you which of your pages answers each one — and which ones
        have no page at all.
      </p>
    </Card>
  );
}
