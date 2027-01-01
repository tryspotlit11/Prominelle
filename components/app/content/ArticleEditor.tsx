"use client";

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BTN_PRIMARY, BTN_QUIET, FOCUS, formatDate } from "@/components/app/features/ui";
import type { BlockEdit, LinkEdit } from "@/lib/content/ai";
import { scoreContent } from "@/lib/content/checks";
import { articleHtml, joinBlocks, plainText, splitBlocks } from "@/lib/content/markdown";
import type { PageProof } from "@/lib/content/proof";
import type { TrackingState } from "@/lib/tracking";
import type { ContentMeta, ContentPiece, FaqItem } from "@/lib/content/types";
import AutoTextarea from "./AutoTextarea";
import { GeoPanel, OptimizationPanel, OutlinePanel, PublishPanel, type Review } from "./EditorPanels";
import Focus from "./Focus";
import ImageDialog from "./ImageDialog";
import type { RichEditorHandle } from "./RichEditor";

/* TipTap is ~150 kB: load it only when the article stage opens, not with the
   page shell. lazy() still passes `ref` through to the editor. */
const RichEditor = lazy(() => import("./RichEditor"));

/* The article (RadarKit's editor, full screen): the page as rich text on
   the left, and on the right what makes ChatGPT quote it: the content
   score against the pages it cites, Auto-Optimize and internal links
   (each change reviewed before it lands), GEO (facts, searches, questions,
   FAQ schema), the outline and meta, then Publish and the before/after.
   Everything saves as you type; every AI change keeps a version. */

type Panel = "optimize" | "geo" | "outline" | "publish";
type Save = "saved" | "saving" | "unsaved" | "error";

export default function ArticleEditor({ piece, setPiece, proof, tracking }: { piece: ContentPiece; setPiece: (p: ContentPiece) => void; proof: PageProof | null; tracking: TrackingState | null }) {
  const router = useRouter();
  const editor = useRef<RichEditorHandle>(null);
  const [md, setMd] = useState(piece.body ?? "");
  const [title, setTitle] = useState(piece.title ?? "");
  const [panel, setPanel] = useState<Panel>(piece.status === "published" || piece.settings.live ? "publish" : "optimize");
  const [review, setReview] = useState<Review>({ kind: "idle" });
  const [reviewBase, setReviewBase] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [save, setSave] = useState<Save>("saved");
  const [image, setImage] = useState(false);
  const [toast, setToast] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);

  /* ── saving: typing autosaves; AI edits save a named version ── */
  const saved = useRef(piece.body ?? "");
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = useCallback(
    async (data: Record<string, unknown>) => {
      const res = await fetch(`/api/content/${piece.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "Couldn't save.");
      return out.piece as ContentPiece;
    },
    [piece.id],
  );

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const body = pending.current;
    pending.current = null;
    if (body === null || body === saved.current) return true;
    setSave("saving");
    try {
      const next = await send({ body, autosave: true });
      saved.current = body;
      setPiece(next);
      setSave(pending.current === null ? "saved" : "unsaved");
      return true;
    } catch {
      pending.current = pending.current ?? body;
      setSave("error");
      return false;
    }
  }, [send, setPiece]);

  const onChange = (next: string) => {
    setMd(next);
    if (next === saved.current) return;
    pending.current = next;
    setSave("unsaved");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 1500);
  };

  /* leaving with unsaved typing: save, and warn if it can't */
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (pending.current === null) return;
      void flush();
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [flush]);
  useEffect(() => () => void flush(), [flush]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const ok = (text: string) => setToast({ tone: "ok", text });
  const bad = (err: unknown, fallback = "Couldn't do that. Try again.") => setToast({ tone: "bad", text: err instanceof Error && err.message ? err.message : fallback });

  /** put a body from the server (an AI edit, an undo) into the editor */
  const load = (p: ContentPiece) => {
    setPiece(p);
    const body = p.body ?? "";
    saved.current = body;
    pending.current = null;
    setSave("saved");
    setMd(body);
    editor.current?.setMarkdown(body);
    if (p.title) setTitle(p.title);
  };

  /** a body the editor made (applied suggestions): show, then save with a version */
  const commit = async (body: string, note: string) => {
    await flush();
    editor.current?.setMarkdown(body);
    setMd(body);
    setSave("saving");
    try {
      const next = await send({ body, note });
      saved.current = body;
      setPiece(next);
      setSave("saved");
      return true;
    } catch (err) {
      pending.current = body;
      setSave("error");
      bad(err);
      return false;
    }
  };

  const post = async <T,>(path: string, data: unknown): Promise<T> => {
    const res = await fetch(`/api/content/${piece.id}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || "Couldn't do that. Try again.");
    return out as T;
  };

  /* ── score ── */
  const scoreInput = { title, prompt: piece.prompt, format: piece.format, settings: piece.settings, research: piece.research };
  const score = useMemo(() => scoreContent({ ...scoreInput, body: md }), [md, title, piece.research, piece.format, piece.settings, piece.prompt]); // eslint-disable-line react-hooks/exhaustive-deps

  const applied = (r: Review, base: string): string | null => {
    const blocks = splitBlocks(base);
    if (r.kind === "optimize") {
      for (const e of r.edits) if (e.keep && blocks[e.i] === e.original) blocks[e.i] = e.suggested;
      return joinBlocks(blocks);
    }
    if (r.kind === "links") {
      for (const l of r.links) {
        if (!l.keep || !blocks[l.i]) continue;
        const at = blocks[l.i].indexOf(l.anchor);
        if (at >= 0) blocks[l.i] = `${blocks[l.i].slice(0, at)}[${l.anchor}](${l.url})${blocks[l.i].slice(at + l.anchor.length)}`;
      }
      return joinBlocks(blocks);
    }
    return null;
  };
  const projected = useMemo(() => {
    const next = applied(review, md);
    return next === null ? null : scoreContent({ ...scoreInput, body: next }).score;
  }, [review, md]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── AI ── */
  const optimize = async () => {
    setReview({ kind: "loading", what: "optimize" });
    setPanel("optimize");
    try {
      const base = md;
      const r = await post<{ edits: BlockEdit[] }>("suggest", { kind: "optimize", body: base });
      setReviewBase(base);
      setReview({ kind: "optimize", edits: r.edits.map((e) => ({ ...e, keep: true })) });
    } catch (err) {
      setReview({ kind: "idle" });
      bad(err);
    }
  };
  const links = async () => {
    setReview({ kind: "loading", what: "links" });
    setPanel("optimize");
    try {
      const base = md;
      const r = await post<{ links: LinkEdit[] }>("suggest", { kind: "links", body: base });
      setReviewBase(base);
      setReview({ kind: "links", links: r.links.map((l) => ({ ...l, keep: true })) });
    } catch (err) {
      setReview({ kind: "idle" });
      bad(err);
    }
  };
  const apply = async () => {
    const next = applied(review, md);
    if (next === null) return;
    const kind = review.kind;
    const changed = kind === "optimize" ? review.edits.filter((e) => e.keep).map((e) => e.i) : kind === "links" ? review.links.filter((l) => l.keep).map((l) => l.i) : [];
    const lost = md !== reviewBase;
    setBusy("apply");
    if (await commit(next, kind === "optimize" ? "Before Auto-Optimize" : "Before adding links")) {
      setReview({ kind: "idle" });
      ok(`${kind === "optimize" ? "Optimized" : "Links added"}.${lost ? " Blocks you edited meanwhile were left as they are." : ""} Undo is in Versions.`);
      if (changed.length) setTimeout(() => editor.current?.scrollToBlock(Math.min(...changed)), 80);
    }
    setBusy(null);
  };

  /** server-side edits read the saved body, so save first */
  const improve = async (label: string, data: Record<string, unknown>, done: string) => {
    setBusy(label);
    try {
      if (!(await flush())) throw new Error("Couldn't save your last edits. Check your connection.");
      const r = await post<{ piece: ContentPiece; note?: string }>("improve", data);
      load(r.piece);
      ok(r.note || done);
    } catch (err) {
      bad(err);
    } finally {
      setBusy(null);
    }
  };
  const fix = (ids?: string[]) => improve(ids?.length === 1 ? `fix-${ids[0]}` : "fix-all", { action: "fix", checks: ids }, "Fixed. Undo is in Versions.");
  const geoAdd = (action: "add-fact" | "add-faq" | "add-search", value: string) => improve(action, { action, instruction: value }, "Added. Undo is in Versions.");
  const selection = async (text: string, action: string, instruction?: string) => {
    const r = await post<{ text: string }>("suggest", { kind: "selection", text, action, instruction });
    return r.text;
  };

  const patchMeta = async (data: Record<string, unknown>, done: string) => {
    setBusy("meta");
    try {
      setPiece(await send(data));
      ok(done);
    } catch (err) {
      bad(err);
    } finally {
      setBusy(null);
    }
  };
  const saveTitle = () => {
    const t = title.trim();
    if (t && t !== piece.title) void patchMeta({ title: t }, "Title saved.");
  };
  const restore = async (i: number) => {
    setBusy("restore");
    try {
      await flush();
      load(await send({ restore: i }));
      ok("Restored. The version you left is in Versions too.");
    } catch (err) {
      bad(err);
    } finally {
      setBusy(null);
    }
  };

  /* ── export ── */
  const html = () => articleHtml(title, md, piece.faq, piece.meta?.description ?? "");
  const mdFile = () => `# ${title}\n\n${md}\n`;
  const copyRich = async () => {
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html()], { type: "text/html" }), "text/plain": new Blob([mdFile()], { type: "text/plain" }) })]);
      } else await navigator.clipboard.writeText(html());
      ok("Copied. Paste into WordPress, Webflow, Google Docs or Notion: headings, lists, tables, links and images come with it.");
    } catch {
      bad(null, "Your browser blocked copying. Use Download instead.");
    }
  };
  const copyText = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      ok(`${what} copied.`);
    } catch {
      bad(null, "Your browser blocked copying.");
    }
  };
  const download = (ext: "md" | "html" | "txt") => {
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const content =
      ext === "md"
        ? mdFile()
        : ext === "txt"
          ? `${title}\n\n${plainText(md)}\n`
          : `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${esc(piece.meta?.seoTitle || title)}</title><meta name="description" content="${esc(piece.meta?.description ?? "")}"></head><body>\n${html()}\n</body></html>\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: ext === "md" ? "text/markdown" : ext === "txt" ? "text/plain" : "text/html" }));
    a.download = `${piece.meta?.slug || "page"}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const rewrite = async () => {
    if (!window.confirm("Write the whole page again from the outline? The current text is kept in Versions.")) return;
    setBusy("rewrite");
    try {
      await flush();
      const r = await post<{ piece: ContentPiece }>("write", {});
      setPiece(r.piece);
      router.refresh();
    } catch (err) {
      bad(err);
      setBusy(null);
    }
  };
  const remove = async () => {
    if (!window.confirm("Delete this page? This can't be undone.")) return;
    pending.current = null;
    const res = await fetch(`/api/content/${piece.id}`, { method: "DELETE" });
    if (res.ok) router.push("/app/content");
    else bad(null, "Couldn't delete it. Try again.");
  };

  const optimizing = review.kind === "loading" || busy === "fix-all" || busy?.startsWith("add-") || busy === "apply" || busy === "simplify";
  const meta: ContentMeta = piece.meta ?? { seoTitle: title, slug: "", description: "" };

  return (
    <Focus
      wide
      crumb={<span className="text-ink">{title || piece.prompt}</span>}
      right={
        <div className="flex items-center gap-1.5">
          <SaveState state={save} onRetry={() => void flush()} />
          <Menu
            label="Versions"
            className="hidden sm:block"
            disabled={!piece.versions.length}
            items={piece.versions.slice(0, 12).map((v, i) => ({
              label: (
                <span className="flex w-full items-baseline justify-between gap-3">
                  <span className="truncate">{v.note}</span>
                  <span className="shrink-0 text-[11px] text-ink-faint">{ago(v.at)}</span>
                </span>
              ),
              onClick: () => restore(i),
            }))}
            hint="Bring back an earlier version. The current one is kept."
          />
          <Menu
            label="Export"
            className="hidden sm:block"
            items={[
              { label: "Copy for WordPress / Docs", onClick: copyRich },
              { label: "Copy as Markdown", onClick: () => copyText(mdFile(), "Markdown") },
              { label: "Download .html", onClick: () => download("html") },
              { label: "Download .md", onClick: () => download("md") },
              { label: "Download .txt", onClick: () => download("txt") },
            ]}
          />
          <Menu
            label="⋯"
            aria="More"
            items={[
              /* on a phone, Export and Versions live here */
              { label: "Copy for WordPress / Docs", onClick: copyRich, mobile: true },
              { label: "Download .html", onClick: () => download("html"), mobile: true },
              ...(piece.versions[0] ? [{ label: `Bring back: ${piece.versions[0].note}`, onClick: () => restore(0), mobile: true }] : []),
              { label: busy === "rewrite" ? "Writing…" : "Write again from the outline", onClick: rewrite },
              { label: "Delete page", onClick: remove, danger: true },
            ]}
          />
          <button
            type="button"
            onClick={() => setPanel("publish")}
            className={`${piece.settings.verifiedLiveAt ? "inline-flex items-center border border-white/[0.12] text-ink" : BTN_PRIMARY} ml-1 !min-h-8 rounded-[9px] px-3 text-[12px] font-[600] ${FOCUS}`}
          >
            {piece.settings.verifiedLiveAt ? "● Live" : piece.status === "published" ? "Verify link" : piece.settings.live ? "Check it" : "Publish"}
          </button>
        </div>
      }
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
        {/* ── the page ── */}
        <div className="min-w-0">
          <div className={`relative mx-auto max-w-[52rem] ${optimizing ? "rk-scan" : ""}`}>
            <style>{SCAN}</style>
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted sm:pl-12">
              <span>
                For <span className="text-ink-secondary">“{piece.prompt}”</span>
              </span>
              {piece.mode === "optimize" && piece.settings.sourceUrl && (
                <a href={piece.settings.sourceUrl} target="_blank" rel="noopener noreferrer" className="truncate hover:text-ink">
                  ↗ {piece.settings.sourceUrl.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>
            <div className="relative sm:pl-12">
              <span aria-hidden className="absolute left-[0.15rem] top-3 hidden w-[1.7rem] rounded-[5px] border border-spot/30 bg-white/[0.02] text-center text-[9.5px] font-[600] leading-[1.6] text-spot sm:block">
                h1
              </span>
              <AutoTextarea
                value={title}
                onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
                onBlur={saveTitle}
                aria-label="Page title (H1)"
                className="w-full rounded-[8px] border border-transparent bg-transparent text-[28px] leading-tight font-[600] tracking-[-0.02em] text-ink hover:border-white/[0.06] focus:border-accent/30 focus:outline-none sm:text-[34px]"
              />
            </div>
            <div className="mt-4">
              <Suspense fallback={<div className="min-h-[60vh] animate-pulse" />}>
                <RichEditor
                  ref={editor}
                  initialMd={piece.body ?? ""}
                  onChange={onChange}
                  onImprove={selection}
                  onImage={() => setImage(true)}
                />
              </Suspense>
            </div>
            {optimizing && (
              <div aria-live="polite" className="pointer-events-none sticky bottom-24 z-10 mx-auto mt-4 w-fit rounded-full border border-spot/30 bg-[#16140f]/95 px-4 py-2 text-[12px] text-spot shadow-2xl backdrop-blur">
                ✦ {review.kind === "loading" ? (review.what === "optimize" ? "Reading the page against the pages ChatGPT cites…" : "Finding phrases to link…") : "Rewriting… (about 30 s)"}
              </div>
            )}
          </div>
        </div>

        {/* ── the panel ── */}
        <aside className="min-w-0 xl:sticky xl:top-0 xl:max-h-[calc(100vh-5rem)] xl:self-start xl:overflow-y-auto xl:pb-24 [scrollbar-width:thin]">
          <div role="tablist" aria-label="Page tools" className="sticky top-0 z-10 mb-3 grid grid-cols-4 gap-1 rounded-[12px] border border-white/[0.08] bg-[rgb(14_14_15/0.94)] p-1 backdrop-blur-md">
            {(
              [
                ["optimize", "Optimize"],
                ["geo", "GEO"],
                ["outline", "Outline"],
                ["publish", piece.status === "published" ? "Results" : "Publish"],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={panel === t}
                onClick={() => setPanel(t)}
                className={`min-h-8 cursor-pointer rounded-[9px] text-[12px] font-[550] transition-colors ${FOCUS} ${panel === t ? "bg-white/[0.09] text-ink" : "text-ink-muted hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {panel === "optimize" && (
            <OptimizationPanel
              score={score}
              projected={projected}
              research={piece.research}
              review={review}
              setReview={setReview}
              busy={busy}
              onOptimize={optimize}
              onLinks={links}
              onApply={apply}
              onView={(i) => editor.current?.scrollToBlock(i)}
              onFix={fix}
              onCopy={copyRich}
              onDownload={() => download("html")}
              onSimplify={() => improve("simplify", { action: "simplify" }, "Made simpler. Undo is in Versions.")}
            />
          )}
          {panel === "geo" && (
            <GeoPanel research={piece.research} md={md} faq={piece.faq} busy={busy} onAdd={geoAdd} onSaveFaq={(faq: FaqItem[]) => patchMeta({ faq }, "FAQ schema saved.")} onCopy={copyText} />
          )}
          {panel === "outline" && (
            <OutlinePanel md={md} score={score} meta={meta} research={piece.research} domain={piece.domain} busy={busy} onSaveMeta={(m) => patchMeta({ meta: m }, "Meta saved.")} onCopy={copyText} />
          )}
          {panel === "publish" && (
            <PublishPanel
              piece={piece}
              proof={proof}
              tracking={tracking}
              busy={busy}
              onCopyPage={copyRich}
              onCopyPrBrief={(piece.domain === "prominelle.com" || piece.domain === "tryspotlit.com") && piece.mode === "write" ? () => void copyText(
                "Create a reviewed GitHub pull request in tryspotlit11/Spotlit for the draft below. Use the existing lib/guides and /blog pattern, verify vendor facts and prices, and return the expected public URL.\n\n" + mdFile(),
                "GitHub PR brief",
              ) : undefined}
              onPublish={async (url) => {
                await flush();
                await patchMeta({ status: "published", publishedUrl: url }, "Page verified. Tracking started.");
                router.refresh();
              }}
              onUnpublish={() => patchMeta({ status: "draft" }, "Back to draft.")}
              onFlush={flush}
              onPiece={(p) => {
                /* publishing never rewrites the text: only its state changes */
                setPiece(p);
                ok(p.settings.verifiedLiveAt ? "It's live and checked. Measuring started." : p.settings.live ? "Published. Our check runs again when you press Check again." : "Back to a draft on your site.");
                router.refresh();
              }}
            />
          )}
        </aside>
      </div>

      {image && (
        <ImageDialog
          pieceId={piece.id}
          query={piece.keyword || piece.prompt}
          title={title}
          onClose={() => setImage(false)}
          onPick={(img) => {
            editor.current?.insertImage(img);
            ok(img.title ? "Image added, with its credit as the caption." : "Image added.");
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 left-1/2 z-[80] max-w-[90vw] -translate-x-1/2 rounded-[12px] border px-4 py-3 text-body-13 shadow-2xl ${
            toast.tone === "ok" ? "border-white/[0.12] bg-[rgb(22_22_24)] text-ink" : "border-danger/40 bg-[rgb(30_16_16)] text-danger"
          }`}
        >
          {toast.text}
        </div>
      )}
    </Focus>
  );
}

/* a gold line sweeps the page while AI reads it */
const SCAN = `
.rk-scan .rk-doc .ProseMirror { opacity: .55; transition: opacity .4s; }
.rk-scan::after { content: ""; position: absolute; left: 0; right: 0; height: 120px; top: 0; pointer-events: none;
  background: linear-gradient(180deg, transparent, rgb(236 208 140 / .07) 60%, rgb(236 208 140 / .5) 99%, transparent);
  animation: rk-sweep 2.8s cubic-bezier(.45,0,.55,1) infinite; }
@keyframes rk-sweep { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(min(80vh, 900px)); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .rk-scan::after { animation: none; opacity: 0; } }
`;

function ago(iso: string): string {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`;
  return formatDate(iso);
}

function SaveState({ state, onRetry }: { state: Save; onRetry: () => void }) {
  if (state === "error")
    return (
      <button type="button" onClick={onRetry} className={`mr-1 rounded px-1 text-[12px] text-danger ${FOCUS}`}>
        Not saved · retry
      </button>
    );
  return (
    <span aria-live="polite" className="mr-1 hidden text-[12px] text-ink-faint sm:inline">
      {state === "saving" ? "Saving…" : state === "unsaved" ? "Editing…" : "✓ Saved"}
    </span>
  );
}

function Menu({
  label,
  aria,
  items,
  hint,
  disabled,
  className = "",
}: {
  label: string;
  aria?: string;
  /** mobile: only in the phone layout (where Export and Versions fold in) */
  items: { label: ReactNode; onClick: () => void; danger?: boolean; mobile?: boolean }[];
  hint?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={aria}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`${BTN_QUIET} !min-h-8 !px-2.5 text-[12px] disabled:opacity-40`}
      >
        {label}
        {!aria && <span className="ml-1 text-ink-faint">▾</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-1.5 w-72 max-w-[calc(100vw-2rem)] rounded-[12px] border border-white/[0.1] bg-[#171717] p-1 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)]">
          {hint && <p className="px-3 pb-1 pt-2 text-[11px] text-ink-faint">{hint}</p>}
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className={`${it.mobile ? "flex sm:hidden" : "flex"} w-full cursor-pointer items-center rounded-[8px] px-3 py-2 text-left text-body-13 transition-colors hover:bg-white/[0.06] ${FOCUS} ${it.danger ? "text-danger" : "text-ink-secondary hover:text-ink"}`}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
