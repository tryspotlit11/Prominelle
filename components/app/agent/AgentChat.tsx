"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import type { AgentStarter } from "@/lib/moves/brand-agent";
import { ArrowRightIcon, CheckIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";
import type { AgentAction } from "@/lib/moves/agent-actions";
import ActionCard, { type ActionResult } from "./ActionCard";

/* Ask AI (Improve, 18 Dec). One chat that already knows the brand's
   tracking data. Starters come from that data; replies link to the move
   or page where the work is done; anything written has a Copy button.
   The conversation stays in this browser (localStorage, per brand).
   31 Dec: also beside every page (compact, AskPanel). It can offer to start
   one thing; the card runs only when they press Yes. */

const FOLLOW_UPS = ["Make it shorter", "Explain it more simply", "What else should I do?"];

type Turn = { role: "user" | "assistant"; text: string; action?: AgentAction; result?: ActionResult };

/** What the AI reads back: a started action is part of the conversation. */
const forServer = (t: Turn) => ({ role: t.role, text: t.action ? `${t.text}\n(You offered: ${t.action.title}. ${t.result ? (t.result.ok ? "The founder said yes and it is started." : "The founder said no.") : "No answer yet."})` : t.text });

export default function AgentChat({ brand, domain, starters, left: leftAtLoad, compact = false, page, onNavigate }: { brand: string; domain: string; starters: AgentStarter[]; /** beside a page, not a page of its own */ compact?: boolean; /** the page that is open */ page?: string; onNavigate?: () => void; /** agent messages left this month; null = no limit */ left: number | null }) {
  const [left, setLeft] = useState(leftAtLoad);
  const store = `spotlit-agent:${domain}`;
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const loaded = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(store) ?? "[]") as Turn[];
      if (Array.isArray(saved)) setTurns(saved.slice(-30));
    } catch {
      /* nothing saved */
    }
  }, [store]);
  useEffect(() => {
    /* skip the first run: it happens before the saved chat is read back */
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    try {
      localStorage.setItem(store, JSON.stringify(turns.slice(-30)));
    } catch {
      /* storage full or blocked */
    }
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, store]);

  async function ask(q: string, before = turns) {
    const question = q.trim();
    if (!question || busy) return;
    const next: Turn[] = [...before, { role: "user", text: question }];
    setTurns(next);
    setText("");
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.map(forServer), page }) }).catch(() => null);
    const data = (res ? await res.json().catch(() => ({})) : {}) as { reply?: string; action?: AgentAction | null; error?: string; left?: number | null };
    setBusy(false);
    if (res?.status === 402) setLeft(0);
    if (!res?.ok || !data.reply) {
      setErr(data.error ?? "The AI didn't answer. Try again.");
      return;
    }
    if (typeof data.left === "number") setLeft(data.left);
    setTurns([...next, { role: "assistant", text: data.reply, ...(data.action ? { action: data.action } : {}) }]);
    box.current?.focus();
  }

  return (
    <div className={compact ? "flex min-h-0 flex-1 flex-col" : "flex min-h-[calc(100dvh-220px)] flex-col rounded-[20px] border border-white/[0.08] bg-[linear-gradient(180deg,rgb(255_255_255/0.03),rgb(255_255_255/0.008))]"}>
      <div className={compact ? "min-h-0 flex-1 overflow-y-auto px-5 py-4" : "flex-1 px-4 py-5 sm:px-7"}>
        {turns.length === 0 ? (
          <div className={`mx-auto flex max-w-[640px] flex-col items-center gap-5 text-center ${compact ? "py-2" : "py-8"}`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-[#ffd68c]">
              <SparkIcon size={18} />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[20px] font-[550] tracking-[-0.01em] text-ink">How can I help {brand}?</h2>
              <p className="text-body-13 text-ink-secondary">I&apos;ve read your AI answers, rivals and pages. Pick one, or type your own.</p>
            </div>
            <div className={`grid w-full gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
              {starters.map((s) => (
                <button key={s.title} type="button" onClick={() => ask(s.ask)} className={`flex cursor-pointer flex-col gap-1 rounded-[14px] border border-white/[0.08] bg-white/[0.02] px-4 py-3.5 text-left transition-colors hover:border-white/[0.18] hover:bg-white/[0.04] ${FOCUS}`}>
                  <span className="text-body-13 font-[550] text-ink">{s.title}</span>
                  <span className="line-clamp-2 text-[12px] leading-5 text-ink-muted">{s.detail}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ol className="mx-auto flex max-w-[760px] flex-col gap-5">
            {turns.map((t, i) => (
              <li key={i} className={t.role === "user" ? "flex justify-end" : "flex"}>
                {t.role === "user" ? (
                  <p className="max-w-[85%] rounded-[16px] rounded-br-[6px] bg-white/[0.07] px-4 py-2.5 text-body-13 whitespace-pre-wrap text-ink">{t.text}</p>
                ) : (
                  <div className="flex w-full max-w-[92%] flex-col gap-3">
                    <Answer text={t.text} onNavigate={onNavigate} />
                    {t.action && <ActionCard action={t.action} result={t.result} onNavigate={onNavigate} onResult={(result) => setTurns((all) => all.map((x, j) => (j === i ? { ...x, result } : x)))} />}
                  </div>
                )}
              </li>
            ))}
            {busy && (
              <li className="flex items-center gap-2 text-[12.5px] text-ink-muted" role="status">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ffd68c]" />
                Reading your data…
              </li>
            )}
            {/* a question that never got its answer (page closed, error) */}
            {!busy && turns[turns.length - 1]?.role === "user" && (
              <li className="flex justify-end">
                <button type="button" onClick={() => ask(turns[turns.length - 1].text, turns.slice(0, -1))} className={`${BTN_QUIET} min-h-8 px-2 text-[12px]`}>Try again</button>
              </li>
            )}
            {!busy && turns[turns.length - 1]?.role === "assistant" && left !== 0 && (
              <li className="flex flex-wrap gap-1.5">
                {FOLLOW_UPS.map((f) => (
                  <button key={f} type="button" onClick={() => ask(f)} className={`min-h-8 cursor-pointer rounded-full border border-white/[0.1] px-3 text-[12px] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink ${FOCUS}`}>
                    {f}
                  </button>
                ))}
              </li>
            )}
          </ol>
        )}
        <div ref={end} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
        className={`border-t border-white/[0.07] bg-[#121212]/90 px-4 py-3 ${compact ? "shrink-0" : "sticky bottom-0 backdrop-blur sm:px-7"}`}
      >
        {err && <p className="mx-auto mb-2 max-w-[760px] text-[13px] text-danger">{err}</p>}
        <div className="mx-auto flex max-w-[760px] items-end gap-2">
          <textarea
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void ask(text);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder="Ask anything, or say what to write"
            aria-label="Ask Prominelle AI"
            className={`max-h-40 min-h-11 flex-1 resize-none rounded-[12px] border border-white/[0.1] bg-white/[0.03] px-3.5 py-2.5 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`}
          />
          <button type="submit" disabled={busy || !text.trim()} className={`${BTN_PRIMARY} min-h-11 disabled:opacity-50`}>
            Ask
          </button>
        </div>
        <div className="mx-auto mt-1.5 flex max-w-[760px] items-center justify-between text-[11.5px] text-ink-muted">
          <span>
            It asks before it starts anything.
            {left !== null && (
              <>
                {" "}
                <Link href="/app/settings/plan" className="underline-offset-2 hover:text-ink hover:underline">
                  <span className="numeric">{left}</span> {left === 1 ? "message" : "messages"} left this month
                </Link>
              </>
            )}
          </span>
          {turns.length > 0 && (
            <button type="button" onClick={() => { setTurns([]); setErr(null); }} className={`${BTN_QUIET} min-h-7 px-2 text-[11.5px]`}>
              New chat
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/* ── a small, safe Markdown renderer (no HTML from the model) ── */

/** The answer's last line, "Next: [label](/app/…)", becomes a button. */
const NEXT = /\n*\s*(?:\*\*)?Next:?(?:\*\*)?:?\s*\[([^\]]+)\]\((\/app\/[^)\s]+)\)\.?\s*$/i;

function Answer({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
  const next = NEXT.exec(text);
  const body = next ? text.slice(0, next.index).trim() : text;
  const [copied, setCopied] = useState(false);
  return (
    <div className="group flex w-full flex-col gap-2">
      <div className="flex flex-col gap-2.5 text-body-13 leading-6 text-ink-secondary">{blocks(body)}</div>
      {next && (
        <Link href={next[2]} onClick={onNavigate} className={`${BTN_SECONDARY} min-h-9 self-start`}>
          {next[1]}
          <ArrowRightIcon size={13} />
        </Link>
      )}
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(body);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            setCopied(false);
          }
        }}
        className={`${BTN_QUIET} min-h-7 self-start px-2 text-[11.5px]`}
      >
        {copied ? <CheckIcon size={11} /> : null}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function blocks(md: string): ReactNode[] {
  const out: ReactNode[] = [];
  const lines = md.replace(/\r/g, "").split("\n");
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) body.push(lines[i++]);
      i++;
      out.push(
        <pre key={k++} className="overflow-auto rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2 font-mono text-[12px] leading-5 whitespace-pre-wrap text-ink-secondary">
          {body.join("\n")}
        </pre>,
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      const List = ordered ? "ol" : "ul";
      out.push(
        <List key={k++} className={`flex flex-col gap-1 pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-ink-muted`}>
          {items.map((t, j) => (
            <li key={j}>{inline(t)}</li>
          ))}
        </List>,
      );
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      out.push(
        <p key={k++} className="pt-1 text-[14px] font-[550] text-ink">
          {inline(h[2])}
        </p>,
      );
      i++;
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    if (/^\s*(\*\*\*+|---+|___+)\s*$/.test(line)) {
      out.push(<hr key={k++} className="border-white/[0.08]" />);
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|\s*([-*]|\d+\.)\s+|\s*(\*\*\*+|---+|___+)\s*$)/.test(lines[i])) para.push(lines[i++]);
    out.push(
      <p key={k++} className="whitespace-pre-wrap">
        {inline(para.join("\n"))}
      </p>,
    );
  }
  return out;
}

function inline(s: string): ReactNode[] {
  const parts: ReactNode[] = [];
  /* bold first, so a link inside **…** still becomes a link */
  const re = /\*\*((?:(?!\*\*).)+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|(?<![\w*])\*([^*\s][^*\n]*)\*(?![\w*])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{s.slice(last, m.index)}</Fragment>);
    if (m[1] !== undefined) parts.push(<strong key={k++} className="font-[600] text-ink">{inline(m[1])}</strong>);
    else if (m[2] !== undefined) {
      const href = m[3];
      if (/^\/app\//.test(href)) {
        parts.push(
          <Link key={k++} href={href} className="font-[500] text-accent underline-offset-2 hover:underline">
            {m[2]}
          </Link>,
        );
      } else if (/^https:\/\//.test(href)) {
        parts.push(
          <a key={k++} href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-accent underline-offset-2 hover:underline">
            {m[2]}
          </a>,
        );
      } else parts.push(<Fragment key={k++}>{m[2]}</Fragment>);
    }
    else if (m[4] !== undefined) parts.push(<code key={k++} className="rounded bg-white/[0.06] px-1 font-mono text-[12px]">{m[4]}</code>);
    else if (m[5] !== undefined) parts.push(<em key={k++}>{m[5]}</em>);
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push(<Fragment key={k++}>{s.slice(last)}</Fragment>);
  return parts;
}
