"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AnswerBody from "./AnswerBody";
import BrandLogo from "./BrandLogo";
import Modal from "./Modal";
import SourceTag, { sourceStatus } from "./SourceTag";
import { promptHref } from "./format";
import Favicon from "@/components/home/Favicon";
import { ArrowRightIcon, CheckIcon, CopyIcon, ExternalIcon } from "@/components/app/features/icons";
import { FOCUS, formatDateTime } from "@/components/app/features/ui";
import { markStartStep } from "@/components/app/shell/StartHere";
import { UNRANKED } from "@/lib/verdict";
import type { Brand, Run, SourceKind } from "@/lib/report-metrics";
const AI_NAME = { chatgpt: "ChatGPT", google_ai_mode: "Google AI Mode", gemini: "Gemini" } as const;
const AI_SITE = { chatgpt: "chatgpt.com", google_ai_mode: "google.com", gemini: "gemini.google.com" } as const;

/* One AI answer, read like the chat it came from (Peec's chat modal) with
   RadarKit's side panel: which brands it ranked, which pages it read, and
   the search behind it. Prev / Next (or ← →) walk through the list
   without closing. */

export type SiteInfo = Record<string, { kind: SourceKind; mentionsYou: boolean }>;

export default function AnswerModal({
  runs,
  index,
  onIndex,
  onClose,
  brands,
  you,
  sites,
  showPromptLink = true,
}: {
  runs: Run[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  brands: Map<string, Brand>;
  you: Brand;
  sites: SiteInfo;
  showPromptLink?: boolean;
}) {
  const run = runs[index];
  const [copied, setCopied] = useState(false);

  useEffect(() => setCopied(false), [index]);
  useEffect(() => markStartStep("answer"), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
      if (e.key === "ArrowRight" && index < runs.length - 1) onIndex(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, runs.length, onIndex]);

  if (!run) return null;

  const names = Object.keys(run.places);
  const ranked = names
    .map((name) => ({ name, place: run.places[name], isYou: name === you.name }))
    .sort((a, b) => (a.place || 99) - (b.place || 99) || Number(b.isYou) - Number(a.isYou));
  const yourPlace = run.places[you.name];
  /* every scan since 11 Oct is a real ChatGPT answer; older saved scans
     came from the retired simulated engine and are labelled as such */
  const live = run.engine !== "simulated" && run.engine !== "sample";
  const aiName = AI_NAME[run.engine as keyof typeof AI_NAME] ?? "ChatGPT";
  const sample = run.engine === "sample";
  const searched = run.search && run.search !== run.question;

  async function copy() {
    try {
      await navigator.clipboard.writeText(run.text);
      setCopied(true);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <Modal
      size="lg"
      onClose={onClose}
      eyebrow={
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-ink-secondary">
            {live ? (
              <>
                <Favicon domain={AI_SITE[run.engine as keyof typeof AI_SITE] ?? "chatgpt.com"} size={12} className="!rounded-full !p-0" />
                {aiName} · real answer
              </>
            ) : (
              <>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
                {sample ? "Sample answer · fictional brand" : "Older answer · simulated"}
              </>
            )}
          </span>
          <span>{formatDateTime(run.date)}</span>
          <span className="rounded-full border border-white/[0.08] px-2 py-0.5">{run.kind}</span>
        </>
      }
      title={<span className="line-clamp-2">{run.question}</span>}
      headerExtra={
        runs.length > 1 && (
          <>
            <span className="numeric hidden text-[12px] text-ink-muted sm:inline">
              {index + 1} of {runs.length}
            </span>
            <StepBtn label="Previous answer" disabled={index === 0} onClick={() => onIndex(index - 1)} dir="prev" />
            <StepBtn label="Next answer" disabled={index >= runs.length - 1} onClick={() => onIndex(index + 1)} dir="next" />
          </>
        )
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-ink-muted">Use ← → to move between answers.</p>
          {showPromptLink && (
            <Link href={promptHref(run.key)} className={`inline-flex min-h-8 items-center gap-1.5 rounded-md text-body-13 font-[500] text-accent hover:text-accent-hover ${FOCUS}`}>
              Open this prompt
              <ArrowRightIcon size={13} />
            </Link>
          )}
        </div>
      }
    >
      <div key={`${run.scanId}-${run.key}`} className="rr-fade grid min-h-full grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20rem] [--d:0ms]">
        {/* ── The chat ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
          <div className="flex justify-end">
            <p className="max-w-[85%] rounded-[16px] rounded-br-[6px] bg-white/[0.07] px-4 py-2.5 text-body-15 text-ink">{run.question}</p>
          </div>

          <div className="flex gap-3">
            {live ? (
              <Favicon domain={AI_SITE[run.engine as keyof typeof AI_SITE] ?? "chatgpt.com"} size={32} className="mt-0.5 !rounded-full !p-[6px]" />
            ) : (
              <span aria-hidden className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-ink-muted">
                <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor">
                  <path d="m12 3.5 1.7 5.1 5.3 1.9-5.3 1.9-1.7 5.1-1.7-5.1L5 10.5l5.3-1.9Z" />
                </svg>
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {/* say plainly whose answer this is: the real ChatGPT app, the
                    /demo sample, or the retired simulation (scans saved before 11 Oct) */}
                <span className="text-body-13 font-[550] text-ink">{live ? aiName : sample ? "Sample answer" : "Older simulated answer"}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-[600] ${
                    run.youNamed ? "bg-accent/15 text-accent" : "bg-danger/[0.1] text-danger"
                  }`}
                >
                  {run.youNamed
                    ? yourPlace && yourPlace !== UNRANKED
                      ? `Named you #${yourPlace}`
                      : "Named you"
                    : run.confusedWith
                      ? `Meant ${run.confusedWith}, not you`
                      : "Didn't name you"}
                </span>
                <span className="ml-auto flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-spot/30 ring-1 ring-spot/40" />
                    You
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-white/[0.1] ring-1 ring-white/[0.18]" />
                    Other brands
                  </span>
                  <button
                    type="button"
                    onClick={copy}
                    className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-[7px] border border-white/[0.09] px-2 text-[11px] font-[500] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.05] hover:text-ink ${FOCUS}`}
                  >
                    {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </span>
              </div>
              <AnswerBody text={run.text} blocks={run.blocks} names={names} brands={brands} you={you} />
            </div>
          </div>
        </div>

        {/* ── Details ──────────────────────────────────────────── */}
        <aside aria-label="Answer details" className="flex flex-col gap-6 border-t border-white/[0.06] bg-white/[0.015] px-5 py-5 lg:border-l lg:border-t-0">
          <section>
            <h3 className="text-[12px] font-[550] tracking-wide text-ink-muted uppercase">
              Brands ranked <span className="numeric text-ink-faint">{ranked.length}</span>
            </h3>
            {ranked.length === 0 ? (
              <p className="mt-2 text-body-13 text-ink-muted">No tracked brand was named.</p>
            ) : (
              <ol className="mt-2.5 flex flex-col gap-1.5">
                {ranked.map((r) => {
                  const b = r.isYou ? you : brands.get(r.name);
                  return (
                    <li key={r.name} className={`flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 ${r.isYou ? "bg-spot/[0.08]" : ""}`}>
                      <span className="numeric w-7 text-[12px] font-[600] text-ink-muted">{r.place && r.place !== UNRANKED ? `#${r.place}` : "—"}</span>
                      <BrandLogo name={r.name} domain={b?.domain ?? null} size={18} you={r.isYou} />
                      <span className={`min-w-0 flex-1 truncate text-body-13 ${r.isYou ? "font-[550] text-spot" : "text-ink"}`}>{r.name}</span>
                      {r.isYou && <span className="rounded-full bg-spot/15 px-1.5 py-px text-[10px] font-[600] text-spot">You</span>}
                    </li>
                  );
                })}
              </ol>
            )}
            {!run.youNamed && (
              <p className="mt-2 rounded-[10px] border border-danger/20 bg-danger/[0.05] px-3 py-2 text-[12px] text-ink-secondary">
                {you.name} is missing from this answer.
              </p>
            )}
          </section>

          <section>
            <h3 className="text-[12px] font-[550] tracking-wide text-ink-muted uppercase">
              {live ? "Sources it cited" : "Pages it read"} <span className="numeric text-ink-faint">{run.sources.length}</span>
            </h3>
            {run.sources.length === 0 ? (
              <p className="mt-2 text-body-13 text-ink-muted">No pages were recorded.</p>
            ) : (
              <ul className="mt-2.5 flex flex-col gap-2">
                {run.sources.map((s) => {
                  const info = sites[s.domain];
                  return (
                    <li key={s.url} className="flex items-start gap-2.5">
                      <Favicon domain={s.domain} size={16} className="mt-0.5" />
                      <span className="min-w-0 flex-1">
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1 text-body-13 text-ink hover:text-accent ${FOCUS}`}>
                          <span className="truncate">{s.title}</span>
                          <ExternalIcon size={11} className="shrink-0 text-ink-faint" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <span className="mt-0.5 flex items-center gap-2">
                          <span className="truncate text-[11px] text-ink-muted">{s.domain}</span>
                          <SourceTag status={sourceStatus(info?.kind, info?.mentionsYou ?? false)} className="!px-1.5 !py-0 !text-[10px]" />
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* only when we know the real search: a live answer whose search
              wasn't reported would otherwise just repeat the question */}
          {(searched || !live) && (
            <section>
              <h3 className="text-[12px] font-[550] tracking-wide text-ink-muted uppercase">Search behind it</h3>
              <p className="mt-2.5 rounded-[10px] border border-white/[0.08] bg-[#0d0d0d] px-3 py-2 font-mono text-[12px] leading-5 text-ink-secondary">{run.search}</p>
              <p className="mt-1.5 text-[11px] text-ink-muted">
                {live ? `${aiName} searched the web for this before answering.` : sample ? "A made-up search, for this sample." : "The engine searched the web for this, then wrote the answer from the pages it found."}
              </p>
            </section>
          )}
        </aside>
      </div>
    </Modal>
  );
}

function StepBtn({ label, disabled, onClick, dir }: { label: string; disabled: boolean; onClick: () => void; dir: "prev" | "next" }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink disabled:cursor-default disabled:opacity-35 ${FOCUS}`}
    >
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === "prev" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
      </svg>
    </button>
  );
}
