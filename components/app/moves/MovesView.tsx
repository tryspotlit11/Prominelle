"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Card from "@/components/app/report/Card";
import { ArrowRightIcon, CheckIcon, RefreshIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, EmptyState, FOCUS, LINK, formatDate } from "@/components/app/features/ui";
import type { LibraryRow } from "@/lib/moves/library";
import type { HubLog } from "@/lib/moves/store";
import { GOAL_LABEL, QUICK_MIN, TYPE_NAME, goalOf, type BrandFacts, type FactCheck, type Move } from "@/lib/moves/types";
import type { TrackingState } from "@/lib/tracking";
import TrackingNote from "./TrackingNote";
import { BeforeAfter, KindTag, LiveBadge, MoveStatus, Rivals, daysLeft } from "./parts";

/* Improve · This week: the Monday plan.
   1. The plan: a verdict line and what autopilot did this week (scans
      read, facts checked, moves found, drafts written, live checks).
   2. Big moves: this week's 3 picks (1 on Free), each with a ready draft.
   3. Your to-do: moves you accepted (18 Dec), then All moves grouped by
      goal with impact and effort, each one Accept away from the to-do.
   4. Is ChatGPT right about you? The Facts check (price, plans, free
      plan, features, and who ChatGPT thinks you are) runs as a
      background job; every wrong claim becomes a move.
   5. Receipts: what's live and being measured, and what was earned.
   Proof (Search Console + "which AI sent you"), brand facts, the Fix
   Library and the Business Hub log fold below.
   Drafts only: Spotlit never sends, publishes or posts. */

export interface MovesViewProps {
  brand: string;
  domain: string;
  week: string;
  weekStart: string;
  moves: Move[];
  facts: BrandFacts;
  factsSaved: boolean;
  library: LibraryRow[];
  libraryMin: number;
  hubLogs: HubLog[];
  picks: number;
  free: boolean;
  /** Questions ChatGPT names you in at least once (the same count as Prompts). */
  named: number;
  tracked: number;
  scansThisWeek: number;
  hasScan: boolean;
  /** Weekly checks: the note shows when they're off. */
  tracking?: TrackingState | null;
  /** Search Console connected (Settings → Connections). */
  gscConnected?: boolean;
  gscAvailable?: boolean;
}

export default function MovesView(p: MovesViewProps) {
  const { moves, week } = p;
  const thisWeek = moves.filter((m) => m.pickedWeek === week && m.status !== "expired" && m.status !== "dismissed");
  const measuring = moves.filter((m) => m.status === "measuring").sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""));
  const done = moves.filter((m) => m.status === "done").sort((a, b) => (b.measuredAt ?? "").localeCompare(a.measuredAt ?? ""));
  /* accepted moves (To do) outside this week's picks, then everything else by goal */
  const todo = moves.filter((m) => m.status === "in_progress" && m.pickedWeek !== week).sort((a, b) => b.score - a.score);
  const earned = done.filter((m) => m.verdict === "worked").length;
  const targeted = new Set(thisWeek.flatMap((m) => m.evidence.targets.map((t) => t.key))).size;

  if (!p.hasScan) {
    return (
      <EmptyState title="Run your first scan" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
        Moves come from your real ChatGPT answers. Scan your site first, and your first moves appear here.
      </EmptyState>
    );
  }

  /* what autopilot did since Monday, from the data itself */
  const since = p.weekStart;
  const inWeek = (d: string | null | undefined) => Boolean(d && d >= since);
  const auto = {
    scans: p.scansThisWeek,
    factsAt: p.facts.check?.checkedAt ?? null,
    found: moves.filter((m) => inWeek(m.createdAt)).length,
    drafts: moves.filter((m) => inWeek(m.draft?.writtenAt) && m.status !== "dismissed").length,
    checks: moves.filter((m) => inWeek(m.check?.checkedAt)).length,
    receipts: moves.filter((m) => inWeek(m.measuredAt)).length,
  };

  return (
    <div className="flex flex-col gap-7">
      <Plan p={p} thisWeek={thisWeek} targeted={targeted} earned={earned} measuring={measuring.filter((m) => m.bet).length} auto={auto} />

      <TrackingNote t={p.tracking ?? null} live={false} />

      {!p.factsSaved && <FactsNudge />}

      {thisWeek.length > 0 && (
        <section aria-labelledby="big-title" className="flex flex-col gap-3">
          <SectionHead id="big-title" title="Big moves" sub={`Picked Monday: the moves most likely to get ${p.brand} named.`} />
          <ul className="rr-stagger grid grid-cols-1 gap-4 lg:grid-cols-3">
            {thisWeek.map((m, i) => (
              <MoveCard key={m.id} m={m} n={i + 1} />
            ))}
          </ul>
          {p.free && (
            <p className="text-body-13 text-ink-muted">
              Free picks your top move each week. <Link href="/app/settings/plan" className={LINK}>Pro</Link> picks three, with a receipt for each.
            </p>
          )}
        </section>
      )}

      {todo.length > 0 && (
        <section aria-labelledby="todo-title" className="flex flex-col gap-3">
          <SectionHead id="todo-title" title="Your to-do" sub={`${todo.length} ${todo.length === 1 ? "move" : "moves"} you accepted. Finish one, mark it live, and it gets a receipt.`} />
          <ul className="overflow-hidden rounded-[16px] border border-white/[0.07]">
            {todo.map((m) => (
              <QuickRow key={m.id} m={m} />
            ))}
          </ul>
        </section>
      )}

      <WorkAreas moves={moves} week={week} />

      {measuring.length > 0 && (
        <Card id="measuring" title="Live and measuring" hint="Moves you shipped. Each scan asks their questions again; the verdict comes at the end of the window (from day 14 if it's already earned)." bodyClassName="pb-2">
          <ul>
            {measuring.map((m) => (
              <ReceiptRow key={m.id} m={m} />
            ))}
          </ul>
        </Card>
      )}

      {done.length > 0 && (
        <Card id="receipts" title="Receipts" description={`${earned} of ${done.length} earned. "Earned" = ChatGPT named you clearly more often for that move's questions. We record what changed; we don't claim the move caused it.`} bodyClassName="pb-2">
          <ul>
            {done.slice(0, 12).map((m) => (
              <ReceiptRow key={m.id} m={m} />
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <ProofCard gsc={Boolean(p.gscConnected)} gscOn={p.gscAvailable !== false} />
        <LibraryCard rows={p.library} min={p.libraryMin} />
      </div>

      <HowPicked />
    </div>
  );
}

export function SectionHead({ id, title, sub, right }: { id: string; title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 id={id} className="text-[15px] font-[550] text-ink">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-body-13 text-ink-muted">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/* ── The plan ─────────────────────────────────────────── */

function Plan({
  p,
  thisWeek,
  targeted,
  earned,
  measuring,
  auto,
}: {
  p: MovesViewProps;
  thisWeek: Move[];
  targeted: number;
  earned: number;
  measuring: number;
  auto: { scans: number; factsAt: string | null; found: number; drafts: number; checks: number; receipts: number };
}) {
  const shipped = thisWeek.filter((m) => m.status === "measuring" || m.status === "done").length;
  const headline =
    thisWeek.length === 0
      ? `No big moves this week. ChatGPT names ${p.brand} in the questions you track.`
      : shipped === thisWeek.length
        ? `All ${thisWeek.length} moves are live. The scans do the rest.`
        : `ChatGPT names ${p.brand} in ${p.named} of ${p.tracked} questions. ${thisWeek.length === 1 ? "This week's move targets" : `This week's ${thisWeek.length} moves target`} ${targeted} of them.`;
  const items: { label: string; done: boolean }[] = [
    { label: auto.scans ? `Read ${auto.scans} ${auto.scans === 1 ? "scan" : "scans"} of real ChatGPT answers` : p.tracking && !p.tracking.on ? "Weekly checks are off" : "Waiting for this week's scan", done: auto.scans > 0 },
    { label: auto.factsAt ? `Checked your facts ${formatDate(auto.factsAt)}` : "Facts check not run yet", done: Boolean(auto.factsAt && auto.factsAt >= p.weekStart) },
    { label: `Found ${auto.found} new ${auto.found === 1 ? "move" : "moves"}`, done: auto.found > 0 },
    { label: `Wrote ${auto.drafts} ${auto.drafts === 1 ? "draft" : "drafts"}`, done: auto.drafts > 0 },
    { label: `Ran ${auto.checks} live ${auto.checks === 1 ? "check" : "checks"}`, done: auto.checks > 0 },
  ];
  return (
    <section aria-label="This week's plan" className="relative overflow-hidden rounded-[20px] border border-white/[0.08] bg-[radial-gradient(120%_140%_at_0%_0%,rgb(255_214_140/0.07),transparent_55%),linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.01))] p-5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)] sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex max-w-[62ch] flex-col gap-3">
          <p className="text-[11px] font-[550] tracking-[0.1em] text-ink-muted uppercase">Week of {formatDate(p.weekStart)}</p>
          <h2 className="text-[22px] leading-[1.3] font-[550] tracking-[-0.01em] text-ink sm:text-[24px]">{headline}</h2>
          <p className="text-body-13 text-ink-secondary">Ship a move, mark it live, and the weekly scans show if ChatGPT starts naming you.</p>
          <div className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
            <Figure n={`${shipped}/${thisWeek.length}`} label="shipped this week" />
            <Figure n={String(measuring)} label="live and measuring" />
            <Figure n={String(earned)} label="earned so far" good={earned > 0} />
          </div>
        </div>
        <div className="w-full shrink-0 rounded-[14px] border border-white/[0.07] bg-black/20 p-4 lg:w-[300px]">
          <p className="mb-3 flex items-center gap-2 text-[12px] font-[550] text-ink">
            <SparkIcon size={13} />
            Autopilot this week
          </p>
          <ul className="flex flex-col gap-2">
            {items.map((i) => (
              <li key={i.label} className="flex items-center gap-2.5 text-[12.5px]">
                <span aria-hidden className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${i.done ? "bg-[#4fd1a5]/15 text-[#4fd1a5]" : "border border-white/15"}`}>
                  {i.done && <CheckIcon size={9} />}
                </span>
                <span className={i.done ? "text-ink-secondary" : "text-ink-muted"}>{i.label}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11.5px] leading-5 text-ink-muted">Runs daily. It never sends, publishes or posts for you.</p>
        </div>
      </div>
    </section>
  );
}

function Figure({ n, label, good = false }: { n: string; label: string; good?: boolean }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className={`numeric text-[20px] font-[550] ${good ? "text-[#4fd1a5]" : "text-ink"}`}>{n}</span>
      <span className="text-[12px] text-ink-muted">{label}</span>
    </span>
  );
}

/* ── Moves ────────────────────────────────────────────── */

export function MoveCard({ m, n }: { m: Move; n: number }) {
  const t = m.evidence.targets;
  const live = m.status === "measuring" || m.status === "done";
  return (
    <li className="rr-card-in group relative flex min-w-0 flex-col gap-3 rounded-[18px] border border-white/[0.07] bg-[linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.012))] p-5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)] transition-colors duration-200 hover:border-white/[0.14]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span className="numeric flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.12] text-[11px] text-ink-secondary">{n}</span>
          <KindTag m={m} />
        </span>
        {live ? <LiveBadge m={m} /> : <MoveStatus m={m} />}
      </div>
      <h3 className="text-body-15 leading-6 font-[550] text-ink">{m.title}</h3>
      <p className="line-clamp-3 text-body-13 text-ink-secondary">{m.why}</p>
      <p className="text-[12px] text-ink-muted">{GOAL_LABEL[goalOf(m)]}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <span className="flex min-w-0 items-center gap-2 text-[12px] text-ink-muted">
          <Rivals rivals={m.evidence.rivals} />
          <span className="truncate">
            {t.length > 0 && `${t.length} ${t.length === 1 ? "question" : "questions"} · `}~{m.effortMin} min
          </span>
        </span>
        <Link href={`/app/moves/${m.id}`} className={`${live ? BTN_SECONDARY : BTN_PRIMARY} min-h-9 shrink-0`}>
          {live ? "Receipt" : m.status === "in_progress" ? "Continue" : "Start"}
          <ArrowRightIcon size={13} />
        </Link>
      </div>
    </li>
  );
}

/* ── Where to work: one tile per Improve page (18 Dec) ──
   Peec groups actions by goal on one long page; here each goal is its own
   page, and This week shows a tile per goal: how many moves are open and
   what is live, one click away. */
const AREAS = [
  { goal: "elsewhere", href: "/app/listed", title: "Get listed", blurb: "Pages ChatGPT reads that name rivals, not you." },
  { goal: "own", href: "/app/content", title: "Content", blurb: "Answer pages and refreshes for the questions you lose." },
  { goal: "facts", href: "/app/facts", title: "Facts", blurb: "What ChatGPT gets wrong about your price and product." },
  { goal: "reach", href: "/app/site", title: "Site check", blurb: "Let AI crawlers read every page that matters." },
] as const;

export function WorkAreas({ moves, week }: { moves: Move[]; week: string }) {
  return (
    <section aria-labelledby="areas-title" className="flex flex-col gap-3">
      <SectionHead id="areas-title" title="Where to work" sub="Every move your data supports, by what it fixes. Open one to see the evidence, the draft and Do it with AI." right={<Link href="/app/agent" className={`${BTN_SECONDARY} min-h-8 px-3`}><SparkIcon size={12} />Ask AI what to do</Link>} />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {AREAS.map((a) => {
          const list = moves.filter((m) => goalOf(m) === a.goal && m.status !== "dismissed" && m.status !== "expired");
          const open = list.filter((m) => m.status === "new" || m.status === "in_progress").length;
          const live = list.filter((m) => m.status === "measuring").length;
          const earned = list.filter((m) => m.verdict === "worked").length;
          const doing = list.filter((m) => m.status === "in_progress" || (m.status === "new" && m.pickedWeek === week)).length;
          return (
            <li key={a.goal}>
              <Link href={a.href} className={`group flex h-full flex-col gap-2 rounded-[16px] border border-white/[0.07] bg-white/[0.015] p-4 transition-colors hover:border-white/[0.16] hover:bg-white/[0.03] ${FOCUS}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-[550] text-ink">{a.title}</span>
                  <ArrowRightIcon size={13} />
                </span>
                <span className="text-[12.5px] leading-5 text-ink-secondary">{a.blurb}</span>
                <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[12px]">
                  <span className="numeric text-ink">{open} open</span>
                  {doing > 0 && <span className="numeric text-ink-muted">{doing} doing</span>}
                  {live > 0 && <span className="numeric text-ink-muted">{live} live</span>}
                  {earned > 0 && <span className="numeric text-[#4fd1a5]">{earned} earned</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── All moves, by goal (Peec's Actions; Otterly's Accept → to-do) ── */
const GOAL_ORDER = ["facts", "reach", "own", "elsewhere"] as const;

export function impactOf(m: Move, list: Move[]): "High" | "Medium" | "Low" {
  const rank = list.filter((x) => x.score > m.score).length / Math.max(1, list.length);
  return rank < 0.3 ? "High" : rank < 0.7 ? "Medium" : "Low";
}

export function GoalGroups({ moves, dismissed }: { moves: Move[]; dismissed: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function accept(id: string) {
    setBusy(id);
    setErr(null);
    const res = await fetch(`/api/moves/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "accept" }) });
    setBusy(null);
    if (!res.ok) setErr("Couldn't add it. Try again.");
    else router.refresh();
  }
  const groups = GOAL_ORDER.map((g) => ({ goal: g, list: moves.filter((m) => goalOf(m) === g) })).filter((g) => g.list.length > 0);
  return (
    <Card id="all-moves" title="All moves" hint="Every move your data supports, grouped by goal, best first. Accept one to put it on your to-do; open it to see the evidence and the draft." bodyClassName="pb-2">
      {err && <p className="px-5 pt-2 text-[13px] text-danger sm:px-6">{err}</p>}
      {groups.map(({ goal, list }) => (
        <div key={goal} className="border-t border-white/[0.06] first:border-t-0">
          <p className="px-5 pt-3 pb-1 text-[11px] font-[550] tracking-[0.08em] text-ink-muted uppercase sm:px-6">
            {GOAL_LABEL[goal]} · {list.length}
          </p>
          <ul>
            {list.map((m) => {
              const impact = impactOf(m, moves);
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5 sm:px-6">
                  <KindTag m={m} />
                  <Link href={`/app/moves/${m.id}`} className={`min-w-0 flex-1 truncate text-body-13 text-ink hover:underline ${FOCUS}`}>
                    {m.title}
                  </Link>
                  <span className={`text-[12px] ${impact === "High" ? "text-[#4fd1a5]" : "text-ink-muted"}`}>{impact} impact</span>
                  <span className="numeric text-[12px] text-ink-muted">~{m.effortMin} min{m.effortMin <= QUICK_MIN ? " · quick" : ""}</span>
                  {m.draft && <span className="hidden text-[12px] text-[#4fd1a5] sm:inline">Draft ready</span>}
                  <button type="button" onClick={() => accept(m.id)} disabled={busy !== null} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                    <CheckIcon size={12} />
                    {busy === m.id ? "Adding…" : "Accept"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {dismissed > 0 && <p className="border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">{dismissed} dismissed. They don&apos;t come back.</p>}
    </Card>
  );
}

export function QuickRow({ m, flat = false }: { m: Move; flat?: boolean }) {
  return (
    <li className={`border-t border-white/[0.06] ${flat ? "" : "first:border-t-0"}`}>
      <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 transition-colors hover:bg-white/[0.025] sm:px-6 ${FOCUS}`}>
        <KindTag m={m} />
        <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{m.title}</span>
        {m.draft && <span className="hidden text-[12px] text-[#4fd1a5] sm:inline">Draft ready</span>}
        <span className="numeric text-[12px] text-ink-muted">~{m.effortMin} min</span>
        <ArrowRightIcon size={13} />
      </Link>
    </li>
  );
}

export function ReceiptRow({ m }: { m: Move }) {
  const left = daysLeft(m);
  return (
    <li className="border-t border-white/[0.06]">
      <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:px-6 ${FOCUS}`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-13 font-[500] text-ink">{m.title}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-muted">
            {m.status === "measuring" ? <LiveBadge m={m} /> : <span>{TYPE_NAME[m.type]}</span>}
            {m.status === "measuring" && left !== null ? <span>· {left} {left === 1 ? "day" : "days"} left</span> : m.measuredAt ? <span>· {formatDate(m.measuredAt)}</span> : null}
          </span>
        </span>
        <BeforeAfter m={m} />
        <MoveStatus m={m} />
      </Link>
    </li>
  );
}

/* ── Facts check ──────────────────────────────────────── */

const TOPIC_LABEL: Record<string, string> = { pricing: "Price", plans: "Plans", free_plan: "Free plan", features: "Feature", integrations: "Integration", security: "Security", audience: "Audience", identity: "Identity", other: "Fact" };
const JOB_STALE_MS = 8 * 60_000;

export function FactsCheckCard({ domain, brand, check, job, moves }: { domain: string; brand: string; check: FactCheck | null; job: BrandFacts["checkJob"]; moves: Move[] }) {
  const router = useRouter();
  const live = job?.status === "running" && Date.now() - Date.parse(job.startedAt) < JOB_STALE_MS;
  const [busy, setBusy] = useState(live);
  const [err, setErr] = useState<string | null>(job?.status === "failed" ? job.error ?? "The last check didn't finish. Run it again." : job?.status === "running" && !live ? "The last check didn't finish. Run it again." : null);

  /* the check runs in the background: poll every 5 s until it's done */
  useEffect(() => {
    if (!busy) return;
    let stop = false;
    const started = Date.now();
    const tick = async () => {
      if (stop) return;
      const res = await fetch(`/api/moves/facts/check?domain=${encodeURIComponent(domain)}`).catch(() => null);
      const data = (res && ((await res.json().catch(() => ({}))) as { job?: { status: string; error?: string } | null })) || {};
      if (stop) return;
      if (!data.job || data.job.status !== "running") {
        setBusy(false);
        if (data.job?.status === "failed") setErr(data.job.error ?? "The check didn't finish. Try again.");
        router.refresh();
        return;
      }
      if (Date.now() - started > JOB_STALE_MS) {
        setBusy(false);
        setErr("The check is taking too long. Try again in a few minutes.");
        return;
      }
      setTimeout(tick, 5000);
    };
    const t = setTimeout(tick, 5000);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [busy, domain, router]);

  async function run() {
    setErr(null);
    try {
      const res = await fetch("/api/moves/facts/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "The check didn't start. Try again.");
      setBusy(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The check didn't start. Try again.");
    }
  }
  const moveFor = (id: string) => moves.find((m) => m.evidence.claim?.id === id || (m.evidence.kind === "wrong_fact" && m.evidence.claim?.aiSays && check?.issues.find((i) => i.id === id)?.aiSays === m.evidence.claim.aiSays));
  const issues = check?.issues ?? [];
  /* wrong facts that are another company's: one fix, the identity move */
  const identity = moves.find((m) => m.evidence.kind === "identity" && m.status !== "dismissed" && m.status !== "expired");
  const theirs = new Set((identity?.evidence.alsoWrong ?? []).map((i) => i.id));
  const tone = !check ? "idle" : check.error && !issues.length ? "error" : issues.length ? "bad" : "good";

  return (
    <section aria-labelledby="facts-check-title" className="rounded-[18px] border border-white/[0.07] bg-white/[0.015]">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="max-w-[60ch]">
          <h2 id="facts-check-title" className="text-[15px] font-[550] text-ink">
            Is ChatGPT right about {brand}?
          </h2>
          <p className="mt-0.5 text-body-13 text-ink-muted">
            Your price, plans, free plan and features, checked against your own site. A wrong price loses the deal before the buyer ever visits.
          </p>
        </div>
        <button type="button" onClick={run} disabled={busy} className={`${BTN_SECONDARY} min-h-9`}>
          <RefreshIcon size={13} />
          {busy ? "Checking… (about 2 min)" : check ? "Check again" : "Run the Facts check"}
        </button>
      </div>
      {busy && <p role="status" className="px-5 pt-2 text-[12px] text-ink-muted sm:px-6">Running in the background. You can leave this page; the result appears here when it&apos;s done.</p>}

      <div className="px-5 pt-4 pb-5 sm:px-6">
        {err && <p className="mb-3 text-[13px] text-danger">{err}</p>}
        {tone === "idle" && <p className="text-body-13 text-ink-secondary">Not checked yet. The check asks ChatGPT what {brand} costs and what it does, reads your pricing page and homepage, and lists only clear contradictions. Autopilot repeats it weekly.</p>}
        {check && (
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-muted">
            <span>
              {formatDate(check.checkedAt)} · {check.answers} {check.answers === 1 ? "answer" : "answers"} read · {check.pagesRead.length} of your pages
            </span>
            {check.pricingReadable === true && <span className="text-[#4fd1a5]">Pricing page readable by AI</span>}
            {check.pricingReadable === false && <span className="text-[#e5b567]">Prices not in your page&apos;s HTML</span>}
            {check.pricingUrl === null && !check.error && <span className="text-[#e5b567]">No pricing page found</span>}
          </div>
        )}
        {check?.error && <p className="mb-3 text-body-13 text-ink-secondary">{check.error}</p>}
        {check?.identity && (
          <p className={`mb-3 text-body-13 ${check.identity.ok ? "text-ink-secondary" : "text-ink"}`}>
            <span className={`text-[11px] tracking-[0.05em] uppercase ${check.identity.ok ? "text-[#4fd1a5]" : "text-danger"}`}>{check.identity.ok ? "Knows who you are · " : "Confuses you · "}</span>
            {check.identity.says || (check.identity.ok ? `ChatGPT describes the right ${brand}.` : `ChatGPT may mean another company called ${brand}.`)}
          </p>
        )}
        {tone === "good" && (
          <p className="flex items-center gap-2 text-body-13 text-ink">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4fd1a5]/15 text-[#4fd1a5]">
              <CheckIcon size={11} />
            </span>
            No wrong facts found. ChatGPT describes {brand} in line with your site.
          </p>
        )}
        {issues.length > 0 && (
          <ul className="flex flex-col gap-2">
            {issues.map((i) => {
              const m = theirs.has(i.id) ? identity : moveFor(i.id);
              return (
                <li key={i.id} className="grid gap-2 rounded-[12px] border border-white/[0.07] p-3 sm:grid-cols-[110px_1fr_1fr_auto] sm:items-center sm:gap-4">
                  <span className="flex items-center gap-2 text-[12px] font-[550] text-ink">
                    <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${i.severity === "high" ? "bg-danger" : "bg-[#e5b567]"}`} />
                    {TOPIC_LABEL[i.topic] ?? "Fact"}
                  </span>
                  <span className="text-body-13 text-ink-secondary">
                    <span className="text-[11px] tracking-[0.05em] text-danger uppercase">ChatGPT · </span>“{i.aiSays}”
                    {theirs.has(i.id) && <span className="block text-[12px] text-ink-muted">Likely about {identity!.evidence.page?.domain}, not you.</span>}
                  </span>
                  <span className="text-body-13 text-ink">
                    <span className="text-[11px] tracking-[0.05em] text-[#4fd1a5] uppercase">True · </span>
                    {i.truth}
                  </span>
                  {m ? (
                    <Link href={`/app/moves/${m.id}`} className={`${m.status === "measuring" || m.status === "done" ? BTN_QUIET : BTN_SECONDARY} min-h-8 px-3`}>
                      {m.status === "measuring" || m.status === "done" ? "Receipt" : "Fix it"}
                      <ArrowRightIcon size={12} />
                    </Link>
                  ) : (
                    <span />
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {check && check.right.length > 0 && (
          <p className="mt-3 text-[12px] text-ink-muted">
            Right: {check.right.join(" · ")}
          </p>
        )}
      </div>
    </section>
  );
}

/* ── Facts, library, hub ──────────────────────────────── */

function FactsNudge() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-white/[0.09] bg-white/[0.03] px-4 py-3 text-body-13 text-ink">
      <span className="font-[550]">Add your facts once.</span>
      <span className="text-ink-secondary">Every draft and the Facts check use them, so nothing gets invented.</span>
      <a href="/app/facts" className={`ml-auto inline-flex min-h-8 items-center gap-1.5 ${LINK}`}>
        Add facts
        <ArrowRightIcon size={13} />
      </a>
    </p>
  );
}

const INPUT = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

type TextKey = "what" | "who" | "price" | "proof" | "sender" | "plans" | "freePlan" | "integrations" | "security" | "pricingUrl";

export function FactsCard({ domain, initial, saved }: { domain: string; initial: BrandFacts; saved: boolean }) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(saved ? "saved" : "idle");
  const set = (k: TextKey, v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setState("idle");
  };
  const setDiff = (i: number, v: string) => {
    setF((x) => {
      const d = [...x.differentiators];
      d[i] = v;
      return { ...x, differentiators: d };
    });
    setState("idle");
  };
  async function save() {
    setState("saving");
    const { check: _check, ...facts } = f;
    void _check;
    const res = await fetch("/api/moves/facts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, facts }) });
    setState(res.ok ? "saved" : "error");
    if (res.ok) router.refresh();
  }
  const field = (k: TextKey, label: string, ph: string, max = 160) => (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-[500] text-ink-secondary">{label}</span>
      <input className={INPUT} value={f[k] ?? ""} placeholder={ph} onChange={(e) => set(k, e.target.value)} maxLength={max} />
    </label>
  );
  return (
    <Card id="facts" title="Your facts" hint="The truth Spotlit works from: every draft uses these, and the Facts check compares ChatGPT against them. Only write what's true and checkable." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="mt-3 flex flex-col gap-3">
        {field("what", "What you sell, in one sentence", "Spotlit shows who ChatGPT recommends instead of you.", 240)}
        {field("who", "Who it's for", "B2B SaaS teams without an SEO agency")}
        <div className="grid gap-3 sm:grid-cols-2">
          {field("price", "Starting price", "$49/month", 80)}
          {field("freePlan", "Free plan or trial", "14-day free trial, no card")}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-[500] text-ink-secondary">Plans (one per line)</span>
          <textarea className={`${INPUT} min-h-20 leading-6`} value={f.plans ?? ""} placeholder={"Starter: $49/mo, 1 brand\nPro: $99/mo, 3 brands"} onChange={(e) => set("plans", e.target.value)} maxLength={600} />
        </label>
        {field("pricingUrl", "Pricing page", `https://${domain || "yoursite.com"}/pricing`, 300)}
        <div className="grid gap-3 sm:grid-cols-2">
          {field("integrations", "Main integrations", "Slack, HubSpot, Zapier", 300)}
          {field("security", "Security", "SOC 2 Type II, SSO, GDPR")}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-[500] text-ink-secondary">Why people pick you (up to 3)</span>
          {[0, 1, 2].map((i) => (
            <input key={i} className={INPUT} value={f.differentiators[i] ?? ""} placeholder={i === 0 ? "Real ChatGPT answers, not API guesses" : ""} onChange={(e) => setDiff(i, e.target.value)} maxLength={120} />
          ))}
        </div>
        {field("proof", "Proof (customers, numbers, awards)", "Optional", 240)}
        {field("sender", "Name to sign emails with", "Your name", 60)}
        <div className="flex items-center gap-3">
          <button type="button" onClick={save} disabled={state === "saving"} className={`${BTN_PRIMARY} min-h-9`}>
            {state === "saving" ? "Saving…" : "Save facts"}
          </button>
          {state === "saved" && (
            <span className="flex items-center gap-1.5 text-[12px] text-ink-muted">
              <CheckIcon size={12} /> Saved
            </span>
          )}
          {state === "error" && <span className="text-[12px] text-danger">Couldn&apos;t save. Try again.</span>}
        </div>
      </div>
    </Card>
  );
}

/* ── Proof: clicks and sign-ups from AI (18 Dec, step 10) ── */
const ASK_SNIPPET = `<label for="heard-from">How did you hear about us?</label>
<select id="heard-from" name="heard_from">
  <option value="">Choose one</option>
  <option>ChatGPT</option>
  <option>Perplexity</option>
  <option>Claude</option>
  <option>Gemini or Google AI</option>
  <option>Google search</option>
  <option>A friend or colleague</option>
  <option>Other</option>
</select>`;

export function ProofCard({ gsc, gscOn = true }: { gsc: boolean; gscOn?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <Card id="proof" title="Proof: clicks and sign-ups" hint="Visibility is the start. These two show if it turns into visits and customers." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="mt-3 flex flex-col gap-4 text-body-13">
        {(gsc || gscOn) && <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-ink-secondary">
            <span className="text-ink">Google clicks per page.</span> {gsc ? "Connected: each live move's receipt shows clicks before and after." : "Connect Search Console to see clicks before and after each move."}
          </span>
          {!gsc && (
            <Link href="/app/settings/connections#gsc" className={`${BTN_SECONDARY} min-h-8 px-3`}>
              Connect
            </Link>
          )}
        </div>}
        <div className="flex flex-col gap-2">
          <span className="text-ink-secondary">
            <span className="text-ink">Ask new sign-ups which AI sent them.</span> Visits from ChatGPT often show as &ldquo;direct&rdquo; in analytics. One question on your sign-up form counts them for real.
          </span>
          <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2 font-mono text-[12px] leading-5 text-ink-secondary">{ASK_SNIPPET}</pre>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`Add this optional question to my sign-up form, save the answer with the new account, and show me the diff:\n\n${ASK_SNIPPET}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              } catch {
                setCopied(false);
              }
            }}
            className={`${BTN_SECONDARY} min-h-8 self-start px-3`}
          >
            {copied ? <CheckIcon size={12} /> : null}
            {copied ? "Copied" : "Copy fix for Cursor / Claude Code"}
          </button>
        </div>
      </div>
    </Card>
  );
}

export function LibraryCard({ rows, min }: { rows: LibraryRow[]; min: number }) {
  const shown = rows.filter((r) => r.measured > 0);
  return (
    <Card id="library" title="What earned across Spotlit" hint="The Fix Library: every move's verdict, across all brands, anonymous. It re-ranks future moves as verdicts come in." bodyClassName="px-5 pb-5 sm:px-6">
      {shown.length === 0 ? (
        <p className="mt-2 text-body-13 text-ink-secondary">No verdicts yet. The first receipts land a few weeks after the first moves go live; this card then shows which kinds of moves actually got brands named.</p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {rows.map((r) => (
            <li key={r.type} className="flex items-center justify-between gap-3 border-t border-white/[0.06] py-2.5 text-body-13 first:border-t-0">
              <span className="text-ink">{TYPE_NAME[r.type]}</span>
              <span className="numeric text-ink-secondary">
                {r.measured < min ? (
                  <span className="text-ink-muted">{r.measured ? `${r.measured} measured, too few to say` : "not measured yet"}</span>
                ) : (
                  <>
                    {r.worked} of {r.measured} earned{r.medianDays !== null ? ` · ~${r.medianDays} days` : ""}
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function HubCard({ domain, logs }: { domain: string; logs: HubLog[] }) {
  const router = useRouter();
  const [mentions, setMentions] = useState("");
  const [clicks, setClicks] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function save() {
    const m = Number(mentions);
    const c = Number(clicks);
    if (!/^\d+$/.test(mentions) || !/^\d+$/.test(clicks)) {
      setErr("Enter whole numbers for both.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/moves/facts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, mentions: m, clicks: c }) });
    setBusy(false);
    if (!res.ok) {
      setErr("Couldn't save. Try again.");
      return;
    }
    setMentions("");
    setClicks("");
    router.refresh();
  }
  return (
    <Card id="hub" title="ChatGPT Business Hub log" hint="OpenAI's Business Hub shows mentions and clicks for the last 28 days only, with no history. Copy the two numbers here each week to keep a trend." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="flex w-28 flex-col gap-1.5">
          <span className="text-[12px] text-ink-secondary">Mentions</span>
          <input inputMode="numeric" className={INPUT} value={mentions} onChange={(e) => { setMentions(e.target.value); setErr(null); }} />
        </label>
        <label className="flex w-28 flex-col gap-1.5">
          <span className="text-[12px] text-ink-secondary">Clicks</span>
          <input inputMode="numeric" className={INPUT} value={clicks} onChange={(e) => { setClicks(e.target.value); setErr(null); }} />
        </label>
        <button type="button" onClick={save} disabled={busy} className={`${BTN_SECONDARY} min-h-9`}>
          {busy ? "Saving…" : "Log this week"}
        </button>
      </div>
      {err && <p className="mt-2 text-[13px] text-danger">{err}</p>}
      {logs.length > 0 ? (
        <ul className="mt-3 flex flex-col">
          {logs.slice(0, 6).map((l) => (
            <li key={l.loggedOn} className="numeric flex justify-between border-t border-white/[0.06] py-2 text-body-13 text-ink-secondary">
              <span>{formatDate(l.loggedOn)}</span>
              <span>
                {l.mentions} mentions · {l.clicks} clicks
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[12px] text-ink-muted">Nothing logged yet. The 28-day numbers, typed in weekly, become a real trend.</p>
      )}
    </Card>
  );
}

export function HowPicked() {
  return (
    <details className="rounded-[14px] border border-white/[0.07] px-5 py-4 text-body-13 text-ink-secondary sm:px-6">
      <summary className={`cursor-pointer font-[500] text-ink ${FOCUS}`}>How moves are picked and measured</summary>
      <div className="mt-3 flex max-w-[72ch] flex-col gap-2">
        <p>
          <span className="text-ink">Score = questions at stake × can it move soon × lever × reach × effort.</span> Questions at stake: the questions you lose that the move is for. Can it move soon: full weight when ChatGPT searched the web for those answers, 0.3 when it answered from memory. Lever: how strong the evidence is for that kind of move, later replaced by the real earned rate from the Fix Library. Wrong facts about your price or plans rank high: they lose deals.
        </p>
        <p>Three big moves are picked every Monday (one on Free), at most two of one kind. Every other move waits in All moves: Accept one to add it to your to-do. A move retires itself when its reason is gone, and a dismissed move never comes back.</p>
        <p>
          <span className="text-ink">Measuring.</span> When you mark a move live, we check it&apos;s really live (verified, live but unreadable, or not live yet) and freeze the bet: its questions, the named rate before, and a window (14 days for robots.txt and fact fixes, 28 for your own pages, 42 for other sites and reviews; a pitch's clock starts when their page lists you). &ldquo;Earned&rdquo; needs the named rate up at least 25% and 15 points, with ChatGPT naming you in 2 different scans; one lucky answer never counts, and a company with a similar name is never counted as you. A wrong fact is earned when ChatGPT gets it right. Each question also shows its stage: Missing → Named → Top 3 → Cited.
        </p>
        <p>
          What we never do: send, publish or post for you, post on Reddit, swap or buy links, write fake reviews, or sell llms.txt and schema as fixes (no evidence they help). Details in the <Link href="/docs" className={LINK}>docs</Link>.
        </p>
      </div>
    </details>
  );
}
