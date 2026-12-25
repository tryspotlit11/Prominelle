"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@/components/app/report/Card";
import { CheckIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, Tag } from "@/components/app/features/ui";
import type { ExtraPrompt } from "@/lib/clients";
import type { PromptIdea } from "@/lib/prompt-research";

/* Prompts · Find new questions (18 Dec, step 2): Otterly's prompt
   research, honest for SaaS. Ideas from your site (or a keyword, page or
   rival), each with why it matters and a real demand hint (Google
   autocomplete), then: Track (asked from the next scan on) or Ask once
   now (one real ChatGPT answer, before you decide). */

interface Asked {
  question: string;
  named: boolean;
  place: number | null;
  confusedWith: string | null;
  rivals: string[];
  searched: boolean | null;
  sources: { url: string; domain: string; title: string }[];
  text: string;
}

const field = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

export default function PromptResearch({ domain, brand, pending, used, limit }: { domain: string; brand: string; pending: ExtraPrompt[]; used: number; limit: number }) {
  const router = useRouter();
  const [seed, setSeed] = useState("");
  const [ideas, setIdeas] = useState<PromptIdea[] | null>(null);
  const [gsc, setGsc] = useState(false);
  const [own, setOwn] = useState("");
  /* the server's list is the truth: the table above changes it too */
  const added = pending;
  const full = used >= limit;
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const isAdded = (q: string) => added.some((p) => p.question.toLowerCase() === q.toLowerCase());

  async function call<T>(url: string, init: RequestInit, key: string): Promise<T | null> {
    setBusy(key);
    setErr(null);
    try {
      const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
      const data = (await res.json().catch(() => ({}))) as T & { error?: string };
      if (!res.ok) throw new Error(data.error || "That didn't work. Try again.");
      return data;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "That didn't work. Try again.");
      return null;
    } finally {
      setBusy(null);
    }
  }
  async function find() {
    const data = await call<{ ideas: PromptIdea[]; gsc: boolean }>("/api/prompts/research", { method: "POST", body: JSON.stringify({ domain, seed }) }, "find");
    if (data) {
      setIdeas(data.ideas);
      setGsc(data.gsc);
    }
  }
  async function track(question: string, topic?: string) {
    const data = await call<object>("/api/prompts/track", { method: "POST", body: JSON.stringify({ domain, question, topic }) }, `track:${question}`);
    if (data) {
      if (question === own) setOwn("");
      router.refresh();
    }
  }
  async function untrack(question: string) {
    const data = await call<object>("/api/prompts/track", { method: "DELETE", body: JSON.stringify({ domain, question }) }, `untrack:${question}`);
    if (data) router.refresh();
  }
  /* An answer can take a few minutes: start the ask, then check every 5 s */
  async function ask(question: string) {
    setAsked(null);
    const start = await call<{ job: string }>("/api/prompts/ask", { method: "POST", body: JSON.stringify({ domain, question }) }, `ask:${question}`);
    if (!start) return;
    setBusy(`ask:${question}`);
    for (let i = 0; i < 120; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      const res = await fetch("/api/prompts/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job: start.job }) }).catch(() => null);
      if (!res) continue;
      const data = (await res.json().catch(() => ({}))) as { pending?: boolean; answer?: Asked; error?: string };
      if (data.pending) continue;
      setBusy(null);
      if (data.answer) setAsked(data.answer);
      else setErr(data.error || "That didn't work. Try again.");
      return;
    }
    setBusy(null);
    setErr("ChatGPT didn't answer in time. Try again in a few minutes.");
  }

  const asking = busy?.startsWith("ask:") ? busy.slice(4) : null;

  return (
    <Card
      id="prompt-research"
      title="Find new questions"
      hint="Buyer questions worth tracking, from your site, a keyword, a page or a competitor. Demand comes from Google autocomplete (real searches), never a made-up AI volume."
      bodyClassName="px-5 pb-5 sm:px-6"
    >
      <div className="mt-3 flex flex-col gap-4">
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void find();
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Focus (optional)</span>
            <input className={field} value={seed} maxLength={200} onChange={(e) => setSeed(e.target.value)} placeholder="Optional: a keyword, a page URL or a competitor" />
          </label>
          <button type="submit" disabled={!!busy} className={`${BTN_PRIMARY} min-h-9 shrink-0`}>
            <SparkIcon size={13} />
            {busy === "find" ? "Finding questions…" : ideas ? "Find more" : "Find questions"}
          </button>
        </form>
        <p className="text-[12px] text-ink-muted">
          <span className="numeric text-ink-secondary">{used} of {limit}</span> questions used.
          {full && " Stop one in the list above to track a new one."}
        </p>
        {err && <p className="text-[13px] text-danger">{err}</p>}

        {asked && (
          <div className="rounded-[12px] border border-white/[0.08] bg-black/20 px-4 py-3">
            <p className="flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
              ChatGPT, just now · “{asked.question}”
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-[600] ${asked.named ? "bg-accent/15 text-accent" : "bg-danger/[0.1] text-danger"}`}>
                {asked.named ? (asked.place ? `Named ${brand} #${asked.place}` : `Named ${brand}`) : asked.confusedWith ? `Meant ${asked.confusedWith}` : `Didn't name ${brand}`}
              </span>
              {asked.rivals.length > 0 && <span>Named: {asked.rivals.join(", ")}</span>}
            </p>
            <p className="mt-2 line-clamp-6 whitespace-pre-wrap text-body-13 text-ink-secondary">{asked.text}</p>
            {asked.sources.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink-muted">
                Cited: {asked.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{s.domain || s.url}</a>)}
              </p>
            )}
            <div className="mt-2 flex gap-2">
              {!isAdded(asked.question) && (
                <button type="button" onClick={() => track(asked.question)} disabled={!!busy || full} className={`${BTN_SECONDARY} min-h-8 px-3`}>
                  Track it
                </button>
              )}
              <button type="button" onClick={() => setAsked(null)} className={`${BTN_QUIET} min-h-8 px-2`}>
                Close
              </button>
            </div>
          </div>
        )}

        {ideas && ideas.length === 0 && <p className="text-body-13 text-ink-secondary">No new questions this time. Try a keyword or a competitor.</p>}
        {ideas && ideas.length > 0 && (
          <ul className="flex flex-col">
            {gsc && <li className="pb-2 text-[12px] text-ink-muted">Includes ideas from your real Google searches (Search Console).</li>}
            {ideas.map((i) => {
              const on = i.tracked || isAdded(i.question);
              return (
                <li key={i.question} className="flex flex-col gap-1.5 border-t border-white/[0.06] py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-body-13 text-ink">“{i.question}”</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-muted">
                      <Tag>{i.topic}</Tag>
                      {i.angle && <span>{i.angle}</span>}
                      <span className={i.demand === "searched" ? "text-[#4fd1a5]" : ""}>
                        {i.demand === "searched" ? `Google: people search “${i.suggest[0] ?? i.keyword}”` : i.demand === "not_seen" ? "Google: not a common search" : "Google: couldn't check"}
                      </span>
                    </p>
                    {i.why && <p className="mt-0.5 text-[12px] text-ink-muted">{i.why}</p>}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => ask(i.question)} disabled={!!busy} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                      {asking === i.question ? "Asking ChatGPT… (1–3 min)" : "Ask once now"}
                    </button>
                    {on ? (
                      <span className="inline-flex min-h-8 items-center gap-1 px-2 text-[12px] text-[#4fd1a5]">
                        <CheckIcon size={12} />
                        Tracked
                      </span>
                    ) : (
                      <button type="button" onClick={() => track(i.question, i.topic)} disabled={!!busy || full} className={`${BTN_SECONDARY} min-h-8 px-3`}>
                        Track
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-4">
          <p className="text-[12px] font-[500] text-ink-secondary">Or add your own question</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your question</span>
              <input className={field} value={own} maxLength={200} onChange={(e) => setOwn(e.target.value)} placeholder="best CRM for small agencies with a free plan" />
            </label>
            <button type="button" onClick={() => ask(own.trim())} disabled={!!busy || own.trim().length < 8} className={`${BTN_QUIET} min-h-9 shrink-0`}>
              {asking === own.trim() ? "Asking ChatGPT… (1–3 min)" : "Ask once now"}
            </button>
            <button type="button" onClick={() => track(own.trim())} disabled={!!busy || full || own.trim().length < 8} className={`${BTN_SECONDARY} min-h-9 shrink-0`}>
              Track
            </button>
          </div>
        </div>

        {added.length > 0 && (
          <div className="flex flex-col gap-1.5 border-t border-white/[0.06] pt-4">
            <p className="text-[12px] font-[500] text-ink-secondary">Added: asked from your next scan on ({added.length})</p>
            <ul className="flex flex-col">
              {added.map((p) => (
                <li key={p.question} className="flex items-center justify-between gap-3 py-1.5 text-body-13">
                  <span className="min-w-0 truncate text-ink-secondary">“{p.question}”</span>
                  <button type="button" onClick={() => untrack(p.question)} disabled={!!busy} className={`${BTN_QUIET} min-h-8 shrink-0 px-2 text-[12px]`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
