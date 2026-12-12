"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@/components/app/report/Card";
import Verdict from "@/components/app/report/Verdict";
import { ArrowRightIcon, CheckIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, EmptyState, FOCUS, LINK, formatDate } from "@/components/app/features/ui";
import type { LibraryRow } from "@/lib/moves/library";
import type { HubLog } from "@/lib/moves/store";
import { TYPE_NAME, type BrandFacts, type Move } from "@/lib/moves/types";
import { BeforeAfter, MoveStatus, Rivals, TypeTag, daysLeft } from "./parts";

/* Improve · This week: three moves, a receipt for each.
   One verdict line, the week's moves as cards (each opens its own screen
   with the ready draft), then what's being measured and what worked.
   Brand facts, the Fix Library, the Business Hub log and the open score
   sit below, folded into quiet cards. */

export interface MovesViewProps {
  brand: string;
  domain: string;
  week: string;
  moves: Move[];
  facts: BrandFacts;
  factsSaved: boolean;
  library: LibraryRow[];
  libraryMin: number;
  hubLogs: HubLog[];
  picks: number;
  free: boolean;
  lost: number;
  hasScan: boolean;
}

export default function MovesView(p: MovesViewProps) {
  const { moves, week } = p;
  const thisWeek = moves.filter((m) => m.pickedWeek === week && m.status !== "expired" && m.status !== "dismissed");
  const measuring = moves.filter((m) => m.status === "measuring").sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""));
  const done = moves.filter((m) => m.status === "done").sort((a, b) => (b.measuredAt ?? "").localeCompare(a.measuredAt ?? ""));
  const more = moves.filter((m) => (m.status === "new" || m.status === "in_progress") && m.pickedWeek !== week).slice(0, 10);
  const dismissed = moves.filter((m) => m.status === "dismissed");
  const worked = done.filter((m) => m.verdict === "worked").length;
  const targeted = new Set(thisWeek.flatMap((m) => m.evidence.targets.map((t) => t.key))).size;

  if (!p.hasScan) {
    return (
      <EmptyState title="Run your first scan" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
        Moves come from your real ChatGPT answers. Scan your site first, and your first three moves appear here.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Verdict
        tone={worked > 0 ? "good" : thisWeek.length ? "mid" : "good"}
        badge={thisWeek.length}
        badgeSub={thisWeek.length === 1 ? "move" : "moves"}
        headline={
          thisWeek.length === 0 ? (
            <>No moves this week. ChatGPT names {p.brand} where you track it.</>
          ) : (
            <>
              You lose {p.lost} {p.lost === 1 ? "question" : "questions"}. {thisWeek.length === 1 ? "This move targets" : `These ${thisWeek.length} moves target`} {targeted} of them.
            </>
          )
        }
        sub={<>Each move comes with a ready draft. You send or publish it; the weekly scans show whether ChatGPT starts naming you.</>}
      />

      {!p.factsSaved && <FactsNudge />}

      {thisWeek.length > 0 && (
        <section aria-labelledby="week-title" className="flex flex-col gap-3">
          <h2 id="week-title" className="text-[14px] font-[550] text-ink">This week</h2>
          <ul className="rr-stagger grid grid-cols-1 gap-4 lg:grid-cols-3">
            {thisWeek.map((m) => (
              <MoveCard key={m.id} m={m} />
            ))}
          </ul>
          {p.free && (
            <p className="text-body-13 text-ink-muted">
              Free shows your top move each week. <Link href="/app/settings/plan" className={LINK}>Pro</Link> picks three, with a receipt for each.
            </p>
          )}
        </section>
      )}

      {measuring.length > 0 && (
        <Card id="measuring" title="Measuring" hint="Moves you did. Each weekly scan asks their questions again; the verdict comes at the end of the window (from day 14 if it already worked)." bodyClassName="pb-2">
          <ul>
            {measuring.map((m) => (
              <ReceiptRow key={m.id} m={m} />
            ))}
          </ul>
        </Card>
      )}

      {done.length > 0 && (
        <Card id="receipts" title="Receipts" description={`${worked} of ${done.length} worked. "Worked" = ChatGPT named you more often for that move's questions. We record what changed; we don't claim the move caused it.`} bodyClassName="pb-2">
          <ul>
            {done.slice(0, 12).map((m) => (
              <ReceiptRow key={m.id} m={m} />
            ))}
          </ul>
        </Card>
      )}

      {more.length > 0 && (
        <Card id="more" title="More moves" hint="Waiting for a later week, best first. Open one any time." bodyClassName="pb-2">
          <ul>
            {more.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 border-t border-white/[0.06] px-5 py-3 sm:px-6">
                <TypeTag type={m.type} />
                <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{m.title}</span>
                <span className="text-[12px] text-ink-muted">~{m.effortMin} min</span>
                <Link href={`/app/moves/${m.id}`} className={`${BTN_QUIET} min-h-9`}>
                  Open
                </Link>
              </li>
            ))}
          </ul>
          {dismissed.length > 0 && <p className="border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">{dismissed.length} dismissed. They don&apos;t come back.</p>}
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <FactsCard domain={p.domain} initial={p.facts} saved={p.factsSaved} />
        <div className="flex flex-col gap-4">
          <LibraryCard rows={p.library} min={p.libraryMin} />
          <HubCard domain={p.domain} logs={p.hubLogs} />
        </div>
      </div>

      <HowPicked />
    </div>
  );
}

function MoveCard({ m }: { m: Move }) {
  const t = m.evidence.targets;
  return (
    <li className="rr-card-in flex min-w-0 flex-col gap-3 rounded-[18px] border border-white/[0.07] bg-[linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.012))] p-5 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)] transition-colors duration-200 hover:border-white/[0.13]">
      <div className="flex items-center justify-between gap-2">
        <TypeTag type={m.type} />
        <MoveStatus m={m} />
      </div>
      <h3 className="text-body-15 leading-6 font-[550] text-ink">{m.title}</h3>
      <p className="line-clamp-3 text-body-13 text-ink-secondary">{m.why}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <span className="flex items-center gap-2 text-[12px] text-ink-muted">
          <Rivals rivals={m.evidence.rivals} />
          {t.length > 0 && `${t.length} ${t.length === 1 ? "question" : "questions"}`} · ~{m.effortMin} min
        </span>
        <Link href={`/app/moves/${m.id}`} className={`${m.status === "measuring" || m.status === "done" ? BTN_SECONDARY : BTN_PRIMARY} min-h-9`}>
          {m.status === "measuring" || m.status === "done" ? "Receipt" : m.status === "in_progress" ? "Continue" : "Start"}
          <ArrowRightIcon size={13} />
        </Link>
      </div>
    </li>
  );
}

function ReceiptRow({ m }: { m: Move }) {
  const left = daysLeft(m);
  return (
    <li className="border-t border-white/[0.06]">
      <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:px-6 ${FOCUS}`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-13 font-[500] text-ink">{m.title}</span>
          <span className="block truncate text-[12px] text-ink-muted">
            {m.check ? (m.check.ok ? "✓ " : "· ") + m.check.label : TYPE_NAME[m.type]}
            {m.status === "measuring" && left !== null ? ` · ${left} ${left === 1 ? "day" : "days"} left` : m.measuredAt ? ` · ${formatDate(m.measuredAt)}` : ""}
          </span>
        </span>
        <BeforeAfter m={m} />
        <MoveStatus m={m} />
      </Link>
    </li>
  );
}

function FactsNudge() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-white/[0.09] bg-white/[0.03] px-4 py-3 text-body-13 text-ink">
      <span className="font-[550]">Check your brand facts once.</span>
      <span className="text-ink-secondary">Every email and page the agent writes uses them.</span>
      <a href="#facts" className={`ml-auto inline-flex min-h-8 items-center gap-1.5 ${LINK}`}>
        Check facts
        <ArrowRightIcon size={13} />
      </a>
    </p>
  );
}

const INPUT = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

function FactsCard({ domain, initial, saved }: { domain: string; initial: BrandFacts; saved: boolean }) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(saved ? "saved" : "idle");
  const set = (k: keyof BrandFacts, v: string) => {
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
    const res = await fetch("/api/moves/facts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain, facts: f }) });
    setState(res.ok ? "saved" : "error");
    if (res.ok) router.refresh();
  }
  const field = (k: "what" | "who" | "price" | "proof" | "sender", label: string, ph: string) => (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-[500] text-ink-secondary">{label}</span>
      <input className={INPUT} value={f[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} maxLength={k === "what" || k === "proof" ? 240 : 160} />
    </label>
  );
  return (
    <Card id="facts" title="Brand facts" hint="Every draft uses these, so the agent never invents facts about you. Only write what's true and checkable." bodyClassName="px-5 pb-5 sm:px-6">
      <div className="mt-3 flex flex-col gap-3">
        {field("what", "What you sell, in one sentence", "Spotlit shows who ChatGPT recommends instead of you.")}
        {field("who", "Who it's for", "Small companies without an SEO team")}
        {field("price", "Price", "$19/month")}
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-[500] text-ink-secondary">Why people pick you (up to 3)</span>
          {[0, 1, 2].map((i) => (
            <input key={i} className={INPUT} value={f.differentiators[i] ?? ""} placeholder={i === 0 ? "Real ChatGPT answers, not API guesses" : ""} onChange={(e) => setDiff(i, e.target.value)} maxLength={120} />
          ))}
        </div>
        {field("proof", "Proof (customers, numbers, awards)", "Optional")}
        {field("sender", "Name to sign emails with", "Your name")}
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

function LibraryCard({ rows, min }: { rows: LibraryRow[]; min: number }) {
  const shown = rows.filter((r) => r.measured > 0);
  return (
    <Card id="library" title="What worked across Spotlit" hint="The Fix Library: every move's verdict, across all brands, anonymous. It re-ranks future moves as verdicts come in." bodyClassName="px-5 pb-5 sm:px-6">
      {shown.length === 0 ? (
        <p className="mt-2 text-body-13 text-ink-secondary">No verdicts yet. The first receipts land a few weeks after the first moves start; this card then shows which kinds of moves actually got brands named.</p>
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
                    {r.worked} of {r.measured} worked{r.medianDays !== null ? ` · ~${r.medianDays} days` : ""}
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

function HubCard({ domain, logs }: { domain: string; logs: HubLog[] }) {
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

function HowPicked() {
  return (
    <details className="rounded-[14px] border border-white/[0.07] px-5 py-4 text-body-13 text-ink-secondary sm:px-6">
      <summary className={`cursor-pointer font-[500] text-ink ${FOCUS}`}>How moves are picked (open scoring)</summary>
      <div className="mt-3 flex max-w-[72ch] flex-col gap-2">
        <p>
          <span className="text-ink">Score = questions at stake × can it move soon × lever × reach × effort.</span> Questions at stake: the questions you lose that the move is for. Can it move soon: full weight when ChatGPT searched the web for those answers, 0.3 when it answered from memory (memory only changes with a new model). Lever: how strong the evidence is for that kind of move, later replaced by the real earned rate from the Fix Library. Reach: how often ChatGPT read that page. Effort: shorter moves first.
        </p>
        <p>Three moves are picked every Monday (one on Free), at most two of one kind. A move retires itself when its reason is gone, and a dismissed move never comes back.</p>
        <p>
          What we never do: publish or send for you, post on Reddit, swap links, write fake reviews, or sell llms.txt and schema as fixes (no evidence they help). Details in the <Link href="/docs" className={LINK}>docs</Link>.
        </p>
      </div>
    </details>
  );
}
