"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import type { ContentPiece, Outline, OutlineSection, ReasonType } from "@/lib/content/types";
import AutoTextarea from "./AutoTextarea";
import { StepFooter } from "./Focus";
import { ReasonTag } from "./ui";

/* Step 3 of 3 · The outline (RadarKit's step 3), before a word is
   written. Every section says why it is there — a search ChatGPT runs
   (Query fan-out), a question people ask (PAA), a fact with its source
   (GEO), the entities it names — and everything can be edited, moved,
   re-levelled or removed. Edits save as you go. */

const INPUT = "w-full rounded-[8px] border border-transparent bg-transparent px-2 py-1 text-ink transition-colors hover:border-white/[0.08] focus:border-accent/50 focus:bg-white/[0.02] focus:outline-none";
const ORDER: ReasonType[] = ["answer", "search", "question", "fact", "entity", "rival", "gap", "faq"];

let uid = 0;
const newId = () => `n${Date.now().toString(36)}${(uid++).toString(36)}`;

export default function OutlineEditor({
  piece,
  busy,
  onWrite,
  onRegenerate,
}: {
  piece: ContentPiece;
  busy: boolean;
  onWrite: (outline: Outline) => void;
  onRegenerate: () => void;
}) {
  const [outline, setOutlineState] = useState<Outline>(piece.outline!);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [drag, setDrag] = useState<number | null>(null);
  const [focusNew, setFocusNew] = useState<string | null>(null);
  const dirty = useRef(false);
  const setOutline = (next: Outline | ((o: Outline) => Outline)) => {
    dirty.current = true;
    setOutlineState(next);
  };

  /* save edits a moment after the last change */
  useEffect(() => {
    if (!dirty.current) return;
    setSaved("saving");
    const t = setTimeout(async () => {
      await fetch(`/api/content/${piece.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outline }),
      }).catch(() => {});
      setSaved("saved");
    }, 1200);
    return () => clearTimeout(t);
  }, [outline, piece.id]);

  const set = (i: number, patch: Partial<OutlineSection>) => setOutline((o) => ({ ...o, sections: o.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const remove = (i: number) => setOutline((o) => ({ ...o, sections: o.sections.filter((_, j) => j !== i) }));
  const move = (from: number, to: number) =>
    setOutline((o) => {
      if (to < 0 || to >= o.sections.length || from === to) return o;
      const s = [...o.sections];
      const [x] = s.splice(from, 1);
      s.splice(to, 0, x);
      return { ...o, sections: s };
    });
  const addSection = (level: 2 | 3 | 4) => {
    const id = newId();
    setOutline((o) => ({ ...o, sections: [...o.sections, { id, level, heading: "", points: [], why: [] }] }));
    setFocusNew(id);
  };
  const addPoint = (i: number) => {
    set(i, { points: [...outline.sections[i].points, ""] });
    setFocusNew(`${outline.sections[i].id}-p${outline.sections[i].points.length}`);
  };
  const reset = () => {
    const def = piece.research?.outlineDefault;
    if (def && window.confirm("Go back to the outline as first planned? Your changes to it are lost.")) setOutline(def);
  };

  const r = piece.research;
  const picked = r?.baselines.filter((b) => b.selected) ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-tight font-[600] text-ink">Your outline</h1>
          <p className="mt-1.5 text-body-13 text-ink-muted">Each section shows why it’s there. Edit anything; we write exactly this.</p>
        </div>
        <span className="text-[12px] text-ink-faint" aria-live="polite">
          {saved === "saving" ? "Saving…" : saved === "saved" ? "✓ Saved" : ""}
        </span>
      </div>

      {r && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[14px] border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-[12px] text-ink-muted">
          <span className="inline-flex items-center gap-2">
            Learned from
            <span className="inline-flex -space-x-1">
              {picked.slice(0, 6).map((b) => (
                <span key={b.url} title={b.domain} className="rounded-[6px] ring-2 ring-bg">
                  <Favicon domain={b.domain} size={18} />
                </span>
              ))}
            </span>
            <span className="text-ink-secondary">{picked.length} pages</span>
          </span>
          <span>
            <span className="numeric text-ink-secondary">{r.searches.length}</span> ChatGPT searches
          </span>
          {r.entities?.length ? (
            <span>
              <span className="numeric text-ink-secondary">{r.entities.length}</span> entities
            </span>
          ) : null}
          {r.facts.length ? (
            <span>
              <span className="numeric text-ink-secondary">{r.facts.length}</span> facts with sources
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <Favicon domain="chatgpt.com" size={14} className="!rounded-full" />
            names {r.brand.name} in{" "}
            <span className="numeric text-ink-secondary">
              {r.named}/{r.answers}
            </span>
          </span>
        </div>
      )}

      {outline.changes && outline.changes.length > 0 && (
        <div className="mt-4 rounded-[16px] border border-spot/25 bg-spot/[0.04] p-5">
          <p className="text-[11px] font-[600] tracking-[0.1em] text-spot uppercase">What will change on your page</p>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-body-13 text-ink-secondary">
            {outline.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3">
        <div className="rounded-[16px] border border-white/[0.08] bg-white/[0.02] p-4">
          <span className="inline-flex items-center gap-2 px-2 text-[11px] text-ink-muted">
            <span className="rounded-[5px] border border-white/[0.12] px-1.5 py-px text-[10px] font-[600] text-ink-secondary">H1</span>
            Article title
            <span className={`numeric ${outline.title.length > 65 ? "text-danger" : "text-ink-faint"}`}>{outline.title.length}/65</span>
          </span>
          <AutoTextarea
            value={outline.title}
            onChange={(e) => setOutline({ ...outline, title: e.target.value.replace(/\n/g, " ") })}
            aria-label="Article title"
            maxLength={110}
            className={`${INPUT} mt-1 text-[24px] leading-snug font-[600]`}
          />
        </div>
        <div className="rounded-[16px] border border-white/[0.08] bg-white/[0.02] p-4">
          <span className="inline-flex items-center gap-2 px-2 text-[11px] text-ink-muted">
            <span className="rounded-[5px] border border-white/[0.12] px-1.5 py-px text-[10px] font-[600] text-ink-secondary">META</span>
            Meta description
            <span className={`numeric ${outline.description.length > 160 ? "text-danger" : "text-ink-faint"}`}>{outline.description.length}/160</span>
          </span>
          <AutoTextarea
            value={outline.description}
            onChange={(e) => setOutline({ ...outline, description: e.target.value.replace(/\n/g, " ") })}
            aria-label="Meta description"
            maxLength={170}
            className={`${INPUT} mt-1 text-body-13 text-ink-secondary`}
          />
        </div>

        <ol className="flex flex-col gap-2.5">
          {outline.sections.map((s, i) => {
            const groups = ORDER.map((t) => ({
              t,
              items: s.why.filter((w) => w.type === t).flatMap((w) => (t === "entity" ? w.text.split(",").map((x) => x.trim()) : [w.text])),
            })).filter((g) => g.items.length);
            return (
              <li
                key={s.id}
                onDragOver={(e) => {
                  if (drag === null) return;
                  e.preventDefault();
                  if (drag !== i) {
                    move(drag, i);
                    setDrag(i);
                  }
                }}
                onDrop={() => setDrag(null)}
                className={`group rounded-[16px] border bg-white/[0.02] p-3 transition-colors sm:p-4 ${drag === i ? "border-spot/50 opacity-70" : "border-white/[0.08] hover:border-white/[0.14]"} ${
                  s.level === 3 ? "ml-5 sm:ml-8" : s.level === 4 ? "ml-10 sm:ml-16" : ""
                }`}
              >
                <div className="flex items-start gap-1.5">
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      setDrag(i);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => setDrag(null)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowUp") {
                        e.preventDefault();
                        move(i, i - 1);
                      }
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        move(i, i + 1);
                      }
                    }}
                    aria-label={`Move section ${i + 1} (drag, or arrow keys)`}
                    title="Drag to move"
                    className={`mt-1 flex h-7 w-5 shrink-0 cursor-grab items-center justify-center rounded text-ink-faint hover:text-ink active:cursor-grabbing ${FOCUS}`}
                  >
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden>
                      <circle cx="2.5" cy="3" r="1.3" />
                      <circle cx="7.5" cy="3" r="1.3" />
                      <circle cx="2.5" cy="8" r="1.3" />
                      <circle cx="7.5" cy="8" r="1.3" />
                      <circle cx="2.5" cy="13" r="1.3" />
                      <circle cx="7.5" cy="13" r="1.3" />
                    </svg>
                  </button>
                  <select
                    value={s.level}
                    onChange={(e) => set(i, { level: Number(e.target.value) as 2 | 3 | 4 })}
                    aria-label={`Section ${i + 1} heading level`}
                    className={`mt-1 h-7 shrink-0 cursor-pointer rounded-[7px] border border-white/[0.1] bg-[#141414] px-1.5 text-[11px] font-[600] text-ink-secondary ${FOCUS}`}
                  >
                    <option value={2}>H2</option>
                    <option value={3}>H3</option>
                    <option value={4}>H4</option>
                  </select>
                  <AutoTextarea
                    value={s.heading}
                    autoFocus={focusNew === s.id}
                    onChange={(e) => set(i, { heading: e.target.value.replace(/\n/g, " ") })}
                    placeholder="Section heading"
                    aria-label={`Section ${i + 1} heading`}
                    className={`${INPUT} min-w-0 flex-1 ${s.level === 2 ? "text-[17px] font-[600]" : s.level === 3 ? "text-[15px] font-[550]" : "text-[14px] font-[550]"}`}
                  />
                  <div className="mt-1 hidden shrink-0 flex-wrap justify-end gap-1 sm:flex sm:max-w-[45%]">
                    {groups.map((g) => (
                      <ReasonTag key={g.t} type={g.t} items={g.items} />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    disabled={outline.sections.length <= 2}
                    aria-label={`Delete section ${i + 1}`}
                    title="Delete section"
                    className={`mt-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-ink-faint transition-colors hover:bg-white/[0.05] hover:text-danger disabled:opacity-30 ${FOCUS}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                    </svg>
                  </button>
                </div>
                {groups.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1 pl-[4.75rem] sm:hidden">
                    {groups.map((g) => (
                      <ReasonTag key={g.t} type={g.t} items={g.items} />
                    ))}
                  </div>
                )}
                <ul className="mt-1.5 flex flex-col pl-[4.25rem]">
                  {s.points.map((p, k) => (
                    <li key={k} className="group/p flex items-start gap-1">
                      <span aria-hidden className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-ink-faint" />
                      <AutoTextarea
                        value={p}
                        autoFocus={focusNew === `${s.id}-p${k}`}
                        onChange={(e) => set(i, { points: s.points.map((x, j) => (j === k ? e.target.value.replace(/\n/g, " ") : x)) })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addPoint(i);
                          }
                        }}
                        placeholder="A point, fact or topic to cover"
                        aria-label={`Section ${i + 1} point ${k + 1}`}
                        className={`${INPUT} text-body-13 leading-relaxed text-ink-secondary`}
                      />
                      <button
                        type="button"
                        onClick={() => set(i, { points: s.points.filter((_, j) => j !== k) })}
                        aria-label={`Remove point ${k + 1}`}
                        className={`mt-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-ink-faint opacity-0 transition-opacity hover:text-ink group-hover/p:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100 ${FOCUS}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                  <li>
                    <button type="button" onClick={() => addPoint(i)} className={`mt-1 ml-2 cursor-pointer rounded text-left text-[12px] text-ink-faint transition-colors hover:text-ink-secondary ${FOCUS}`}>
                      + Add your own points, facts and topics to cover. <span className="text-accent/80 underline underline-offset-2">Click to add a point.</span>
                    </button>
                  </li>
                </ul>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-center gap-2 rounded-[16px] border border-dashed border-white/[0.12] px-4 py-3 text-body-13 text-ink-muted">
          <span>+ Add new section</span>
          {([2, 3, 4] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => addSection(l)}
              className={`cursor-pointer rounded-[7px] border border-white/[0.1] px-2 py-0.5 text-[11px] font-[600] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink ${FOCUS}`}
            >
              H{l}
            </button>
          ))}
        </div>
      </div>

      <StepFooter
        left={
          <span className="flex items-center gap-1">
            {piece.research?.outlineDefault && (
              <button type="button" onClick={reset} className={`${BTN_QUIET} -ml-3`}>
                ↺ Reset outline to default
              </button>
            )}
            <button type="button" onClick={onRegenerate} disabled={busy} className={BTN_QUIET}>
              New plan
            </button>
          </span>
        }
      >
        <Link href="/app/content" className={`${BTN_QUIET} hidden sm:inline-flex`}>
          Back to list
        </Link>
        <button type="button" disabled={busy || outline.sections.length < 2} onClick={() => onWrite(outline)} className={`${BTN_PRIMARY} disabled:opacity-50`}>
          {busy ? "Starting…" : "✦ Let’s write"}
        </button>
      </StepFooter>
    </div>
  );
}
