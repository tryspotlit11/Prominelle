"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Favicon from "@/components/home/Favicon";
import CopyButton from "@/components/app/features/CopyButton";
import Disclosure from "@/components/app/features/Disclosure";
import { CheckIcon, ExternalIcon, PlusIcon } from "@/components/app/features/icons";
import {
  BTN_PRIMARY,
  BTN_QUIET,
  BTN_SECONDARY,
  EmptyState,
  Group,
  LINK,
  PANEL,
  Section,
  SectionBody,
  Tag,
  plural,
} from "@/components/app/features/ui";
import { CATEGORY_LABELS, type DomainCategory } from "@/lib/domain-classify";
import type { Recommendation } from "@/lib/recommendations";
import type { Artefact } from "@/lib/artefacts";

const TYPE_LABELS: Record<string, string> = {
  "json-ld": "Structured data",
  "robots-txt": "Crawler access",
  "llms-txt": "AI discovery file",
  "outreach-pitch": "Outreach",
  "community-post": "Community post",
};

type Impact = "High" | "Medium" | "Low";

const IMPACT_STYLE: Record<Impact, string> = {
  High: "bg-[#e0795a]/[0.14] text-[#f0a184]",
  Medium: "bg-white/[0.1] text-ink-secondary",
  Low: "bg-white/[0.06] text-ink-muted",
};

/* Suggestions shown before "Show more": a short list gets done. */
const SHOW_FIRST = 8;

function sentenceCase(label: string) {
  return label.charAt(0) + label.slice(1).toLowerCase();
}

function categoryLabel(category: string) {
  const label = CATEGORY_LABELS[category as DomainCategory];
  return label ? sentenceCase(label) : category;
}

/* ── The draft (artefact) ──────────────────────────────────────────────── */

function DraftBlock({ artefact }: { artefact: Artefact }) {
  const typeLabel = TYPE_LABELS[artefact.type] || artefact.type;
  return (
    <div className="mt-2 overflow-hidden rounded-[12px] border border-white/[0.07] bg-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2">
        <p className="text-body-13 text-ink-muted">Draft · {typeLabel}</p>
        <CopyButton text={artefact.content} what={`${typeLabel.toLowerCase()} draft`} />
      </div>
      <pre className="max-h-[28rem] overflow-auto p-4 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-ink-secondary">
        {artefact.content}
      </pre>
    </div>
  );
}

/* ── Why we suggest it: what we think, what we saw, what we couldn't check ─ */

function Reasoning({ artefact }: { artefact: Artefact }) {
  const evidence = artefact.evidence;
  const facts: { label: string; value: string }[] = [];
  if (evidence?.domain) facts.push({ label: "Source", value: evidence.domain });
  if (evidence?.domainCategory)
    facts.push({ label: "Type of site", value: categoryLabel(evidence.domainCategory) });
  if (evidence?.citationCount != null)
    facts.push({
      label: "Used as a source",
      value: `${evidence.citationCount} ${evidence.citationCount === 1 ? "time" : "times"}`,
    });
  if (evidence?.mentionedCompetitors && evidence.mentionedCompetitors.length > 0)
    facts.push({ label: "Competitors it names", value: evidence.mentionedCompetitors.join(", ") });

  return (
    <dl className="mt-2 grid gap-4 rounded-[12px] border border-white/[0.07] px-4 py-4">
      <div>
        <dt className="text-body-13 font-[550] text-ink">What we think</dt>
        <dd className="mt-1 text-body-13 text-ink-secondary">{artefact.hypothesis}</dd>
      </div>

      {evidence && (facts.length > 0 || evidence.url) && (
        <div>
          <dt className="text-body-13 font-[550] text-ink">What we saw</dt>
          <dd className="mt-1.5">
            {facts.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {facts.map((f) => (
                  <li
                    key={f.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2.5 py-1 text-[12px]"
                  >
                    <span className="text-ink-muted">{f.label}</span>
                    <span className="font-[500] text-ink-secondary">{f.value}</span>
                  </li>
                ))}
              </ul>
            )}
            {evidence.url && (
              <a
                href={evidence.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-2 inline-flex min-h-9 max-w-full items-center gap-1.5 text-body-13 ${LINK}`}
              >
                <span className="truncate">{evidence.title || evidence.url}</span>
                <ExternalIcon size={12} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </dd>
        </div>
      )}

      {artefact.couldNotCheck && (
        <div>
          <dt className="text-body-13 font-[550] text-ink">What we couldn&apos;t check</dt>
          <dd className="mt-1 text-body-13 text-ink-muted">{artefact.couldNotCheck}</dd>
        </div>
      )}
    </dl>
  );
}

/* ── One fix ───────────────────────────────────────────────────────────── */

function FixCard({
  rec,
  onStatusChange,
  disabled,
  busy,
  impact,
}: {
  rec: Recommendation;
  onStatusChange: (id: string, status: string) => void;
  disabled: boolean;
  busy: boolean;
  impact?: Impact;
}) {
  const artefact = rec.artefact;
  const sourceDomain = artefact?.evidence?.domain;
  const titleId = `fix-${rec.id}-title`;

  return (
    <li>
      <article aria-labelledby={titleId} className={`${PANEL} px-5 py-5 sm:px-6`}>
        {(rec.artefactType || sourceDomain) && (
          <div className="flex flex-wrap items-center gap-2">
            {impact && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-[600] ${IMPACT_STYLE[impact]}`}>{impact} impact</span>
            )}
            {rec.artefactType && <Tag>{TYPE_LABELS[rec.artefactType] || rec.artefactType}</Tag>}
            {sourceDomain && (
              <span className="inline-flex items-center gap-1.5 text-body-13 text-ink-muted">
                <Favicon domain={sourceDomain} size={16} />
                {sourceDomain}
              </span>
            )}
          </div>
        )}

        {/* tabIndex -1 lets focus land here after the fix moves lists. */}
        <h3
          id={titleId}
          tabIndex={-1}
          className="mt-3 text-body-17 font-[550] text-ink focus:outline-none"
        >
          {rec.action}
        </h3>
        {rec.detail && (
          <p className="mt-1.5 max-w-[72ch] text-body-15 text-ink-secondary">
            {/* Older saved fixes say "2 time(s)". */}
            {rec.detail.replace(/\b(\d+) time\(s\)/g, (_, n: string) => (n === "1" ? "once" : n === "2" ? "twice" : `${n} times`))}
          </p>
        )}

        {artefact && (
          <div className="mt-3 flex flex-col gap-1">
            <Disclosure label="Why we suggest this" openLabel="Hide the reasons">
              <Reasoning artefact={artefact} />
            </Disclosure>
            <Disclosure label="Get the draft" openLabel="Hide the draft">
              <DraftBlock artefact={artefact} />
            </Disclosure>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
          {rec.status === "suggested" && (
            <button
              type="button"
              onClick={() => onStatusChange(rec.id, "todo")}
              disabled={busy}
              className={BTN_SECONDARY}
            >
              <PlusIcon size={13} />
              Add to worklist
            </button>
          )}
          {rec.status === "suggested" && (
            <button
              type="button"
              onClick={() => onStatusChange(rec.id, "archived")}
              disabled={busy}
              className={BTN_QUIET}
            >
              Not relevant
            </button>
          )}
          {rec.status === "todo" && (
            <button
              type="button"
              onClick={() => onStatusChange(rec.id, "done")}
              disabled={disabled || busy}
              className={BTN_PRIMARY}
            >
              <CheckIcon size={13} />
              Mark done
            </button>
          )}
          {/* Soft paywall: the action stays visible so the user can see what
              they're missing, per the Trakkr model in lib/plans.ts. */}
          {rec.status === "todo" && disabled && (
            <a
              href="/app/upgrade?feature=playbooks"
              className={`inline-flex min-h-10 items-center px-1 text-body-13 ${LINK}`}
            >
              Fix limit reached · Upgrade
            </a>
          )}
          {rec.status === "todo" && (
            <button
              type="button"
              onClick={() => onStatusChange(rec.id, "archived")}
              disabled={busy}
              className={BTN_QUIET}
            >
              Skip
            </button>
          )}
        </div>
      </article>
    </li>
  );
}

/* ── The worklist ──────────────────────────────────────────────────────── */

export default function FixPlaybook({
  recommendations,
  remaining,
  impacts = {},
}: {
  /** Already cleaned and ordered by impact (lib/worklist.ts). */
  recommendations: Recommendation[];
  /** null = unlimited */
  remaining: number | null;
  /** rec id → impact label. */
  impacts?: Record<string, Impact>;
}) {
  const [showAll, setShowAll] = useState(false);
  const [recs, setRecs] = useState(recommendations);
  const [left, setLeft] = useState<number | null>(remaining);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [pendingFocus, setPendingFocus] = useState<string | null>(null);

  /* After a fix moves or leaves a list, put focus somewhere sensible
     instead of letting it fall back to the top of the page. */
  useEffect(() => {
    if (!pendingFocus) return;
    document.getElementById(pendingFocus)?.focus();
    setPendingFocus(null);
  }, [pendingFocus, recs]);

  /* The list arrives ordered by impact (lib/worklist.ts); keep that order. */
  const sorted = recs;

  const todo = sorted.filter((r) => r.status === "todo");
  const suggested = sorted.filter((r) => r.status === "suggested");
  const completed = sorted.filter((r) => r.status === "done");
  const limitReached = left !== null && left <= 0;

  const handleStatusChange = async (id: string, status: string) => {
    /* Where focus should go if this card disappears: its neighbour in the
       same list, or the list heading. */
    const list = todo.some((r) => r.id === id) ? todo : suggested;
    const idx = list.findIndex((r) => r.id === id);
    const neighbour = list[idx + 1] ?? list[idx - 1];
    const fallback = neighbour ? `fix-${neighbour.id}-title` : "worklist-heading";

    setBusyId(id);
    setAnnouncement("");
    let res: Response;
    try {
      res = await fetch("/api/recommendations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
    } catch {
      setBusyId(null);
      setAnnouncement("That change didn't save. Check your connection and try again.");
      return;
    }
    setBusyId(null);

    if (!res.ok) {
      const err = await res.json();
      if (err.usage && typeof err.usage.remaining === "number") {
        setLeft(err.usage.remaining);
      }
      setAnnouncement(
        res.status === 402
          ? "You've used this month's fixes. Upgrade to mark more fixes done."
          : "That change didn't save. Please try again.",
      );
      return;
    }

    if (status === "done" && left !== null) {
      setLeft(Math.max(0, left - 1));
    }

    if (status === "done" || status === "archived") {
      setRecs((prev) => prev.filter((r) => r.id !== id));
      setPendingFocus(fallback);
    } else {
      setRecs((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as Recommendation["status"] } : r)),
      );
      setPendingFocus(`fix-${id}-title`);
    }

    setAnnouncement(
      status === "done"
        ? "Marked done. Its before-and-after record is in Results."
        : status === "archived"
          ? "Skipped. It's no longer in your worklist."
          : "Added to your worklist.",
    );
  };

  const live = (
    <p role="status" aria-live="polite" className="sr-only">
      {announcement}
    </p>
  );

  if (todo.length === 0 && suggested.length === 0 && completed.length === 0) {
    return (
      <>
        {live}
        <EmptyState
          title="No fixes yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run a scan
            </Link>
          }
        >
          Run a scan and we&apos;ll suggest fixes based on the sources AI
          answers use and on your site checks.
        </EmptyState>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {live}

      {limitReached && todo.length > 0 && (
        <p className="rounded-[12px] border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-body-13 text-ink-secondary">
          You&apos;ve used all of this month&apos;s fixes, so &ldquo;Mark done&rdquo;
          is paused.{" "}
          <a href="/app/upgrade?feature=playbooks" className={LINK}>
            See plans
          </a>
        </p>
      )}

      {/* ── In the worklist ─────────────────────────────────────────── */}
      <Group
        id="worklist"
        title="Your worklist"
        description={
          todo.length > 0
            ? `${plural(todo.length, "fix", "fixes")} to do. Mark each one done once the change is live.`
            : undefined
        }
      >
        {todo.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {todo.map((rec) => (
              <FixCard
                key={rec.id}
                rec={rec}
                onStatusChange={handleStatusChange}
                disabled={limitReached}
                busy={busyId === rec.id}
                impact={impacts[rec.id]}
              />
            ))}
          </ul>
        ) : (
          <p className="text-body-13 text-ink-muted">
            {suggested.length > 0
              ? "Nothing here yet. Add a suggested fix below to start your worklist."
              : "You're all caught up. Run a new scan to find more fixes."}
          </p>
        )}
      </Group>

      {/* ── Suggestions ─────────────────────────────────────────────── */}
      {suggested.length > 0 && (
        <Group
          id="suggested"
          title="Suggested fixes"
          description="Highest impact first. Add the ones you'll do to your worklist; mark the rest not relevant."
        >
          <ul className="flex flex-col gap-3">
            {(showAll ? suggested : suggested.slice(0, SHOW_FIRST)).map((rec) => (
              <FixCard
                key={rec.id}
                rec={rec}
                onStatusChange={handleStatusChange}
                disabled={limitReached}
                busy={busyId === rec.id}
                impact={impacts[rec.id]}
              />
            ))}
          </ul>
          {suggested.length > SHOW_FIRST && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className={`mt-3 ${BTN_SECONDARY}`}>
              {showAll ? "Show fewer" : `Show ${suggested.length - SHOW_FIRST} more`}
            </button>
          )}
        </Group>
      )}

      {/* ── Done ────────────────────────────────────────────────────── */}
      {completed.length > 0 && (
        <Section
          id="done"
          title={`Done (${completed.length})`}
          description={
            <>
              Before-and-after records for these are in{" "}
              <Link href="/app/record" className={LINK}>
                Results
              </Link>
              .
            </>
          }
        >
          <SectionBody>
            <Disclosure label={`Show ${plural(completed.length, "finished fix", "finished fixes")}`} openLabel="Hide finished fixes">
              <ul className="mt-2 flex flex-col">
                {completed.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-start gap-3 border-b border-white/[0.06] py-3 last:border-b-0"
                  >
                    <span className="mt-[3px] text-accent">
                      <CheckIcon size={13} />
                    </span>
                    <span className="min-w-0 flex-1 text-body-13 text-ink-secondary">
                      <span className="sr-only">Done: </span>
                      {rec.action}
                    </span>
                    {rec.scoreAfter != null && rec.scoreBefore != null && (
                      <span className="numeric shrink-0 text-body-13 text-ink-muted">
                        Score {rec.scoreBefore} → {rec.scoreAfter}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Disclosure>
          </SectionBody>
        </Section>
      )}
    </div>
  );
}
