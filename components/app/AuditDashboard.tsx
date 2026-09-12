"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import { Panel, PanelHeader, PanelBody, EmptyNote } from "@/components/app/Panel";
import type { AuditSite, AuditRun } from "@/lib/audit";
import {
  BOT_REGISTRY,
  CLASS_LABELS,
  CLASS_DESCRIPTIONS,
  type BotClass,
} from "@/lib/audit/bots";
import type { AuditCheck } from "@/lib/audit/checks/access";

interface Props {
  site: AuditSite | null;
  run: AuditRun | null;
  checks: AuditCheck[];
  domain: string | null;
  clientId: string | null;
  userId: string;
}

export default function AuditDashboard({
  site,
  run,
  checks,
  domain,
  clientId,
  userId,
}: Props) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRunAudit() {
    if (!domain || !clientId) return;
    setRunning(true);
    setError(null);

    try {
      const res = await fetch("/api/audit/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, clientId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit failed");
    } finally {
      setRunning(false);
    }
  }

  // ── Empty state ────────────────────────────────────────────────────
  if (!domain) {
    return (
      <div className="grid gap-4">
        <Card variant="plate" className="p-5 sm:p-6">
          <p className="label-mono text-accent">reach / can AI reach you</p>
          <h1 className="mt-3 text-title-32 text-ink">GEO audit</h1>
          <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
            Run your first scan to add a brand — the audit starts automatically.
            We crawl your sitemap, test 16 AI bots, and check every page.
            Nothing to paste.
          </p>
        </Card>
      </div>
    );
  }

  const siteChecks = checks.filter(
    (c) => c.id.startsWith("A"),
  );
  const failChecks = siteChecks.filter((c) => c.status === "fail");
  const warnChecks = siteChecks.filter((c) => c.status === "warn");
  const passChecks = siteChecks.filter((c) => c.status === "pass");

  const scoreLabel =
    run?.scoreAccess != null ? `${run.scoreAccess}%` : "—";

  const scoreTone: "accent" | "neutral" | "missing" =
    (run?.scoreAccess ?? 0) >= 80
      ? "accent"
      : (run?.scoreAccess ?? 0) >= 50
        ? "neutral"
        : "missing";

  return (
    <div className="grid gap-4">
      {/* ── Header strip ────────────────────────────────────────────── */}
      <Card variant="plate" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-mono text-accent">reach / can AI reach you</p>
            <h1 className="mt-2 text-title-32 text-ink">
              GEO audit{" "}
              <span className="text-ink-muted font-normal">— {domain}</span>
            </h1>
            <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
              Can 16 AI bots reach your site? We test robots.txt, HTTP access,
              WAF blocks, meta directives, speed, and sitemap — then turn every
              failure into a fix.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {run && (
              <>
                <div className="text-right">
                  <p className="label-mono text-ink-faint">access</p>
                  <p className="mt-1 text-title-24 text-ink">{scoreLabel}</p>
                </div>
                {run.scoreContent != null && (
                  <div className="text-right">
                    <p className="label-mono text-ink-faint">content</p>
                    <p className="mt-1 text-title-24 text-ink">{run.scoreContent}%</p>
                  </div>
                )}
              </>
            )}
            <button
              onClick={handleRunAudit}
              disabled={running}
              className="btn-primary shrink-0 px-5 py-2.5 text-body-13 font-[590] disabled:opacity-50"
            >
              {running ? "Running audit…" : run ? "Run again" : "Run audit"}
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-body-13 text-red-400">{error}</p>
        )}

        {run && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Chip tone={scoreTone} mono>
              {failChecks.length} fail
            </Chip>
            <Chip tone="neutral" mono>
              {warnChecks.length} warn
            </Chip>
            <Chip tone="accent" mono>
              {passChecks.length} pass
            </Chip>
            <Chip tone="quiet" mono>
              {run.pagesDone} page{run.pagesDone !== 1 ? "s" : ""} audited
            </Chip>
            {run.finishedAt && (
              <Chip tone="quiet" mono>
                {new Date(run.finishedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Chip>
            )}
          </div>
        )}
      </Card>

      {/* ── Bot matrix ──────────────────────────────────────────────── */}
      {run ? (
        <BotMatrix checks={siteChecks} />
      ) : (
        <Panel>
          <PanelHeader
            label="bot matrix"
            title="AI bot access"
            hint="Which of the 16 AI bots can reach your site. Search-index bots drive citations — they matter most."
          />
          <PanelBody>
            <EmptyNote>
              Run an audit to see which AI bots can reach your site.
            </EmptyNote>
          </PanelBody>
        </Panel>
      )}

      {/* ── Site checks detail ──────────────────────────────────────── */}
      {siteChecks.length > 0 && (
        <Panel>
          <PanelHeader
            label="checks"
            title="Site-level checks"
            hint="Each check tests one aspect of your site's accessibility to AI bots."
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>check</th>
                  <th>status</th>
                  <th>severity</th>
                  <th>detail</th>
                </tr>
              </thead>
              <tbody>
                {siteChecks.map((check, idx) => (
                  <tr key={`${check.id}-${idx}`}>
                    <td>
                      <span className="font-[510] text-ink">{check.label}</span>
                    </td>
                    <td>
                      <StatusChip status={check.status} />
                    </td>
                    <td>
                      <SeverityLabel severity={check.severity} />
                    </td>
                    <td className="max-w-[40ch] text-ink-secondary">
                      {(check.evidence as Record<string, unknown>)?.detail as string || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ── Bot matrix component ──────────────────────────────────────────────── */

function BotMatrix({ checks }: { checks: AuditCheck[] }) {
  const robotsCheck = checks.find((c) => c.id === "A1");
  const liveCheck = checks.find((c) => c.id === "A2");

  const robotsBlocked = new Set<string>(
    ((robotsCheck?.evidence as Record<string, unknown>)?.blockedSearch as string[]) ||
    ((robotsCheck?.evidence as Record<string, unknown>)?.blockedTraining as string[]) ||
    [],
  );

  const liveBlocked = new Set<string>(
    (
      ((liveCheck?.evidence as Record<string, unknown>)?.blockedBots as Array<{ bot: string }>) ||
      []
    ).map((b) => b.bot),
  );

  const classes: BotClass[] = ["search", "user", "training"];

  return (
    <Panel>
      <PanelHeader
        label="bot matrix"
        title="AI bot access"
        hint="Search-index bots build the index AI uses for citations. If they're blocked, you're invisible. Training bots are optional — blocking them is a legitimate choice."
      />
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>bot</th>
              <th>operator</th>
              <th>class</th>
              <th>robots.txt</th>
              <th>HTTP access</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((cls) => {
              const bots = BOT_REGISTRY.filter((b) => b.cls === cls);
              return bots.map((bot, i) => (
                <tr key={bot.name} className={i === 0 && cls !== "search" ? "border-t-2 border-hairline-strong" : ""}>
                  <td>
                    <span className={cls === "search" ? "font-[590] text-ink" : "text-ink"}>
                      {bot.name}
                    </span>
                    {i === 0 && (
                      <span className="label-mono ml-2 text-ink-faint">
                        {CLASS_LABELS[cls]}
                      </span>
                    )}
                  </td>
                  <td className="text-ink-muted">{bot.operator}</td>
                  <td>
                    <span className="label-mono text-ink-faint">
                      {CLASS_LABELS[cls]}
                    </span>
                  </td>
                  <td>
                    {robotsBlocked.has(bot.name) ? (
                      <Chip tone="missing" mono>blocked</Chip>
                    ) : (
                      <Chip tone="accent" mono>allowed</Chip>
                    )}
                  </td>
                  <td>
                    {liveBlocked.has(bot.name) ? (
                      <Chip tone="missing" mono>blocked</Chip>
                    ) : (
                      <Chip tone="accent" mono>ok</Chip>
                    )}
                  </td>
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-hairline px-5 py-3">
        <p className="text-body-13 text-ink-faint">
          <strong className="text-ink-muted">Search index</strong> = citations come from here.{" "}
          <strong className="text-ink-muted">Live answer</strong> = AI quotes your page in real time.{" "}
          <strong className="text-ink-muted">Training</strong> = blocking is fine, won&apos;t hurt visibility.
        </p>
      </div>
    </Panel>
  );
}

/* ── Shared small components ──────────────────────────────────────────── */

function StatusChip({ status }: { status: string }) {
  const tone: "accent" | "neutral" | "missing" =
    status === "pass" ? "accent" : status === "warn" ? "neutral" : "missing";
  return (
    <Chip tone={tone} mono>
      {status}
    </Chip>
  );
}

function SeverityLabel({ severity }: { severity: string }) {
  const color =
    severity === "critical"
      ? "text-red-400"
      : severity === "high"
        ? "text-amber-400"
        : severity === "medium"
          ? "text-ink-muted"
          : "text-ink-faint";
  return <span className={`label-mono ${color}`}>{severity}</span>;
}
