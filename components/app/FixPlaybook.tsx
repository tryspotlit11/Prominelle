"use client";

import { useState } from "react";
import type { Recommendation } from "@/lib/recommendations";
import type { Artefact } from "@/lib/artefacts";

const TYPE_LABELS: Record<string, string> = {
  "json-ld": "Structured Data",
  "robots-txt": "Crawler Access",
  "llms-txt": "AI Discovery",
  "outreach-pitch": "Outreach",
  "community-post": "Community",
};

const TYPE_ORDER: Record<string, number> = {
  "json-ld": 0,
  "robots-txt": 1,
  "llms-txt": 2,
  "outreach-pitch": 3,
  "community-post": 4,
};

function ArtefactTypeBadge({ type }: { type: string }) {
  return (
    <span className="label-mono shrink-0 rounded-sm bg-accent-soft px-2 py-0.5 text-accent">
      {TYPE_LABELS[type] || type}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    suggested: "bg-surface-alt text-ink-faint",
    todo: "bg-amber-500/10 text-amber-500",
    done: "bg-emerald-500/10 text-emerald-500",
  };
  return (
    <span
      className={`label-mono shrink-0 rounded-sm px-2 py-0.5 ${styles[status] || styles.suggested}`}
    >
      {status}
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="label-mono cursor-pointer rounded-sm border border-hairline px-3 py-1.5 text-ink-secondary transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? "copied" : "copy"}
    </button>
  );
}

function ArtefactBlock({ artefact }: { artefact: Artefact }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-4 rounded-sm border border-hairline">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface-raised"
      >
        <span className="text-body-13 font-[510] text-ink">
          {expanded ? "Hide artefact" : "View artefact"}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`text-ink-faint transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-hairline">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
            <p className="label-mono text-ink-faint">
              {TYPE_LABELS[artefact.type] || artefact.type}
            </p>
            <CopyButton text={artefact.content} />
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-ink-secondary">
            {artefact.content}
          </pre>
        </div>
      )}
    </div>
  );
}

function EvidenceChip({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-hairline px-2 py-0.5 text-[11px]">
      <span className="text-ink-faint">{label}</span>
      <span className="font-[510] text-ink-secondary">{String(value)}</span>
    </span>
  );
}

function FixCard({
  rec,
  onStatusChange,
  disabled,
}: {
  rec: Recommendation;
  onStatusChange: (id: string, status: string) => void;
  disabled: boolean;
}) {
  const artefact = rec.artefact;
  const evidence = artefact?.evidence;

  return (
    <div className="rounded-card border border-hairline">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {rec.artefactType && <ArtefactTypeBadge type={rec.artefactType} />}
              <StatusBadge status={rec.status} />
            </div>
            <h3 className="mt-2 text-body-15 font-[590] text-ink">
              {rec.action}
            </h3>
          </div>
        </div>

        {rec.detail && (
          <p className="mt-2 text-body-13 text-ink-secondary">{rec.detail}</p>
        )}

        {/* The honesty triad */}
        {artefact && (
          <div className="mt-4 grid gap-3">
            {/* What we think */}
            <div className="rounded-sm border border-hairline p-3">
              <p className="label-mono mb-1 text-ink-faint">what we think</p>
              <p className="text-body-13 text-ink-secondary">
                {artefact.hypothesis}
              </p>
            </div>

            {/* What proves it */}
            {evidence && (
              <div className="rounded-sm border border-hairline p-3">
                <p className="label-mono mb-1.5 text-ink-faint">
                  what proves it
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {evidence.domain && (
                    <EvidenceChip label="domain" value={evidence.domain} />
                  )}
                  {evidence.domainCategory && (
                    <EvidenceChip
                      label="type"
                      value={evidence.domainCategory}
                    />
                  )}
                  {evidence.citationCount != null && (
                    <EvidenceChip
                      label="cited"
                      value={`${evidence.citationCount}×`}
                    />
                  )}
                  {evidence.mentionedCompetitors &&
                    evidence.mentionedCompetitors.length > 0 && (
                      <EvidenceChip
                        label="competitors"
                        value={evidence.mentionedCompetitors.join(", ")}
                      />
                    )}
                </div>
                {evidence.url && (
                  <a
                    href={evidence.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-body-13 text-accent hover:underline"
                  >
                    {evidence.title || evidence.url}
                  </a>
                )}
              </div>
            )}

            {/* What we couldn't check */}
            {artefact.couldNotCheck && (
              <div className="rounded-sm border border-dashed border-hairline-strong p-3">
                <p className="label-mono mb-1 text-ink-faint">
                  what we couldn&apos;t check
                </p>
                <p className="text-body-13 text-ink-muted">
                  {artefact.couldNotCheck}
                </p>
              </div>
            )}
          </div>
        )}

        {artefact && <ArtefactBlock artefact={artefact} />}
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-2 border-t border-hairline px-5 py-3">
        {rec.status === "suggested" && (
          <button
            onClick={() => onStatusChange(rec.id, "todo")}
            className="label-mono cursor-pointer rounded-sm border border-hairline px-3 py-1.5 text-ink-secondary transition-colors hover:border-accent hover:text-accent"
          >
            add to plan
          </button>
        )}
        {rec.status === "todo" && (
          <button
            onClick={() => onStatusChange(rec.id, "done")}
            disabled={disabled}
            className="label-mono cursor-pointer rounded-sm border border-accent bg-accent px-3 py-1.5 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            mark done
          </button>
        )}
        {/* Soft paywall: the action stays visible so the user can see what
            they're missing, per the Trakkr model in lib/plans.ts. */}
        {rec.status === "todo" && disabled && (
          <a
            href="/app/upgrade?feature=playbooks"
            className="label-mono text-accent hover:underline"
          >
            fix limit reached — upgrade
          </a>
        )}
        {rec.status === "todo" && (
          <button
            onClick={() => onStatusChange(rec.id, "archived")}
            className="label-mono cursor-pointer rounded-sm px-3 py-1.5 text-ink-faint transition-colors hover:text-ink-secondary"
          >
            skip
          </button>
        )}
      </div>
    </div>
  );
}

export default function FixPlaybook({
  recommendations,
  remaining,
}: {
  recommendations: Recommendation[];
  /** null = unlimited */
  remaining: number | null;
}) {
  const [recs, setRecs] = useState(recommendations);
  const [left, setLeft] = useState<number | null>(remaining);

  const sorted = [...recs].sort((a, b) => {
    const orderA = TYPE_ORDER[a.artefactType || ""] ?? 99;
    const orderB = TYPE_ORDER[b.artefactType || ""] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    const statusOrder: Record<string, number> = {
      todo: 0,
      suggested: 1,
      done: 2,
      archived: 3,
    };
    return (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
  });

  const active = sorted.filter(
    (r) => r.status === "suggested" || r.status === "todo",
  );
  const completed = sorted.filter((r) => r.status === "done");

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch("/api/recommendations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });

    if (!res.ok) {
      const err = await res.json();
      if (err.usage && typeof err.usage.remaining === "number") {
        setLeft(err.usage.remaining);
      }
      return;
    }

    if (status === "done" && left !== null) {
      setLeft(Math.max(0, left - 1));
    }

    if (status === "done" || status === "archived") {
      setRecs((prev) => prev.filter((r) => r.id !== id));
    } else {
      setRecs((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as Recommendation["status"] } : r)),
      );
    }
  };

  return (
    <div className="grid gap-4">
      {/* Active fixes */}
      {active.length === 0 ? (
        <div className="flex items-center justify-center rounded-card border border-dashed border-hairline-strong px-5 py-16 text-center">
          <div>
            <p className="text-body-15 font-[510] text-ink-muted">
              No fix recommendations yet
            </p>
            <p className="mt-1 max-w-[42ch] text-body-13 text-ink-faint">
              Run a scan to generate fix suggestions based on your citation gaps
              and site diagnostics.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {active.map((rec) => (
            <FixCard
              key={rec.id}
              rec={rec}
              onStatusChange={handleStatusChange}
              disabled={left !== null && left <= 0}
            />
          ))}
        </div>
      )}

      {/* Completed fixes */}
      {completed.length > 0 && (
        <div className="mt-4">
          <p className="label-mono mb-3 text-ink-faint">
            completed ({completed.length})
          </p>
          <div className="grid gap-2">
            {completed.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center gap-3 rounded-card border border-hairline px-5 py-3"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="shrink-0 text-emerald-500"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-13 text-ink-secondary">
                    {rec.action}
                  </p>
                </div>
                {rec.scoreAfter != null && rec.scoreBefore != null && (
                  <span className="label-mono text-ink-faint">
                    {rec.scoreBefore} → {rec.scoreAfter}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
