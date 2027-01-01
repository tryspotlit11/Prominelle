"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import BrandLogo from "@/components/app/report/BrandLogo";
import { ArrowRightIcon, CheckIcon, CopyIcon, ExternalIcon, RefreshIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, LINK, PANEL, formatDate } from "@/components/app/features/ui";
import type { PageClicks } from "@/lib/gsc";
import type { LadderRow } from "@/lib/moves/ladder";
import { contentHref, isPageEdit, missedAnswers } from "@/lib/moves/links";
import WriteButton from "@/components/app/content/WriteButton";
import { aiNames, DISMISS_REASONS, WINDOW_DAYS, GOAL_LABEL, KIND_NAME, TYPE_NAME, awaitingListing, draftStale, goalOf, howMeasured, needsContactLookup, pitchedAt, type Move } from "@/lib/moves/types";
import { BeforeAfter, KindTag, LiveBadge, MoveStatus, StageTrack, daysLeft, verdictLabel } from "./parts";
import TrackingNote from "./TrackingNote";
import type { TrackingState } from "@/lib/tracking";

/* One recommendation (23 Dec order, after Peec, Visby and AIclicks): what to
   do first, then one button to say it's done, then the result. The
   evidence (questions, page, rivals) folds under "Why we suggest this".
   Do it is the finished draft: an email, a fix prompt for Cursor / Claude
   Code / Lovable, or a Content page, plus a "Check before shipping" list
   when it states prices or facts. Marking it done freezes the bet; after
   that the screen opens on the result. */

const NEEDS_URL = (m: Move) => (m.type === "answer_page" && m.evidence.kind !== "facts_page" && m.evidence.kind !== "cited_not_named" && m.evidence.kind !== "improve_page") || m.type === "reviews";
const TAKES_URL = (m: Move) => m.type === "answer_page" || m.type === "reviews" || m.type === "fix_fact";

/** The done button says what was done. */
function doneLabel(m: Move): string {
  if (m.type === "fix_fact") return "I fixed it";
  if (m.type === "answer_page") return "It's live";
  if (m.type === "unblock") return "I changed robots.txt";
  if (m.type === "reviews") return "My profile is live";
  if (m.type === "hub") return "I claimed it";
  if (m.draft?.email) return "I sent the email";
  return "I did it";
}

function urlLabel(m: Move): string {
  if (m.type === "reviews") return "Your profile link";
  if (m.type === "fix_fact") return "The page you corrected (optional, so we can check it)";
  if (m.evidence.kind === "facts_page") return "Your pricing page (optional)";
  if (m.evidence.kind === "cited_not_named" || m.evidence.kind === "improve_page") return "The page you edited (optional)";
  if (m.evidence.kind === "identity") return "Your homepage (optional)";
  return "The live page link";
}

export interface PageTracker {
  url: string;
  /** answers that cited the page since the move went live */
  cited: number;
  questions: { key: string; question: string }[];
  lastSeen: string | null;
}

export default function MoveFocus({ initial, brand, ladder = [], contentId, external = false, sender = null, tracker = null, clicks = null, tracking = null, gscOn = false, next = null, goal = null }: {
  initial: Move; brand: string; ladder?: LadderRow[]; contentId?: string; external?: boolean; sender?: string | null; tracker?: PageTracker | null; clicks?: PageClicks | null; tracking?: TrackingState | null; gscOn?: boolean; /** what counts as a win, before it starts */ goal?: string | null; /** the best open one after this */ next?: { id: string; title: string } | null;
}) {
  const router = useRouter();
  const [m, setM] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [liveUrl, setLiveUrl] = useState(initial.liveUrl ?? "");
  const [ticks, setTicks] = useState<boolean[]>([]);
  const opened = useRef(false);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(action);
    setError(null);
    try {
      const res = await fetch(`/api/moves/${m.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
      const data = (await res.json().catch(() => ({}))) as { move?: Move; error?: string };
      if (!res.ok || !data.move) throw new Error(data.error || "That didn't work. Try again.");
      setM(data.move);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't work. Try again.");
    } finally {
      setBusy(null);
    }
  }

  /* "Ask now" runs in the background: check it quietly every 6 s */
  const sampling = Boolean(m.check?.sampleJob);
  useEffect(() => {
    if (!sampling) return;
    let stop = false;
    const tick = async () => {
      if (stop) return;
      const res = await fetch(`/api/moves/${m.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ask_now_poll" }) }).catch(() => null);
      const data = res?.ok ? ((await res.json().catch(() => ({}))) as { move?: Move }) : {};
      if (stop) return;
      if (data.move) setM(data.move);
      if (!data.move || data.move.check?.sampleJob) timer = setTimeout(tick, 6000);
    };
    let timer = setTimeout(tick, 4000);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [sampling, m.id]);

  /* The draft is written the first time the move is opened (autopilot
     usually wrote it already). */
  useEffect(() => {
    if (opened.current || m.outreach || !["new", "in_progress"].includes(m.status)) return;
    if (m.draft && !draftStale(m) && (!external || !m.draft.email || !needsContactLookup(m.draft.email))) return;
    opened.current = true;
    void act("open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const started = m.status === "measuring" || m.status === "done";
  const checks = m.draft?.checks ?? [];
  const allTicked = checks.every((_, i) => ticks[i]);
  const active = m.status === "new" || m.status === "in_progress";
  /* an old draft is written again before anyone copies it */
  const refreshing = draftStale(m) && !error;

  /* the evidence, folded: the reason is already in the line under the title */
  const why = (
    <details className={`group ${PANEL} px-5 py-4 sm:px-6`}>
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-[550] text-ink [&::-webkit-details-marker]:hidden ${FOCUS}`}>
        Why we suggest this
        <span className="flex items-center gap-3 text-[12px] font-[400] text-ink-muted">
          {m.evidence.targets.length > 0 && `${m.evidence.targets.length} ${m.evidence.targets.length === 1 ? "question" : "questions"}`}
          <span className="text-ink-secondary group-open:hidden">Show</span>
          <span className="hidden text-ink-secondary group-open:inline">Hide</span>
        </span>
      </summary>
      <div className="mt-4">
        <ul className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
          {m.evidence.facts.filter((f) => !m.evidence.claim || !/^(ChatGPT:|True \()/.test(f)).map((f) => (
            <li key={f} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/40" />
              {f}
            </li>
          ))}
        </ul>
        {m.evidence.page && (
          <a href={m.evidence.page.url} target="_blank" rel="noopener noreferrer" className={`mt-3 flex items-center gap-3 rounded-[12px] border border-white/[0.07] px-3 py-2.5 hover:border-white/[0.14] ${FOCUS}`}>
            <BrandLogo name={m.evidence.page.domain} domain={m.evidence.page.domain} size={20} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-13 text-ink">{m.evidence.page.title}</span>
              <span className="block truncate text-[12px] text-ink-muted">{m.evidence.page.domain} · cited {m.evidence.page.cited}×</span>
            </span>
            <ExternalIcon size={13} />
          </a>
        )}
        {m.evidence.targets.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 flex items-center justify-between text-[12px] font-[500] text-ink-muted">
              <span>Questions this move is for</span>
              <span className="hidden sm:inline">In ChatGPT · Missing → Named → Top 3 → Cited</span>
            </p>
            <ul className="flex flex-col">
              {m.evidence.targets.map((t) => {
                const row = ladder.find((l) => l.key === t.key);
                return (
                  <li key={t.key} className="flex flex-col gap-1.5 border-t border-white/[0.06] py-2.5 text-body-13 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="min-w-0 sm:flex-1">
                      <Link href={`/app/prompts/${encodeURIComponent(t.key)}`} className={`block text-ink hover:underline sm:truncate ${FOCUS}`}>
                        “{t.question}”
                      </Link>
                      <span className="text-[12px] text-ink-muted">
                        {t.runs > 0 ? `named ${t.named} of ${t.runs} · ` : ""}
                        {t.searched ? "AI searches the web" : "answered from memory (slow to change)"}
                      </span>
                    </span>
                    {row && <StageTrack stage={row.now} before={started ? row.before : null} />}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {m.evidence.rivals.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
            Named instead:
            {m.evidence.rivals.map((r) => (
              <span key={r.name} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2 py-0.5 text-ink-secondary">
                <BrandLogo name={r.name} domain={r.domain} size={14} />
                {r.name}
              </span>
            ))}
          </div>
        )}
        {m.evidence.phrases && m.evidence.phrases.length > 0 && (
          <ul className="mt-4 flex flex-col gap-1.5">
            {m.evidence.phrases.map((ph) => (
              <li key={ph.text} className="rounded-[10px] bg-danger/[0.06] px-3 py-2 text-body-13 text-ink">
                “{ph.text}”{ph.source && <span className="text-[12px] text-ink-muted"> · seen with {ph.source}</span>}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 border-t border-white/[0.06] pt-3 text-[12px] leading-5 text-ink-muted">{howMeasured(m)}</p>
      </div>
    </details>
  );

  const doIt = (
      <Step n={1} title={started ? "The draft you used" : "Do it"}>
        {!m.draft || refreshing ? (
          <p className="flex items-center gap-2 text-body-13 text-ink-secondary">
            <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-white/60" />
            {refreshing ? "Writing a better draft from your latest data…" : busy === "open" ? "Writing your draft from your data and brand facts…" : m.status === "dismissed" ? "Dismissed." : "Preparing…"}
          </p>
        ) : (
          <Draft
            m={m}
            brand={brand}
            contentId={contentId}
            sender={external ? sender : null}
            external={external}
            active={active}
            busy={busy}
            onFind={() => act("find_email")}
            onSend={(fields) => act("send_email", fields)}
            onEdit={(fields) => act("edit", fields)}
          />
        )}
        {m.draft && (active || (m.draft.chat?.length ?? 0) > 0) && <Helper m={m} busy={busy} onSend={(text) => act("chat", { text })} onClear={() => act("clear_chat")} onRewrite={active && !m.outreach ? () => act("rewrite") : undefined} />}
      </Step>
  );

  const live = (
      <Step n={2} title={awaitingListing(m) ? "Waiting for their page" : started ? "Result" : "Mark it done"} muted={!m.draft && !started}>
        {!started ? (
          <div className="flex flex-col gap-4">
            {checks.length > 0 && (
              <fieldset className="rounded-[12px] border border-[#e5b567]/25 bg-[#e5b567]/[0.04] px-4 py-3">
                <legend className="px-1 text-[12px] font-[550] text-[#e5b567]">Check before shipping</legend>
                <ul className="flex flex-col gap-2">
                  {checks.map((c, i) => (
                    <li key={c}>
                      <label className="flex cursor-pointer items-start gap-2.5 text-body-13 text-ink">
                        <input
                          type="checkbox"
                          checked={Boolean(ticks[i])}
                          onChange={(e) => setTicks((t) => Object.assign([...t], { [i]: e.target.checked }))}
                          className="mt-[3px] h-4 w-4 shrink-0 accent-white"
                        />
                        {c}
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            )}
            {TAKES_URL(m) && (
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-[500] text-ink-secondary">{urlLabel(m)}</span>
                <input
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://"
                  className={`w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`}
                />
              </label>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => act("start", { liveUrl })}
                disabled={!!busy || !active || !m.draft || (NEEDS_URL(m) && !liveUrl.trim()) || !allTicked}
                className={`${BTN_PRIMARY} min-h-10`}
              >
                <CheckIcon size={13} />
                {busy === "start" ? "Checking it's live…" : doneLabel(m)}
              </button>
              <Dismiss m={m} busy={!!busy} onDismiss={(reason) => act("dismiss", { reason })} />
            </div>
            <p className="max-w-[72ch] text-[12px] leading-5 text-ink-muted">
              {m.type === "cited_page" ? "Then we check their page every day, and tell you when it names you." : "Then we check it's live, and every scan shows if AI names you more."}
            </p>
            {goal && <p className="text-[12px] text-ink-secondary">{goal}</p>}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
          {m.status === "measuring" && <TrackingNote t={tracking} />}
          {awaitingListing(m) ? <Pitched m={m} brand={brand} busy={busy} onRecheck={() => act("recheck")} onListed={() => act("listed")} /> : <Receipt m={m} ladder={ladder} busy={busy} tracker={tracker} clicks={clicks} gscOn={gscOn} onRecheck={() => act("recheck")} onAskNow={() => act("ask_now")} />}
          </div>
        )}
        {m.status === "dismissed" && (
          <button type="button" onClick={() => act("reopen")} className={`${BTN_SECONDARY} mt-3 min-h-9`}>
            Bring it back
          </button>
        )}
      </Step>
  );

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-5">
      <Link href={`/app/moves?tab=${{ own: "content", elsewhere: "listed", talk: "talk", facts: "facts", reach: "content" }[goalOf(m)]}`} className={`inline-flex min-h-9 items-center gap-1.5 self-start text-body-13 text-ink-secondary hover:text-ink ${FOCUS}`}>
        ← Recommendations
      </Link>

      <header className="flex flex-col gap-2.5">
        <h1 className="text-title-24 text-ink">{m.title}</h1>
        <p className="max-w-[68ch] text-body-15 text-ink-secondary">{m.why}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] text-ink-muted">
          <KindTag m={m} />
          {started ? <MoveStatus m={m} /> : <span>About {m.effortMin} min{missedAnswers(m) > 0 && ` · AI left you out of ${missedAnswers(m)} ${missedAnswers(m) === 1 ? "answer" : "answers"}`}</span>}
          {m.status === "new" && (
            <button type="button" onClick={() => act("accept")} disabled={!!busy} className={`${BTN_QUIET} min-h-8 px-2`}>
              {busy === "accept" ? "Adding…" : "+ Add to my to-do"}
            </button>
          )}
          {m.status === "in_progress" && <span>On your to-do</span>}
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-[12px] border border-danger/35 bg-danger/[0.07] px-4 py-3 text-body-13 text-ink">
          {error}
        </p>
      )}

        {m.evidence.claim && (
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-[12px] border border-danger/25 bg-danger/[0.05] px-4 py-3">
              <p className="text-[11px] font-[550] tracking-[0.06em] text-danger uppercase">ChatGPT says</p>
              <p className="mt-1 text-body-13 text-ink">“{m.evidence.claim.aiSays}”</p>
            </div>
            <div className="rounded-[12px] border border-[#4fd1a5]/25 bg-[#4fd1a5]/[0.05] px-4 py-3">
              <p className="text-[11px] font-[550] tracking-[0.06em] text-[#4fd1a5] uppercase">True · {m.evidence.claim.truthFrom}</p>
              <p className="mt-1 text-body-13 text-ink">{m.evidence.claim.truth}</p>
            </div>
          </div>
        )}

      {(started || m.status === "dismissed") && next && (
        <Link href={`/app/moves/${next.id}`} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-white/[0.09] bg-white/[0.03] px-5 py-3.5 text-body-13 hover:border-white/[0.16] ${FOCUS}`}>
          <span className="text-ink-muted">Next up</span>
          <span className="min-w-0 flex-1 text-ink sm:truncate">{next.title}</span>
          <ArrowRightIcon size={13} />
        </Link>
      )}

      {started ? (
        <>
          {live}
          {why}
          {doIt}
        </>
      ) : (
        <>
          {doIt}
          {live}
          {why}
        </>
      )}
    </div>
  );
}

function Step({ n, title, children, muted = false }: { n: number; title: string; children: ReactNode; muted?: boolean }) {
  return (
    <section aria-labelledby={`step-${n}`} className={`${PANEL} px-5 py-5 sm:px-6 ${muted ? "opacity-60" : ""}`}>
      <h2 id={`step-${n}`} className="mb-3 flex items-center gap-2 text-[14px] font-[550] text-ink">
        <span className="numeric flex h-5 w-5 items-center justify-center rounded-full border border-white/[0.14] text-[11px] text-ink-secondary">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (id: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
      } catch {
        setCopied(null);
      }
    },
  };
}

function CopyButton({ id, text, label, c, primary = false }: { id: string; text: string; label: string; c: ReturnType<typeof useCopy>; primary?: boolean }) {
  return (
    <button type="button" onClick={() => c.copy(id, text)} className={`${primary ? BTN_PRIMARY : BTN_SECONDARY} min-h-9`}>
      {c.copied === id ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
      {c.copied === id ? "Copied" : label}
    </button>
  );
}

/* "Copy fix for…": the same work order, opened the way each tool works
   best (Outrank / Trakkr / Superlines ship one-click prompts per agent). */
const TOOLS = [
  { id: "cursor", label: "Cursor", lead: "You're working in my website's codebase. Find the files that build the pages named below, make only these changes, and show me the diff before applying anything.\n\n" },
  { id: "claude", label: "Claude Code", lead: "Work in this repository. Find where the pages named below are built, make the change, run the build to check nothing broke, and show me the diff before committing.\n\n" },
  { id: "codex", label: "Codex", lead: "Task for this repository: make the website change below. Keep the change small, follow the existing code style, and list the files you changed.\n\n" },
  { id: "lovable", label: "Lovable / v0", lead: "Make this change to my site. Keep the current design and layout; only change what's described.\n\n" },
  { id: "chat", label: "ChatGPT", lead: "Help me make this change on my website. Give me the exact text or code to paste, and where it goes.\n\n" },
] as const;

function WorkOrder({ text, c }: { text: string; c: ReturnType<typeof useCopy> }) {
  const [tool, setTool] = useState<(typeof TOOLS)[number]["id"]>("cursor");
  const t = TOOLS.find((x) => x.id === tool)!;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] font-[500] text-ink-muted">Fix prompt for your AI builder</p>
        <div role="tablist" aria-label="Tool" className="flex flex-wrap gap-1 rounded-[10px] border border-white/[0.07] p-0.5">
          {TOOLS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tool === x.id}
              onClick={() => setTool(x.id)}
              className={`rounded-[8px] px-2.5 py-1 text-[12px] transition-colors ${tool === x.id ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink"} ${FOCUS}`}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2.5 font-mono text-[12.5px] leading-6 text-ink-secondary">
        <span className="text-ink-muted">{t.lead}</span>
        {text}
      </pre>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <CopyButton id={`work-${tool}`} text={t.lead + text} label={`Copy fix for ${t.label}`} c={c} primary />
        <Link href="/app/settings/connections#ai" className={`${LINK} text-body-13`}>
          Or connect your AI: no copying
        </Link>
      </div>
    </div>
  );
}

function Draft({ m, brand, contentId, sender, external, active, busy, onFind, onSend, onEdit }: {
  m: Move;
  brand: string;
  contentId?: string;
  sender: string | null;
  external: boolean;
  active: boolean;
  busy: string | null;
  onFind: () => void;
  onSend: (fields: { to: string; subject: string; message: string }) => void;
  onEdit: (fields: { editId?: string; accepted?: boolean; answer?: string; all?: boolean }) => void;
}) {
  const d = m.draft!;
  const c = useCopy();
  const [subject, setSubject] = useState(d.email?.subject ?? "");
  const [body, setBody] = useState(d.email?.body ?? "");
  const [to, setTo] = useState(d.email?.to ?? "");
  useEffect(() => {
    setSubject(d.email?.subject ?? "");
    setBody(d.email?.body ?? "");
    // Keep edits to the message when only a recipient lookup completes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.writtenAt]);
  useEffect(() => {
    setTo(d.email?.to ?? "");
  }, [d.writtenAt, d.email?.to]);
  /* no public email found: the same message goes through their contact page */
  const contactUrl = d.channels?.[0]?.url ?? null;
  const noAddress = external && active && !to.trim() && Boolean(contactUrl);
  const looking = external && (busy === "open" || busy === "find_email");
  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const field = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink ${FOCUS}`;
  const href = contentId ? "/app/content/" + contentId : contentHref(m);

  return (
    <div className="flex flex-col gap-5">
      {d.steps && (
        <ol className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
          {d.steps.map((s, i) => (
            <li key={s} className="flex gap-2">
              <span className="numeric w-4 shrink-0 text-ink-muted">{i + 1}.</span>
              {/* drafts saved before 23 Dec name an old button */}
              {m.type === "answer_page" ? s.replace(/press "I did it"/, `press "${"It's live"}"`) : s}
            </li>
          ))}
        </ol>
      )}

      {d.warning && (
        <p role="note" className="rounded-[12px] border border-[#e5b567]/30 bg-[#e5b567]/[0.06] px-4 py-3 text-body-13 text-ink">
          {d.warning}
        </p>
      )}

      {d.edits && d.edits.length > 0 && <Edits m={m} active={active} busy={busy} onEdit={onEdit} />}

      {href && !(d.edits && d.edits.length > 0) && (
        <div className="flex flex-wrap items-center gap-3 rounded-[12px] border border-white/[0.07] bg-white/[0.02] px-4 py-3">
          <span className="min-w-0 flex-1 text-body-13 text-ink-secondary">
            {contentId ? "Your page is started. Read it and publish it from there." : isPageEdit(m) ? "One click: AI improves the page, about 3 minutes. You check it before anything changes." : "One click: AI writes the whole page, about 3 minutes. You check it before it goes out. Uses 1 page from your plan."}
          </span>
          {contentId ? (
            <Link href={href} className={`${BTN_PRIMARY} min-h-9`}>
              Open my page
              <ArrowRightIcon size={13} />
            </Link>
          ) : (
            <WriteButton href={href} label={isPageEdit(m) ? "Improve the page" : "Write the page"} />
          )}
        </div>
      )}

      {d.reply && <p className="rounded-[12px] border border-white/[0.07] px-4 py-3 text-body-13 whitespace-pre-line text-ink-secondary">{d.reply.text}</p>}

      {d.workOrder && (href && !(d.edits && d.edits.length > 0) ? (
        /* one main button: the builder prompt is the other way, folded */
        <details>
          <summary className="cursor-pointer text-[12.5px] text-ink-secondary hover:text-ink">Or let Cursor, Claude Code or Lovable build it</summary>
          <div className="pt-3"><WorkOrder text={d.workOrder} c={c} /></div>
        </details>
      ) : <WorkOrder text={d.workOrder} c={c} />)}

      {m.outreach && (
        <p role="status" className="text-body-13 text-ink">
          {m.outreach.sentAt ? `Email sent to ${m.outreach.to} on ${formatDate(m.outreach.sentAt)}.` : `Send to ${m.outreach.to} is unconfirmed. Check your mailbox before sending again.`}
        </p>
      )}
      {d.email && !m.outreach && (active || !sender) && (
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-[500] text-ink-muted">{sender ? `Send from ${sender}` : "Email to send from your own inbox"}</p>
          {looking ? <p role="status" className="text-[12px] text-ink-secondary">Looking for a public email…</p> :
            d.email.contactHint && to === (d.email.to ?? "") && <p className="text-[12px] text-ink-secondary [overflow-wrap:anywhere]">{d.email.contactHint}</p>}
          {d.email.contactSource && to === d.email.to && (
            <a href={d.email.contactSource} target="_blank" rel="noopener noreferrer" className={`self-start text-[12px] ${LINK}`}>Where we found this email</a>
          )}
          <label className="text-[12px] text-ink-secondary">To
            <input type="email" className={field} value={to} onChange={(e) => setTo(e.target.value)} placeholder="Their email address" />
          </label>
          <label className="text-[12px] text-ink-secondary">Subject
            <input className={field} value={subject} maxLength={160} onChange={(e) => setSubject(e.target.value)} />
          </label>
          <label className="text-[12px] text-ink-secondary">Message
            <textarea className={`${field} min-h-72 leading-6`} value={body} onChange={(e) => setBody(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            {sender ? (
              <button type="button" className={`${BTN_PRIMARY} min-h-9`} disabled={!!busy || !to.trim() || !subject.trim() || !body.trim() || /\[the correct fact\]/i.test(body)} onClick={() => onSend({ to, subject, message: body })}>
                {busy === "send_email" ? "Sending…" : "Continue and send"}
              </button>
            ) : (!external || to.trim()) && (
              <>
                <a href={gmail} target="_blank" rel="noopener noreferrer" className={`${d.workOrder ? BTN_SECONDARY : BTN_PRIMARY} min-h-9`}>
                  Open in Gmail
                  <ExternalIcon size={13} />
                </a>
                <a href={mailto} className={`${BTN_SECONDARY} min-h-9`}>Open in email app</a>
              </>
            )}
            {external && active && !to.trim() && (
              <button type="button" disabled={!!busy} onClick={onFind} className={`${BTN_QUIET} min-h-9 order-last`}>
                {looking ? "Looking…" : "Find email"}
              </button>
            )}
            <CopyButton id="email" text={`${subject}\n\n${body}`} label={noAddress ? "1. Copy the message" : "Copy email"} c={c} primary={noAddress} />
            {noAddress && (
              <a href={contactUrl!} target="_blank" rel="noopener noreferrer" className={`${BTN_SECONDARY} min-h-9`}>
                2. Open their contact page
                <ExternalIcon size={13} />
              </a>
            )}
          </div>
          {!to.trim() && d.channels && d.channels.length > (noAddress ? 1 : 0) && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-secondary">
              {noAddress ? "Or send it here:" : "No email? Send the same message here:"}
              {d.channels.slice(noAddress ? 1 : 0).map((ch) => (
                <a key={ch.url} href={ch.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 ${LINK}`}>
                  {ch.label}
                  <ExternalIcon size={11} />
                </a>
              ))}
            </p>
          )}
        </div>
      )}

      {d.snippet && (
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-[500] text-ink-muted">{d.snippet.label}</p>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2.5 font-mono text-[12.5px] leading-6 text-ink">{d.snippet.text}</pre>
          <CopyButton id="snippet" text={d.snippet.text} label="Copy" c={c} />
        </div>
      )}

      {d.link && !(noAddress && /contact/i.test(d.link.label)) && (
        <a href={d.link.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-9 items-center gap-1.5 self-start text-body-13 ${LINK}`}>
          {d.link.label}
          <ExternalIcon size={13} />
        </a>
      )}
      <span className="sr-only">Drafts for {brand}</span>
    </div>
  );
}

/* ── Page edits: blue = ready, orange = needs one fact (Peec) ── */
function Edits({ m, active, busy, onEdit }: { m: Move; active: boolean; busy: string | null; onEdit: (fields: { editId?: string; accepted?: boolean; answer?: string; all?: boolean }) => void }) {
  const edits = m.draft?.edits ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const ready = edits.filter((e) => e.kind === "rewrite");
  const open = ready.filter((e) => !e.accepted).length;
  const field = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] font-[500] text-ink-muted">
          Suggested edits to {m.evidence.page ? <a href={m.evidence.page.url} target="_blank" rel="noopener noreferrer" className={LINK}>your page</a> : "your page"}
          <span className="ml-2 inline-flex items-center gap-1.5"><span aria-hidden className="h-2 w-2 rounded-full bg-[#6aa8ff]" />ready</span>
          <span className="ml-2 inline-flex items-center gap-1.5"><span aria-hidden className="h-2 w-2 rounded-full bg-[#e5b567]" />only you know this</span>
        </p>
        {active && open > 0 && (
          <button type="button" onClick={() => onEdit({ all: true })} disabled={!!busy} className={`${BTN_SECONDARY} min-h-8 px-3`}>
            <CheckIcon size={12} />
            Keep all {open}
          </button>
        )}
      </div>
      <ul className="flex flex-col gap-2">
        {edits.map((e) => {
          const blue = e.kind === "rewrite";
          return (
            <li key={e.id} className={`rounded-[12px] border px-4 py-3 ${blue ? "border-[#6aa8ff]/25 bg-[#6aa8ff]/[0.04]" : "border-[#e5b567]/25 bg-[#e5b567]/[0.04]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`text-[11px] font-[600] tracking-[0.05em] uppercase ${blue ? "text-[#6aa8ff]" : "text-[#e5b567]"}`}>{e.where}</span>
                {e.accepted && <span className="inline-flex items-center gap-1 text-[12px] text-[#4fd1a5]"><CheckIcon size={11} />Kept</span>}
              </div>
              {e.now && <p className="mt-1.5 text-[12.5px] text-ink-muted"><span className="font-[550]">Today: </span><span className="line-through decoration-white/25">{e.now}</span></p>}
              <p className="mt-1 whitespace-pre-line text-body-13 text-ink">{e.now && <span className="font-[550] text-ink-secondary">New: </span>}{e.kind === "needs_fact" && e.answer ? e.text.replace(/\[[^\]]+\]/, e.answer) : e.text}</p>
              {e.why && <p className="mt-1 text-[12px] text-ink-muted">{e.why}</p>}
              {active && blue && (
                <div className="mt-2">
                  <button type="button" disabled={!!busy} onClick={() => onEdit({ editId: e.id, accepted: !e.accepted })} className={`${e.accepted ? BTN_QUIET : BTN_SECONDARY} min-h-8 px-3`}>
                    {e.accepted ? "Undo" : "Keep"}
                  </button>
                </div>
              )}
              {active && !blue && (
                <form
                  className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center"
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    onEdit({ editId: e.id, answer: answers[e.id] ?? e.answer ?? "" });
                  }}
                >
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">{e.ask}</span>
                    <input className={field} placeholder={e.ask} defaultValue={e.answer ?? ""} maxLength={400} onChange={(ev) => setAnswers((a) => ({ ...a, [e.id]: ev.target.value }))} />
                  </label>
                  <button type="submit" disabled={!!busy} className={`${BTN_SECONDARY} min-h-9 shrink-0`}>
                    {e.answer ? "Update" : "Save answer"}
                  </button>
                </form>
              )}
              {!blue && e.ask && <p className="mt-1.5 text-[11.5px] text-ink-muted">{e.ask} Saved to your facts once, so every later draft knows it.</p>}
            </li>
          );
        })}
      </ul>
      <p className="text-[12px] text-ink-muted">The fix prompt below holds the edits you keep (all ready ones until you pick).</p>
    </div>
  );
}

/* ── "Change it with AI": a helper that already knows this move ── */
const STARTERS = [
  "Make it shorter and plainer",
  "Write the final version for me",
  "What do you still need from me?",
];

function Helper({ m, busy, onSend, onClear, onRewrite }: { m: Move; busy: string | null; onSend: (text: string) => void; onClear: () => void; onRewrite?: () => void }) {
  const chat = m.draft?.chat ?? [];
  const [open, setOpen] = useState(chat.length > 0);
  const [text, setText] = useState("");
  const c = useCopy();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [chat.length]);
  const send = (t: string) => {
    if (!t.trim() || busy) return;
    onSend(t.trim());
    setText("");
  };
  if (!open)
    return (
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
        <button type="button" onClick={() => setOpen(true)} className={`${BTN_QUIET} min-h-9`}>
          <SparkIcon size={13} />
          Change it with AI
        </button>
        {onRewrite && (
          <button type="button" onClick={onRewrite} disabled={!!busy} className={`${BTN_QUIET} min-h-9`}>
            <RefreshIcon size={13} />
            {busy === "rewrite" ? "Writing…" : "Write it again"}
          </button>
        )}
      </div>
    );
  return (
    <section aria-label="Change it with AI" className="mt-4 flex scroll-mt-24 flex-col gap-3 border-t border-white/[0.06] pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[13px] font-[550] text-ink">
          <SparkIcon size={13} />
          Change it with AI
        </p>
        {chat.length > 0 && (
          <button type="button" onClick={onClear} disabled={!!busy} className={`${BTN_QUIET} min-h-8 px-2 text-[12px]`}>
            Start over
          </button>
        )}
      </div>
      {chat.length > 0 && (
        <div className="flex max-h-[420px] flex-col gap-2.5 overflow-auto rounded-[12px] border border-white/[0.07] bg-black/20 p-3">
          {chat.map((t, i) => (
            <div key={`${t.at}-${i}`} className={`flex flex-col gap-1.5 ${t.role === "user" ? "items-end" : "items-start"}`}>
              <div className={`max-w-[92%] whitespace-pre-wrap rounded-[12px] px-3 py-2 text-body-13 leading-6 ${t.role === "user" ? "bg-white/[0.08] text-ink" : "border border-white/[0.07] text-ink-secondary"}`}>{t.text}</div>
              {t.role === "assistant" && <CopyButton id={`chat-${i}`} text={t.text} label="Copy" c={c} />}
            </div>
          ))}
          {busy === "chat" && <p className="flex items-center gap-2 text-[12px] text-ink-muted"><span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />Writing…</p>}
          <div ref={end} />
        </div>
      )}
      {chat.length === 0 && (
        <div className="flex flex-wrap gap-1.5">
          {STARTERS.map((s) => (
            <button key={s} type="button" disabled={!!busy} onClick={() => send(s)} className={`rounded-full border border-white/[0.1] px-3 py-1 text-[12px] text-ink-secondary hover:text-ink ${FOCUS}`}>
              {s}
            </button>
          ))}
        </div>
      )}
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Message</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(text);
              }
            }}
            rows={2}
            maxLength={3000}
            placeholder={busy === "chat" ? "Writing…" : "Ask for a change, or answer its question"}
            className={`w-full resize-y rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`}
          />
        </label>
        <button type="submit" disabled={!!busy || !text.trim()} className={`${BTN_PRIMARY} min-h-10 shrink-0 self-start`}>
          {busy === "chat" ? "Writing…" : "Send"}
        </button>
      </form>
    </section>
  );
}

function Dismiss({ m, busy, onDismiss }: { m: Move; busy: boolean; onDismiss: (reason: string) => void }) {
  const [open, setOpen] = useState(false);
  if (m.status === "dismissed") return null;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${BTN_QUIET} min-h-10`}>
        Not for us
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="text-[12px] text-ink-muted">Why?</span>
      {DISMISS_REASONS.map((r) => (
        <button key={r} type="button" disabled={busy} onClick={() => onDismiss(r)} className={`rounded-full border border-white/[0.1] px-2.5 py-1 text-[12px] text-ink-secondary hover:text-ink ${FOCUS}`}>
          {r}
        </button>
      ))}
    </span>
  );
}

/* A sent pitch: their page is checked every day, and the clock starts when
   it lists you. After a week, one short follow-up is ready. */
const FOLLOW_UP_DAYS = 7;
function Pitched({ m, brand, busy, onRecheck, onListed }: { m: Move; brand: string; busy: string | null; onRecheck: () => void; onListed: () => void }) {
  const c = useCopy();
  const sent = pitchedAt(m);
  const days = sent ? Math.floor((Date.now() - Date.parse(sent)) / 86_400_000) : 0;
  const page = m.evidence.page;
  const note = `Hi,\n\nJust following up once on my note about "${page?.title ?? "your list"}". If ${brand} fits, I can send a short entry with current pricing, ready to paste. If not, no problem, and I won't write again.\n\nhttps://${m.domain}`;
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
        <LiveBadge m={m} />
        <p className="mt-1 text-body-13 text-ink-secondary">
          {sent ? `Pitched ${formatDate(sent)}. ` : ""}We check {page?.domain ?? "their page"} every day. The {WINDOW_DAYS.cited_page}-day clock starts when it lists you, so waiting never counts against you.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={onRecheck} disabled={!!busy} className={`${BTN_SECONDARY} min-h-8 px-3`}>
            <RefreshIcon size={12} />
            {busy === "recheck" ? "Checking…" : "Check now"}
          </button>
          {m.check?.state === "live" && (
            <button type="button" onClick={onListed} disabled={!!busy} className={`${BTN_QUIET} min-h-8 px-3`}>
              They listed us
            </button>
          )}
          {m.check && <span className="text-[11px] text-ink-muted">Last look {formatDate(m.check.checkedAt)}</span>}
        </div>
      </div>
      {days >= FOLLOW_UP_DAYS ? (
        <div className="flex flex-col gap-2 rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="text-body-13 text-ink">No reply? Send one follow-up, then move on.</p>
          <pre className="whitespace-pre-wrap font-sans text-body-13 text-ink-secondary">{note}</pre>
          <CopyButton id="follow" text={note} label="Copy follow-up" c={c} />
        </div>
      ) : (
        <p className="text-[12px] text-ink-muted">No reply in {FOLLOW_UP_DAYS} days? A short follow-up appears here.</p>
      )}
    </div>
  );
}

function Receipt({ m, ladder, busy: working, tracker, clicks, gscOn, onRecheck, onAskNow }: { m: Move; ladder: LadderRow[]; busy: string | null; tracker: PageTracker | null; clicks: PageClicks | null; gscOn: boolean; onRecheck: () => void; onAskNow: () => void }) {
  const busy = working === "recheck";
  const samples = m.check?.samples ?? [];
  const askedToday = samples[0] && Date.now() - Date.parse(samples[0].at) < 20 * 3_600_000;
  const left = daysLeft(m);
  const bet = m.bet;
  const days = bet ? Math.max(0, Math.floor((Date.now() - Date.parse(bet.startedAt)) / 86_400_000)) : 0;
  const pct = bet ? Math.min(100, Math.round((days / bet.windowDays) * 100)) : 0;
  const moved = ladder.filter((l) => l.before && l.now && ["missing", "named", "recommended", "cited"].indexOf(l.now) > ["missing", "named", "recommended", "cited"].indexOf(l.before)).length;
  return (
    <div className="flex flex-col gap-4">
      {bet && m.status === "measuring" && (
        <div>
          <div className="mb-1.5 flex justify-between text-[12px] text-ink-muted">
            <span>
              Day {days} of {bet.windowDays}
            </span>
            <span>Verdict by {formatDate(bet.dueAt)}</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden>
            <div className="h-full rounded-full bg-white/60" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="text-[12px] text-ink-muted">1 · Is it live?</p>
          <p className="mt-1.5">
            <LiveBadge m={m} />
          </p>
          {m.check && <p className="mt-1 text-body-13 text-ink-secondary">{m.check.label}</p>}
          <div className="mt-2 flex items-center gap-2">
            <button type="button" onClick={onRecheck} disabled={busy} className={`${BTN_QUIET} min-h-8 px-2`}>
              <RefreshIcon size={12} />
              {busy ? "Checking…" : "Check again"}
            </button>
            {m.check && <span className="text-[11px] text-ink-muted">{formatDate(m.check.checkedAt)}</span>}
          </div>
        </div>
        <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="text-[12px] text-ink-muted">2 · Did {(m.bet?.ais?.length ?? 1) > 1 ? "AI" : aiNames(m.bet?.ais)} change?</p>
          <p className="mt-1.5">
            <BeforeAfter m={m} />
          </p>
          <p className="mt-2 text-[12px] text-ink-muted">
            {m.status === "done" && m.verdict
              ? `Verdict: ${verdictLabel(m)} (${formatDate(m.measuredAt)})`
              : days < 14
                ? `Too early to call: ChatGPT usually needs a few weeks. ${left ?? "?"} days left.`
                : `${left ?? "?"} ${left === 1 ? "day" : "days"} left in the window.`}
          </p>
        </div>
      </div>
      {ladder.some((l) => l.before) && (
        <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="mb-1 flex justify-between text-[12px] text-ink-muted">
            <span>3 · Stage per question, before → now</span>
            {moved > 0 && <span className="text-[#4fd1a5]">{moved} moved up</span>}
          </p>
          <ul>
            {ladder.map((l) => (
              <li key={l.key} className="flex flex-col gap-1 border-t border-white/[0.05] py-2 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="min-w-0 truncate text-body-13 text-ink-secondary sm:flex-1">“{l.question}”</span>
                {l.now ? <StageTrack stage={l.now} before={l.before} /> : <span className="text-[12px] text-ink-muted">waiting for the next scan</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-ink-muted">Ask ChatGPT now · each question 3 times</p>
          <button type="button" onClick={onAskNow} disabled={!!working || Boolean(askedToday) || Boolean(m.check?.sampleJob)} className={`${BTN_QUIET} min-h-8 px-2`}>
            <RefreshIcon size={12} />
            {working === "ask_now" || m.check?.sampleJob ? "Asking ChatGPT… (a few min)" : askedToday ? "Asked today" : "Ask now"}
          </button>
        </div>
        {samples.length > 0 ? (
          <ul className="mt-1.5">
            {samples.map((s) => (
              <li key={s.key} className="flex flex-col gap-0.5 border-t border-white/[0.05] py-2 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="min-w-0 truncate text-body-13 text-ink-secondary sm:flex-1">“{s.question}”</span>
                <span className="numeric text-[12px] text-ink">
                  <span className={s.named > 0 ? "text-[#4fd1a5]" : "text-ink-secondary"}>named {s.named} of {s.runs}</span>
                  {(m.liveUrl || m.evidence.page) && <span className="text-ink-muted"> · page cited {s.citedPage}×</span>}
                </span>
              </li>
            ))}
            <li className="pt-1 text-[11px] text-ink-muted">{formatDate(samples[0].at)}. ChatGPT&apos;s answers vary, so 3 asks beat 1. The verdict still comes from the weekly scans.</li>
          </ul>
        ) : (
          <p className="mt-1 text-body-13 text-ink-secondary">Don&apos;t wait for the weekly scan: ask the move&apos;s questions now, 3 times each, in the real ChatGPT app.</p>
        )}
      </div>
      {tracker && (
        <div className="rounded-[12px] border border-white/[0.07] px-4 py-3">
          <p className="text-[12px] text-ink-muted">Page tracker · {tracker.url.replace(/^https?:\/\/(www\.)?/, "")}</p>
          {tracker.cited > 0 ? (
            <>
              <p className="mt-1 text-body-13 text-ink">
                ChatGPT cited your page in <span className="numeric text-[#4fd1a5]">{tracker.cited}</span> {tracker.cited === 1 ? "answer" : "answers"} since it went live{tracker.lastSeen ? `, last ${formatDate(tracker.lastSeen)}` : ""}.
              </p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {tracker.questions.map((q) => (
                  <li key={q.key} className="truncate text-[12.5px] text-ink-secondary">
                    <Link href={`/app/prompts/${encodeURIComponent(q.key)}`} className={`hover:underline ${FOCUS}`}>“{q.question}”</Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-body-13 text-ink-secondary">Not cited in a scan yet. Each weekly scan checks every tracked question for this page.</p>
          )}
          {clicks ? (
            <p className="mt-2 border-t border-white/[0.05] pt-2 text-[12.5px] text-ink-secondary">
              Google Search clicks to this page:{" "}
              <span className="numeric text-ink">{(clicks.before.clicks / clicks.before.days).toFixed(1)}/day</span> in the 28 days before
              <span className="mx-1.5 text-ink-muted">→</span>
              {clicks.after.days > 0 ? (
                <span className={`numeric ${clicks.after.clicks / clicks.after.days > clicks.before.clicks / clicks.before.days ? "text-[#4fd1a5]" : "text-ink"}`}>
                  {(clicks.after.clicks / clicks.after.days).toFixed(1)}/day since ({clicks.after.clicks} in {clicks.after.days} days)
                </span>
              ) : (
                <span className="text-ink-muted">Google&apos;s data arrives in ~2 days</span>
              )}
            </p>
          ) : gscOn && (
            <p className="mt-2 border-t border-white/[0.05] pt-2 text-[12px] text-ink-muted">
              <Link href="/app/settings/connections#gsc" className={LINK}>Connect Search Console</Link> to see Google clicks to this page before and after.
            </p>
          )}
        </div>
      )}
      {bet && (
        <p className="text-[12px] leading-5 text-ink-muted">
          {m.evidence.kind === "wrong_fact" ? (
            <>&ldquo;Earned&rdquo; if ChatGPT gets this fact right by {formatDate(bet.dueAt)}, in an answer given a week or more after your fix.</>
          ) : (
            <>Named in {bet.before.named} of {bet.before.runs} answers before. &ldquo;Earned&rdquo; at {Math.round(bet.bar * 100)}% or more by {formatDate(bet.dueAt)}, named in at least 2 different scans. It shows you were named more, not that the move caused it.</>
          )}
          {m.result && m.result.citedPage > 0 ? ` ChatGPT cited the page ${m.result.citedPage}× since.` : ""}
        </p>
      )}
      {m.liveUrl && (
        <a href={m.liveUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-w-0 items-center gap-1.5 self-start text-[12px] [overflow-wrap:anywhere] ${LINK}`}>
          {m.liveUrl}
          <ExternalIcon size={12} />
        </a>
      )}
    </div>
  );
}
