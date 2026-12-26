"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/app/report/BrandLogo";
import { CheckIcon, CopyIcon, ExternalIcon, RefreshIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, LINK } from "@/components/app/features/ui";
import { aiNames, draftStale, type Move } from "@/lib/moves/types";
import { BeforeAfter, MoveStatus } from "./parts";

/* Join conversations (23 Dec): Reddit and LinkedIn threads AI reads for
   the questions you lose. Threads on the left; the open one on the right
   with a ready reply. You post it yourself, as yourself: Prominelle never
   posts, and every reply says who you are. */

const siteOf = (m: Move) => (m.evidence.page?.domain.endsWith("linkedin.com") ? "LinkedIn" : "Reddit");
const subOf = (m: Move) => m.evidence.page?.url.match(/\/r\/([^/]+)/)?.[1] ?? null;
const titleOf = (m: Move) => (m.evidence.page?.title ?? m.title).replace(/\s*\.\.\.$/, "…");
/** The thread itself, or a search for its title when AI only gave the site. */
const linkOf = (m: Move) =>
  m.evidence.page?.siteOnly
    ? `https://www.google.com/search?q=${encodeURIComponent(`site:${m.evidence.page.domain} ${m.evidence.page.title.replace(/\s*\.\.\.$/, "")}`)}`
    : m.evidence.page?.url ?? "#";

export default function TalkPanel({ moves: given, brand, focusId }: { moves: Move[]; brand: string; focusId?: string | null }) {
  const router = useRouter();
  const [fresh, setFresh] = useState<Record<string, Move>>({});
  const moves = given.map((m) => fresh[m.id] ?? m).filter((m) => m.status !== "dismissed" && m.status !== "expired");
  const open = moves.filter((m) => m.status === "new" || m.status === "in_progress").sort((a, b) => b.score - a.score);
  const posted = moves.filter((m) => m.status === "measuring" || m.status === "done").sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""));
  const [picked, setPicked] = useState<string | null>(focusId ?? null);
  const current = moves.find((m) => m.id === picked) ?? open[0] ?? posted[0] ?? null;

  if (!current) {
    return (
      <p className="rounded-[14px] border border-dashed border-white/[0.09] px-5 py-6 text-body-13 text-ink-secondary">
        No Reddit or LinkedIn thread yet. When ChatGPT, Google AI Mode or Gemini reads one for a question you lose, it appears here with a reply ready.
      </p>
    );
  }

  const row = (m: Move) => {
    const on = m.id === current.id;
    const sub = subOf(m);
    return (
      <li key={m.id}>
        <button
          type="button"
          onClick={() => setPicked(m.id)}
          aria-current={on ? "true" : undefined}
          className={`flex w-full cursor-pointer items-start gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors ${on ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"} ${FOCUS}`}
        >
          <span className="mt-0.5 shrink-0">
            <BrandLogo name={siteOf(m)} domain={m.evidence.page?.domain ?? "reddit.com"} size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`line-clamp-2 text-body-13 ${on ? "font-[550] text-ink" : "text-ink-secondary"}`}>{titleOf(m)}</span>
            <span className="mt-0.5 block text-[12px] text-ink-muted">
              {sub ? `r/${sub}` : siteOf(m)} · read by {aiNames(m.evidence.ais)}
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-13 text-ink-secondary">AI reads these threads to answer your buyers. Reply as yourself, be useful, and say you work on {brand}.</p>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div className="max-h-[320px] overflow-y-auto rounded-[16px] border border-white/[0.07] bg-white/[0.012] p-1.5 lg:max-h-[640px]">
          {open.length > 0 && <ul aria-label="Threads to reply to">{open.map(row)}</ul>}
          {posted.length > 0 && (
            <>
              <p className="px-3 pt-3 pb-1 text-[12px] font-[500] text-ink-muted">You replied</p>
              <ul>{posted.map(row)}</ul>
            </>
          )}
        </div>
        <Thread
          key={current.id}
          m={current}
          onChange={(m) => {
            setFresh((x) => ({ ...x, [m.id]: m }));
            /* stay on the thread you just answered, so you see it is saved */
            if (m.status === "measuring") setPicked(m.id);
            if (m.status !== current.status) router.refresh();
          }}
        />
      </div>
    </div>
  );
}

function Thread({ m, onChange }: { m: Move; onChange: (m: Move) => void }) {
  const site = siteOf(m);
  const sub = subOf(m);
  const live = m.status === "measuring" || m.status === "done";
  const [text, setText] = useState(m.draft?.reply?.text ?? "");
  const [post, setPost] = useState(m.draft?.reply?.post ?? "");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const opened = useRef(false);
  const saved = m.draft?.reply?.text ?? "";

  async function act(action: string, extra: Record<string, unknown> = {}): Promise<Move | null> {
    /* saving your wording is silent: it must not lock the button you click next */
    const quiet = action === "reply" && typeof extra.text === "string";
    if (!quiet) setBusy(action);
    setErr(null);
    try {
      const res = await fetch(`/api/moves/${m.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
      const data = (await res.json().catch(() => ({}))) as { move?: Move; error?: string };
      if (!res.ok || !data.move) throw new Error(data.error || "That didn't work. Try again.");
      onChange(data.move);
      return data.move;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "That didn't work. Try again.");
      return null;
    } finally {
      if (!quiet) setBusy(null);
    }
  }

  async function write(action: "open" | "reply", extra: Record<string, unknown> = {}) {
    const next = await act(action, extra);
    if (next?.draft?.reply) setText(next.draft.reply.text);
  }

  /* written the first time the thread is opened */
  useEffect(() => {
    if (opened.current || live || (m.draft?.reply && !draftStale(m))) return;
    opened.current = true;
    void write("open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Your own wording is kept before you leave for the thread. */
  const keep = async () => (text.trim() && text !== saved ? act("reply", { text }) : m);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErr("Couldn't copy. Select the text and copy it by hand.");
    }
    void keep();
  }

  const writing = !live && !text && !err;
  const field = `w-full rounded-[12px] border border-white/[0.09] bg-white/[0.03] px-3.5 py-3 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-[16px] border border-white/[0.07] bg-white/[0.015] p-5 sm:p-6">
      <header className="flex flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-muted">
          <BrandLogo name={site} domain={m.evidence.page?.domain ?? "reddit.com"} size={14} />
          {sub ? `r/${sub}` : site}
          {live && <MoveStatus m={m} />}
        </p>
        <h3 className="text-[17px] leading-6 font-[550] text-ink">
          <a href={linkOf(m)} target="_blank" rel="noopener noreferrer" className={`hover:underline ${FOCUS}`}>
            {titleOf(m)} <ExternalIcon size={12} className="inline align-baseline" />
          </a>
        </h3>
        <p className="text-body-13 text-ink-secondary">{m.why}</p>
        {m.evidence.targets.length > 0 && (
          <p className="text-[12px] text-ink-muted">For: “{m.evidence.targets[0].question}”{m.evidence.targets.length > 1 ? ` and ${m.evidence.targets.length - 1} more` : ""}</p>
        )}
      </header>

      {err && <p role="alert" className="text-body-13 text-danger">{err}</p>}

      {live ? (
        <div className="flex flex-col gap-3 border-t border-white/[0.06] pt-4">
          <p className="text-body-13 text-ink-secondary">
            You replied here. Every scan asks {aiNames(m.evidence.ais)} the same questions again: <BeforeAfter m={m} />
          </p>
          {m.draft?.reply?.text && <p className="rounded-[12px] border border-white/[0.07] px-3.5 py-3 text-body-13 whitespace-pre-line text-ink-secondary">{m.draft.reply.text}</p>}
          <Link href={`/app/moves/${m.id}`} className={`self-start text-body-13 ${LINK}`}>See the receipt</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor={`reply-${m.id}`} className="text-[12px] font-[500] text-ink-secondary">Your reply</label>
            {writing ? (
              <p role="status" className="flex min-h-40 items-center gap-2 rounded-[12px] border border-white/[0.07] px-4 text-body-13 text-ink-secondary">
                <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-white/60" />
                Writing a reply from your facts…
              </p>
            ) : (
              <textarea id={`reply-${m.id}`} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => void keep()} maxLength={3000} className={`${field} min-h-72 leading-6`} />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <a href={linkOf(m)} target="_blank" rel="noopener noreferrer" onClick={() => void copy()} aria-disabled={!text} className={`${BTN_PRIMARY} ${text ? "" : "pointer-events-none opacity-50"}`}>
                {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                {copied ? "Copied" : m.evidence.page?.siteOnly ? "Copy and find the thread" : "Copy and open thread"}
              </a>
              <button type="button" onClick={() => void write("reply", { post })} disabled={!!busy || writing} className={BTN_QUIET}>
                <RefreshIcon size={13} />
                {busy === "reply" ? "Writing…" : "Write another"}
              </button>
            </div>
            <p className="text-[12px] text-ink-muted">
              {site === "Reddit" ? `Read ${sub ? `r/${sub}'s` : "the community's"} rules first: some don't allow naming your own product, even openly.` : "Post it from your own profile."} We never post for you.
            </p>
          </div>

          <details className="text-body-13">
            <summary className={`cursor-pointer text-ink-secondary hover:text-ink ${FOCUS}`}>Make it fit the post better</summary>
            <div className="mt-2 flex flex-col gap-2">
              <textarea value={post} onChange={(e) => setPost(e.target.value)} maxLength={4000} placeholder="Paste the post here. The reply is then written for what the person asked." aria-label="The post, pasted from the thread" className={`${field} min-h-24`} />
              <button type="button" onClick={() => void write("reply", { post })} disabled={!!busy || !post.trim()} className={`${BTN_SECONDARY} self-start`}>
                {busy === "reply" ? "Writing…" : "Rewrite for this post"}
              </button>
            </div>
          </details>

          <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-4">
            <label className="flex flex-col gap-1.5 text-[12px] font-[500] text-ink-secondary">
              Link to your reply (optional)
              <input value={link} onChange={(e) => setLink(e.target.value)} placeholder={`https://www.${m.evidence.page?.domain ?? "reddit.com"}/…`} className={`${field} py-2 font-normal`} />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (await keep()) await act("start", { liveUrl: link });
                }}
                disabled={!!busy || writing}
                className={BTN_SECONDARY}
              >
                <CheckIcon size={13} />
                {busy === "start" ? "Saving…" : "I posted it"}
              </button>
              <button type="button" onClick={() => void act("dismiss", { reason: "Not relevant" })} disabled={!!busy} className={BTN_QUIET}>
                Not for me
              </button>
            </div>
            <p className="text-[12px] text-ink-muted">Then every scan checks if {aiNames(m.evidence.ais)} {(m.evidence.ais?.length ?? 1) > 1 ? "start" : "starts"} naming you.</p>
          </div>
        </>
      )}
    </article>
  );
}
