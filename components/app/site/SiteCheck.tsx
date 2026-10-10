"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import Verdict from "@/components/app/report/Verdict";
import Favicon from "@/components/home/Favicon";
import CopyButton from "@/components/app/features/CopyButton";
import Disclosure from "@/components/app/features/Disclosure";
import Hint from "@/components/app/features/Hint";
import { ChevronDownIcon, RefreshIcon } from "@/components/app/features/icons";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  FOCUS,
  LINK,
  RowTh,
  Section,
  StatusPill,
  TBody,
  TableScroll,
  Td,
  Th,
  ToneIcon,
  formatDateTime,
  plural,
  type Tone,
} from "@/components/app/features/ui";
import type { AuditRun, AuditPageRow } from "@/lib/audit";
import { BOT_REGISTRY, CLASS_LABELS, type BotClass } from "@/lib/audit/bots";
import type { AuditCheck } from "@/lib/audit/checks/access";
import { ANSWER_BOT_COUNT, blockedAnswerBots, problemsFirst, productNames } from "@/lib/audit/summary";

/* Site check — "Can AI read my site?"
   One page instead of two (crawler access + page readiness), built the way
   the category does it best: it runs on its own (after a scan, or when this
   page opens with nothing fresh), says the answer in one line, and lists only
   what blocks AI. Everything that passed sits behind "details". Pages AI
   already cites, or that answer an AI search, come first. */

export interface SitePage extends AuditPageRow {
  /** Why this page matters: AI cites it, or it answers a predicted AI search. */
  tags: string[];
}

export default function SiteCheck({
  domain,
  run,
  state,
  checks,
  pages,
}: {
  domain: string | null;
  run: AuditRun | null;
  state: "fresh" | "running" | "stale";
  checks: AuditCheck[];
  pages: SitePage[];
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  async function runCheck(auto: boolean) {
    if (!domain) return;
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/audit/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, auto }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check didn't finish");
    } finally {
      setRunning(false);
    }
  }

  /* Nothing fresh: start on our own, once. Already running (e.g. right
     after a scan): look again every few seconds until it lands. */
  useEffect(() => {
    if (!domain) return;
    if (state === "stale" && !started.current) {
      started.current = true;
      void runCheck(true);
    }
    if (state === "running") {
      const t = setInterval(() => router.refresh(), 8000);
      return () => clearInterval(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, state]);

  const description = "Whether the AI tools that write answers can open your website and read your pages. It checks itself every week.";

  if (!domain) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Site check" description={description} />
        <EmptyState
          title="Add a brand first"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Run a scan to add a brand. The site check then runs on its own.
        </EmptyState>
      </div>
    );
  }

  const busy = running || state === "running" || (state === "stale" && !error);
  const header = (
    <PageHeader
      title="Site check"
      eyebrow={
        <span className="inline-flex items-center gap-2">
          <Favicon domain={domain} size={16} />
          {domain}
        </span>
      }
      description={description}
      actions={
        run && !busy ? (
          <button type="button" onClick={() => runCheck(false)} className={BTN_SECONDARY}>
            <RefreshIcon size={14} />
            Check again
          </button>
        ) : undefined
      }
    />
  );

  const errorLine = error && (
    <p role="alert" className="rounded-[12px] border border-danger/30 bg-danger/[0.06] px-4 py-3 text-body-13 text-danger">
      The check didn&apos;t finish: {error}.{" "}
      <button type="button" onClick={() => runCheck(false)} className={`underline ${FOCUS}`}>
        Try again
      </button>
    </p>
  );

  /* First check ever, in progress: one calm progress card. */
  if (!run || (busy && run.status !== "done")) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        {errorLine}
        {!error && <Checking domain={domain} />}
      </div>
    );
  }

  const siteChecks = checks.filter((c) => c.id.startsWith("A"));
  const blocked = blockedAnswerBots(siteChecks);
  const problems = problemsFirst(siteChecks);
  const serious = problems.filter((c) => c.status === "fail" || c.severity === "critical" || c.severity === "high");
  const minor = problems.filter((c) => !serious.includes(c));
  const notReady = pages.filter((p) => (p.scoreContent ?? 0) < 40);
  const keyNotReady = notReady.filter((p) => p.tags.length > 0);
  /* Readable, but could be easier for AI to quote (40–69). */
  const weakPages = pages.filter((p) => (p.scoreContent ?? 0) >= 40 && (p.scoreContent ?? 0) < 70).length;
  const reached = ANSWER_BOT_COUNT - blocked.length;
  const tone = blocked.length > 0 ? "bad" : serious.length > 0 || keyNotReady.length > 0 ? "mid" : "good";

  return (
    <div className="flex flex-col gap-6">
      {header}
      {errorLine}
      {busy && (
        <p role="status" className="text-body-13 text-ink-secondary">
          Checking {domain} again. The results below update when it finishes.
        </p>
      )}

      <Verdict
        tone={tone}
        badge={`${reached}/${ANSWER_BOT_COUNT}`}
        badgeSub="AI tools"
        headline={
          blocked.length > 0 ? (
            <>
              {productNames(blocked).join(", ")} can&apos;t read {domain}.
            </>
          ) : (
            <>AI tools can read {domain}.</>
          )
        }
        sub={
          blocked.length > 0 ? (
            <>Answers from these tools can&apos;t use your pages until this is fixed. The fix is below, ready to copy.</>
          ) : serious.length + keyNotReady.length > 0 ? (
            <>
              {plural(serious.length + keyNotReady.length, "thing")} still make it harder for AI to use your pages. Start below.
            </>
          ) : (
            <>
              Nothing blocks them.{" "}
              {minor.length + weakPages > 0
                ? `${plural(minor.length + weakPages, "small improvement")} below, when you have time.`
                : "Nothing to do here."}
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MiniStat label="AI tools that can read you" value={`${reached} of ${ANSWER_BOT_COUNT}`} tone={blocked.length ? "bad" : "good"} />
        <MiniStat
          label="Pages AI can use well"
          value={`${pages.filter((p) => (p.scoreContent ?? 0) >= 70).length} of ${pages.length}`}
          tone={notReady.length ? "bad" : pages.some((p) => (p.scoreContent ?? 0) < 70) ? "warn" : "good"}
        />
        <MiniStat
          label="Last checked"
          value={formatDateTime(run.finishedAt)}
          sub="Checks itself every week"
          tone="neutral"
        />
      </div>

      {/* ── What to fix ─────────────────────────────────────────────── */}
      {serious.length + keyNotReady.length + minor.length > 0 && (
        <Section
          id="to-fix"
          title="What to fix"
          description="Worst first. Where we can, the exact change is included, ready to copy."
        >
          <ul className="border-t border-white/[0.06]">
            {serious.map((check, i) => (
              <CheckItem key={`s-${check.id}-${i}`} check={check} />
            ))}
            {keyNotReady.length > 0 && (
              <li className="border-b border-white/[0.06] px-5 py-4 last:border-b-0 sm:px-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <h3 className="text-body-15 font-[550] text-ink">
                      {plural(keyNotReady.length, "important page")} {keyNotReady.length === 1 ? "is" : "are"} hard for AI to read
                    </h3>
                    <p className="mt-1 max-w-[72ch] text-body-13 text-ink-secondary">
                      AI already cites {keyNotReady.length === 1 ? "this page" : "these pages"} or they answer an AI search, but little of the text is readable without JavaScript, or key labels are missing. Open them in &ldquo;Your pages&rdquo; below.
                    </p>
                  </div>
                  <StatusPill tone="warn">Needs work</StatusPill>
                </div>
              </li>
            )}
            {minor.map((check, i) => (
              <CheckItem key={`m-${check.id}-${i}`} check={check} />
            ))}
          </ul>
        </Section>
      )}

      {/* ── Pages ───────────────────────────────────────────────────── */}
      {pages.length > 0 && <PagesTable pages={pages} />}

      {/* ── Details: crawler by crawler ────────────────────────────── */}
      <Section id="crawlers-details" title="Details" description="Every AI crawler we tested, and every site check, passed or not.">
        <div className="border-t border-white/[0.06] px-5 py-3 sm:px-6">
          <Disclosure label="Show every crawler and check" openLabel="Hide details">
            <div className="-mx-5 mt-3 flex flex-col gap-6 sm:-mx-6">
              <BotMatrix checks={siteChecks} />
              <ul className="border-t border-white/[0.06]">
                {siteChecks
                  .filter((c) => c.status === "pass" || c.status === "unknown")
                  .map((check, i) => (
                    <CheckItem key={`p-${check.id}-${i}`} check={check} />
                  ))}
              </ul>
            </div>
          </Disclosure>
        </div>
      </Section>
    </div>
  );
}

function Checking({ domain }: { domain: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-4 rounded-[18px] border border-white/[0.07] bg-white/[0.02] px-6 py-12 text-center">
      <span aria-hidden className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-white/[0.12] motion-safe:animate-ping" />
        <span className="h-3 w-3 rounded-full bg-accent" />
      </span>
      <p className="text-body-17 font-[550] text-ink">Checking {domain}…</p>
      <p className="max-w-[46ch] text-body-13 text-ink-secondary">
        We&apos;re opening your site as {BOT_REGISTRY.length} AI crawlers and reading your main pages. It takes about a minute, and you can leave this page.
      </p>
    </div>
  );
}

function MiniStat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone: Tone }) {
  const color = tone === "bad" ? "text-danger" : tone === "warn" ? "text-[#e0b25c]" : tone === "good" ? "text-[#4fd1a5]" : "text-ink";
  return (
    <div className="rounded-[16px] border border-white/[0.07] bg-white/[0.02] px-5 py-4">
      <p className="text-body-13 text-ink-muted">{label}</p>
      <p className={`numeric mt-1 text-title-20 ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 text-[12px] text-ink-muted">{sub}</p>}
    </div>
  );
}

/* ── Pages ─────────────────────────────────────────────────────────────── */

function PagesTable({ pages }: { pages: SitePage[] }) {
  const [expandedPage, setExpandedPage] = useState<string | null>(null);
  const [pageChecks, setPageChecks] = useState<{ accessChecks: AuditCheck[]; contentChecks: AuditCheck[] } | null>(null);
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
      setPageChecks(res.ok ? await res.json() : null);
    } catch {
      setPageChecks(null);
    } finally {
      setLoading(false);
    }
  }

  /* Pages that matter to AI first, then the weakest. */
  const sorted = [...pages].sort((a, b) => b.tags.length - a.tags.length || (a.scoreContent ?? 0) - (b.scoreContent ?? 0));

  return (
    <Section
      id="pages"
      title="Your pages"
      description={`${plural(pages.length, "page")} checked. Pages AI already cites, or that answer an AI search, come first. Open one to see what to change.`}
    >
      <TableScroll label="Pages checked" minWidth="40rem">
        <thead>
          <tr>
            <Th>Page</Th>
            <Th>
              <span className="inline-flex items-center gap-2">
                Readiness
                <Hint
                  label="About readiness"
                  text="How easily AI can read the page and quote it: text readable without JavaScript, headings, description, structured data, dates, length and page structure."
                />
              </span>
            </Th>
            <Th align="right">Response time</Th>
          </tr>
        </thead>
        {sorted.map((page) => (
          <PageRow
            key={page.id}
            page={page}
            isExpanded={expandedPage === page.id}
            loading={loading && expandedPage === page.id}
            checks={expandedPage === page.id ? pageChecks : null}
            onToggle={() => togglePage(page.id)}
          />
        ))}
      </TableScroll>
    </Section>
  );
}

function scoreTone(score: number): { tone: Tone; label: string } {
  if (score >= 70) return { tone: "good", label: "Ready" };
  if (score >= 40) return { tone: "warn", label: "Needs work" };
  return { tone: "bad", label: "Not ready" };
}

function PageRow({
  page,
  isExpanded,
  loading,
  checks,
  onToggle,
}: {
  page: SitePage;
  isExpanded: boolean;
  loading: boolean;
  checks: { accessChecks: AuditCheck[]; contentChecks: AuditCheck[] } | null;
  onToggle: () => void;
}) {
  const urlPath = (() => {
    try {
      return new URL(page.url).pathname;
    } catch {
      return page.url;
    }
  })();
  const path = urlPath === "/" ? "/" : urlPath.replace(/\/$/, "");
  const score = page.scoreContent ?? 0;
  const readiness = scoreTone(score);
  const detailsId = `page-checks-${page.id}`;

  return (
    <tbody className="[&:last-child>tr>*]:border-b-0">
      <tr>
        <RowTh className="max-w-[26rem]">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            className={`-mx-2 inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 text-left font-[500] text-ink transition-colors duration-150 hover:bg-white/[0.04] ${FOCUS}`}
          >
            <ChevronDownIcon size={14} className={`shrink-0 text-ink-muted ${isExpanded ? "rotate-180" : ""}`} />
            <span className="truncate" title={page.url}>
              <span className="sr-only">{isExpanded ? "Hide checks for " : "Show checks for "}</span>
              {path}
            </span>
          </button>
          {page.tags.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-1.5 pl-6">
              {page.tags.map((t) => (
                <span key={t} className="rounded-full bg-accent/[0.12] px-2 py-px text-[11px] font-[550] text-accent">
                  {t}
                </span>
              ))}
            </span>
          )}
        </RowTh>
        <Td>
          <span className="inline-flex items-center gap-2.5">
            <span className="numeric w-7 text-right text-body-15 font-[550] text-ink">{score}</span>
            <StatusPill tone={readiness.tone}>{readiness.label}</StatusPill>
          </span>
        </Td>
        <Td align="right" className="numeric whitespace-nowrap">
          {page.ttfbMs > 0 ? `${page.ttfbMs} ms` : "—"}
        </Td>
      </tr>

      <tr id={detailsId} hidden={!isExpanded}>
        <td colSpan={3} className="border-b border-white/[0.06] bg-white/[0.015] px-5 py-4 sm:px-6">
          {isExpanded &&
            (loading ? (
              <p className="text-body-13 text-ink-muted">Loading checks for {path}…</p>
            ) : checks ? (
              <div className="grid gap-6 md:grid-cols-2">
                {checks.contentChecks.length > 0 && <CheckGroup title="Can AI read it" checks={checks.contentChecks} />}
                {checks.accessChecks.length > 0 && <CheckGroup title="Can AI reach it" checks={checks.accessChecks} />}
                {checks.contentChecks.length === 0 && checks.accessChecks.length === 0 && (
                  <p className="text-body-13 text-ink-muted">No checks were recorded for this page.</p>
                )}
              </div>
            ) : (
              <p className="text-body-13 text-ink-muted">We couldn&apos;t load the checks for this page. Close it and try again.</p>
            ))}
        </td>
      </tr>
    </tbody>
  );
}

const CHECK_STATUS: Record<string, { tone: Tone; label: string }> = {
  pass: { tone: "good", label: "Passed" },
  warn: { tone: "warn", label: "Warning" },
  fail: { tone: "bad", label: "Failed" },
  unknown: { tone: "neutral", label: "Unknown" },
};

const TONE_TEXT: Record<Tone, string> = {
  good: "text-accent",
  warn: "text-ink-secondary",
  bad: "text-danger",
  neutral: "text-ink-muted",
};

function CheckGroup({ title, checks }: { title: string; checks: AuditCheck[] }) {
  const order: Record<string, number> = { fail: 0, warn: 1, unknown: 2, pass: 3 };
  const sorted = [...checks].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  return (
    <div>
      <h3 className="text-body-13 font-[550] text-ink">{title}</h3>
      <ul className="mt-3 flex flex-col gap-3">
        {sorted.map((c) => {
          const s = CHECK_STATUS[c.status] ?? CHECK_STATUS.unknown;
          const detail = (c.evidence as Record<string, unknown>)?.detail as string | undefined;
          return (
            <li key={c.id} className="flex items-start gap-2.5 text-body-13">
              <span className={`mt-[3px] ${TONE_TEXT[s.tone]}`}>
                <ToneIcon tone={s.tone} size={12} />
              </span>
              <div className="min-w-0">
                <p>
                  <span className="font-[500] text-ink">{c.label}</span>
                  <span className={`ml-2 ${TONE_TEXT[s.tone]}`}>{s.label}</span>
                </p>
                {detail && <p className="mt-0.5 leading-snug text-ink-muted">{detail}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── One check ─────────────────────────────────────────────────────────── */

const STATUS: Record<string, { tone: Tone; label: string }> = {
  fail: { tone: "bad", label: "Failed" },
  warn: { tone: "warn", label: "Warning" },
  pass: { tone: "good", label: "Passed" },
  unknown: { tone: "neutral", label: "Unknown" },
};

const SEVERITY: Record<string, string> = {
  critical: "Critical",
  high: "High impact",
  medium: "Medium impact",
  low: "Low impact",
};

const FIX_WHERE: Record<string, string> = {
  "robots-txt": "Add this to your robots.txt file",
  "waf-allow-rule": "Add this rule to your firewall",
  "meta-robots": "Update this tag in your page's HTML",
};

function CheckItem({ check }: { check: AuditCheck }) {
  const status = STATUS[check.status] ?? STATUS.unknown;
  const detail = (check.evidence as Record<string, unknown>)?.detail as string | undefined;

  return (
    <li className="border-b border-white/[0.06] px-5 py-4 last:border-b-0 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h3 className="text-body-15 font-[550] text-ink">{check.label}</h3>
          {detail && <p className="mt-1 max-w-[72ch] text-body-13 text-ink-secondary">{detail}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
          {check.status !== "pass" && SEVERITY[check.severity] && (
            <span className="text-body-13 text-ink-muted">{SEVERITY[check.severity]}</span>
          )}
        </div>
      </div>

      {check.artefact && check.status !== "pass" && (
        <Disclosure label="Show the fix" openLabel="Hide the fix" className="mt-2">
          <div className="mt-2 overflow-hidden rounded-[12px] border border-white/[0.07] bg-black/20">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2">
              <p className="text-body-13 text-ink-muted">
                {FIX_WHERE[check.artefact.type] ?? "Copy this change and apply it to your site"}
              </p>
              <CopyButton text={check.artefact.content} what="fix" />
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-ink-secondary">
              {check.artefact.content}
            </pre>
          </div>
        </Disclosure>
      )}
    </li>
  );
}

/* ── Crawler table ─────────────────────────────────────────────────────── */

/* Plain-English notes per crawler group (kept here rather than using the
   terser lib descriptions, which read as absolute claims). */
const GROUP_NOTES: Record<BotClass, string> = {
  search: "They build the indexes AI answers draw sources from. If they are blocked, your pages can't be used.",
  user: "They open a page live when someone asks an AI assistant about it.",
  training: "They collect text to train AI models. Blocking them is a legitimate choice; it doesn't block the search crawlers above.",
};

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
    <Section
      id="crawlers"
      title="Crawler access"
      description="Each AI crawler we tested, grouped by what it does. Search crawlers matter most: AI answers take their sources from them."
    >
      <TableScroll label="Crawler access" minWidth="38rem">
        <thead>
          <tr>
            <Th>Crawler</Th>
            <Th>Company</Th>
            <Th>
              <span className="inline-flex items-center gap-2">
                robots.txt
                <Hint
                  label="About robots.txt"
                  text="The file on your site that tells crawlers what they may read. Blocked here means the crawler is asked not to visit."
                />
              </span>
            </Th>
            <Th>
              <span className="inline-flex items-center gap-2">
                Live request
                <Hint
                  label="About live requests"
                  text="We visited your site as each crawler. Blocked means your server or firewall refused the request."
                  align="right"
                />
              </span>
            </Th>
          </tr>
        </thead>
        {classes.map((cls) => {
          const bots = BOT_REGISTRY.filter((b) => b.cls === cls);
          const allowed = bots.filter(
            (b) => !robotsBlocked.has(b.name) && !liveBlocked.has(b.name),
          ).length;
          /* Blocking a training crawler is a legitimate choice, so it is
             shown as a neutral state rather than a failure. */
          const blockedTone: Tone = cls === "training" ? "neutral" : "bad";

          return (
            <TBody key={cls}>
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={4}
                  className="border-y border-white/[0.06] bg-white/[0.015] px-5 pt-4 pb-3 text-left font-normal sm:px-6"
                >
                  <span className="block text-body-13 font-[550] text-ink">
                    {CLASS_LABELS[cls]} crawlers
                    <span className="font-normal text-ink-muted">
                      {" "}
                      · {allowed} of {bots.length} can reach you
                    </span>
                  </span>
                  <span className="mt-0.5 block text-body-13 text-ink-muted">
                    {GROUP_NOTES[cls]}
                  </span>
                </th>
              </tr>
              {bots.map((bot) => (
                <tr key={bot.name}>
                  <RowTh className="font-[500] text-ink!">{bot.name}</RowTh>
                  <Td>{bot.operator}</Td>
                  <Td>
                    {robotsBlocked.has(bot.name) ? (
                      <StatusPill tone={blockedTone}>Blocked</StatusPill>
                    ) : (
                      <StatusPill tone="good">Allowed</StatusPill>
                    )}
                  </Td>
                  <Td>
                    {liveBlocked.has(bot.name) ? (
                      <StatusPill tone={blockedTone}>Blocked</StatusPill>
                    ) : (
                      <StatusPill tone="good">Reached</StatusPill>
                    )}
                  </Td>
                </tr>
              ))}
            </TBody>
          );
        })}
      </TableScroll>
    </Section>
  );
}
