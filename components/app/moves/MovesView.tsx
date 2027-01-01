"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRightIcon, CheckIcon, RefreshIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, EmptyState, FOCUS, LINK, formatDate } from "@/components/app/features/ui";
import { goalOf, type BrandFacts, type FactCheck, type Move } from "@/lib/moves/types";
import type { TrackingState } from "@/lib/tracking";
import TabPanels from "@/components/app/report/TabPanels";
import GoalMoves, { type StartedPages } from "./GoalMoves";
import TalkPanel from "./TalkPanel";
import TrackingNote from "./TrackingNote";
import WaitingForYou from "./WaitingForYou";
import type { WaitingItem } from "@/lib/moves/waiting";

/* Improve · Recommendations: four tabs, one ranked list each (23 Dec, the
   founder: the "three big moves" hero and this week's picks went; one list
   is easier to use). Each row opens one task with a finished draft.
   What you shipped and what it did is on Results.
   On top, what AI finished and waits for a yes (31 Dec). Nothing is sent,
   published or posted without one. */

export interface MovesViewProps {
  brand: string;
  domain: string;
  moves: Move[];
  facts: BrandFacts;
  factsSaved: boolean;
  hasScan: boolean;
  /** Weekly checks: the note shows when they're off. */
  tracking?: TrackingState | null;
  /** Open this thread in Join conversations. */
  thread?: string | null;
  /** Finished work that needs the founder's yes. */
  waiting?: WaitingItem[];
  /** Pages already started, by move. */
  started?: StartedPages;
  /** New pages left this month (null = no limit). */
  pagesLeft?: number | null;
}

export default function MovesView(p: MovesViewProps) {
  if (!p.hasScan) {
    return (
      <EmptyState title="Run your first scan" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
        Recommendations come from real AI answers about your market. Scan your site first.
      </EmptyState>
    );
  }
  const measuring = p.moves.filter((m) => m.status === "measuring").length;
  const done = p.moves.filter((m) => m.status === "done");
  const earned = done.filter((m) => m.verdict === "worked").length;
  return (
    <div className="flex flex-col gap-6">
      <TrackingNote t={p.tracking ?? null} live={false} />
      {!p.factsSaved && <FactsNudge />}
      <WaitingForYou items={p.waiting ?? []} />
      <Everything p={p} />
      {measuring + done.length > 0 && (
        <Link href="/app/record" className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-white/[0.07] px-5 py-3.5 text-body-13 text-ink-secondary transition-colors hover:border-white/[0.14] hover:text-ink ${FOCUS}`}>
          <span className="min-w-0 flex-1">
            {measuring > 0 && `${measuring} done and being checked`}
            {measuring > 0 && done.length > 0 && " · "}
            {done.length > 0 && `${earned} of ${done.length} worked`}
          </span>
          See results
          <ArrowRightIcon size={13} />
        </Link>
      )}
      <HowPicked />
    </div>
  );
}

/* ── Every recommendation, in four tabs (23 Dec) ──
   Get listed and Facts were pages of their own until then. */
function Everything({ p }: { p: MovesViewProps }) {
  const { moves, brand, domain } = p;
  const goal = (g: ReturnType<typeof goalOf>) => moves.filter((m) => goalOf(m) === g && m.status !== "dismissed" && m.status !== "expired");
  const own = goal("own");
  const listed = goal("elsewhere");
  const talk = goal("talk");
  const facts = goal("facts");
  const isOpen = (m: Move) => m.status === "new" || m.status === "in_progress";
  const site = goal("reach").filter(isOpen).length;
  const open = (list: Move[]) => list.filter(isOpen).length;
  /* a fix the Facts check already lists isn't listed twice */
  const issues = p.facts.check?.issues ?? [];
  const inCheck = (m: Move) => {
    const c = m.evidence.claim;
    if (m.evidence.kind === "wrong_fact") return issues.some((i) => i.id === c?.id || i.aiSays === c?.aiSays);
    if (m.evidence.kind === "identity") return issues.some((i) => (m.evidence.alsoWrong ?? []).some((a) => a.id === i.id));
    return false;
  };
  const otherFacts = facts.filter((m) => !inCheck(m));
  return (
    <section aria-label="Recommendations" className="flex flex-col gap-4">
      <TabPanels
        label="Recommendations"
        tabs={[
          { id: "content", label: "Write content", count: open(own) },
          { id: "listed", label: "Get listed", count: open(listed) },
          { id: "talk", label: "Join conversations", count: open(talk) },
          { id: "facts", label: "Fix AI's mistakes", count: open(facts) },
        ]}
        panels={{
          content: (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-body-13 text-ink-secondary">Pages to write or improve, so AI names {brand}. Best first.
                  {typeof p.pagesLeft === "number" && <span className="text-ink-muted"> {p.pagesLeft} new {p.pagesLeft === 1 ? "page" : "pages"} left this month.</span>}
                </p>
                <Link href="/app/content/new" className={`text-body-13 ${LINK}`}>Write something else</Link>
              </div>
              <GoalMoves moves={own} started={p.started} empty="No page to write right now. The next scan looks again." />
            </div>
          ),
          listed: (
            <div className="flex flex-col gap-4">
              <p className="text-body-13 text-ink-secondary">Pages AI reads that name others, not {brand}. AI writes what to send.</p>
              <GoalMoves moves={listed} empty={`No list to get on right now. The pages AI reads either name ${brand} already or belong to rivals.`} />
            </div>
          ),
          talk: <TalkPanel moves={talk} brand={brand} focusId={p.thread} />,
          facts: (
            <div className="flex flex-col gap-5">
              <FactsCheckCard domain={domain} brand={brand} check={p.facts.check ?? null} job={p.facts.checkJob ?? null} moves={moves} />
              {otherFacts.length > 0 && <GoalMoves moves={otherFacts} started={p.started} empty="" />}
              <FactsCard domain={domain} initial={p.facts} saved={p.factsSaved} />
            </div>
          ),
        }}
      />
      {site > 0 && (
        <Link href="/app/site" className={`self-start text-body-13 ${LINK}`}>
          {site} more {site === 1 ? "fix" : "fixes"} for your website in Site check
        </Link>
      )}
    </section>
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
  /* shown as one row: fixing them one by one would do nothing */
  const mixed = issues.filter((i) => theirs.has(i.id));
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
        {check?.oldPrices && check.oldPrices.length > 0 && (
          <p role="note" className="mb-3 rounded-[12px] border border-[#e5b567]/30 bg-[#e5b567]/[0.06] px-4 py-3 text-body-13 text-ink">
            Your saved facts say {check.oldPrices.join(", ")}, but your pricing page doesn&apos;t. Drafts leave it out until you update <a href="#facts" className={LINK}>your facts</a>.
          </p>
        )}
        {check?.error && issues.length === 0 && <p className="mb-3 text-body-13 text-ink-secondary">{check.error}</p>}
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
            {mixed.length > 0 && identity && (
              <li className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-white/[0.07] p-3">
                <span className="min-w-0 flex-1 text-body-13 text-ink">
                  {mixed.length} wrong {mixed.length === 1 ? "fact" : "facts"} ({[...new Set(mixed.map((i) => (TOPIC_LABEL[i.topic] ?? "Fact").toLowerCase()))].join(", ")}) {mixed.length === 1 ? "is" : "are"} about {identity.evidence.page?.domain ?? "another company"}, not you.
                  <span className="block text-[12px] text-ink-muted">One fix covers them all: make clear which {brand} you are.</span>
                </span>
                <Link href={`/app/moves/${identity.id}`} className={`${BTN_SECONDARY} min-h-8 px-3`}>
                  {identity.status === "measuring" || identity.status === "done" ? "Receipt" : "Fix it"}
                  <ArrowRightIcon size={12} />
                </Link>
              </li>
            )}
            {issues.filter((i) => !theirs.has(i.id)).map((i) => {
              const m = moveFor(i.id);
              return (
                <li key={i.id} className="grid gap-2 rounded-[12px] border border-white/[0.07] p-3 sm:grid-cols-[110px_1fr_1fr_auto] sm:items-center sm:gap-4">
                  <span className="flex items-center gap-2 text-[12px] font-[550] text-ink">
                    <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${i.severity === "high" ? "bg-danger" : "bg-[#e5b567]"}`} />
                    {TOPIC_LABEL[i.topic] ?? "Fact"}
                  </span>
                  <span className="text-body-13 text-ink-secondary">
                    <span className="text-[11px] tracking-[0.05em] text-danger uppercase">ChatGPT · </span>“{i.aiSays}”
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

/* ── Facts ────────────────────────────────────────────── */

function FactsNudge() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-white/[0.09] bg-white/[0.03] px-4 py-3 text-body-13 text-ink">
      <span className="font-[550]">Add your facts once.</span>
      <span className="text-ink-secondary">Every draft and the Facts check use them, so nothing gets invented.</span>
      <Link href="/app/moves?tab=facts#facts" className={`ml-auto inline-flex min-h-8 items-center gap-1.5 ${LINK}`}>
        Add facts
        <ArrowRightIcon size={13} />
      </Link>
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
    <details id="facts" open={!saved} className="group scroll-mt-24 rounded-[18px] border border-white/[0.07] bg-white/[0.015]">
      <summary className={`flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-[18px] px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden ${FOCUS}`}>
        <span>
          <span className="block text-[15px] font-[550] text-ink">Your facts</span>
          <span className="mt-0.5 block text-body-13 text-ink-muted">Price, plans and what makes you different. Every draft uses these.</span>
        </span>
        <span className="text-body-13 text-ink-secondary group-open:hidden">Edit</span>
      </summary>
      <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">
        {field("what", "What you sell, in one sentence", "Prominelle shows who ChatGPT recommends instead of you.", 240)}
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
    </details>
  );
}

export function HowPicked() {
  return (
    <details className="rounded-[14px] border border-white/[0.07] px-5 py-4 text-body-13 text-ink-secondary sm:px-6">
      <summary className={`cursor-pointer font-[500] text-ink ${FOCUS}`}>How we choose and measure these</summary>
      <div className="mt-3 flex max-w-[72ch] flex-col gap-2">
        <p>
          <span className="text-ink">Score = questions at stake × can it move soon × lever × reach × effort.</span> Questions at stake: the questions you lose that it helps with. Can it move soon: full weight when ChatGPT searched the web for those answers, 0.3 when it answered from memory. Lever: how strong the evidence is for that kind of task, later replaced by the real earned rate from the Fix Library. Wrong facts about your price or plans rank high: they lose deals.
        </p>
        <p>Each tab lists them by score, best first. A recommendation goes away by itself when its reason is gone, and one you mark “Not for us” never comes back.</p>
        <p>
          <span className="text-ink">Measuring.</span> When you mark one done, we check it&apos;s really live (verified, live but unreadable, or not live yet) and freeze the bet: its questions, the named rate before, and a window (14 days for robots.txt and fact fixes, 28 for your own pages, 42 for other sites and reviews; a pitch's clock starts when their page lists you). &ldquo;Earned&rdquo; needs the named rate up at least 25% and 15 points, with ChatGPT naming you in 2 different scans; one lucky answer never counts, and a company with a similar name is never counted as you. A wrong fact is earned when ChatGPT gets it right. Each question also shows its stage: Missing → Named → Top 3 → Cited.
        </p>
        <p>
          What we never do: send, publish or post anything without your click, reply on Reddit or LinkedIn in your name, swap or buy links, write fake reviews, or sell llms.txt and schema as fixes (no evidence they help). Details in the <Link href="/docs" className={LINK}>docs</Link>.
        </p>
      </div>
    </details>
  );
}
