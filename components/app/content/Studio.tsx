"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BTN_PRIMARY, BTN_QUIET } from "@/components/app/features/ui";
import type { PageProof } from "@/lib/content/proof";
import type { TrackingState } from "@/lib/tracking";
import { FORMAT_LABEL, type ContentPiece, type Outline } from "@/lib/content/types";
import ArticleEditor from "./ArticleEditor";
import ContentStage from "./ContentStage";
import Focus from "./Focus";
import OutlineEditor from "./OutlineEditor";
import Progress from "./Progress";
import SourcesStep from "./SourcesStep";

/* One content piece, start to finish, full screen:
     researching → Progress   (reading what ChatGPT cites)
     sources     → SourcesStep (step 2: the pages to learn from)
     outlining   → Progress
     outline     → OutlineEditor (step 3)
     writing     → Progress
     ready       → ArticleEditor
   Slow steps run on the server; this page checks every few seconds. */
export default function Studio({ initial, proof, sites = [], tracking = null }: { initial: ContentPiece; proof: PageProof | null; sites?: string[]; tracking?: TrackingState | null }) {
  const [piece, setPiece] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initial.stage !== "failed" ? initial.error : null);
  /* when the current slow step started, as this page saw it */
  const since = useRef<{ stage: string; at: string }>({
    stage: initial.stage,
    at: initial.stage === "researching" ? initial.createdAt : initial.updatedAt,
  });
  if (since.current.stage !== piece.stage) since.current = { stage: piece.stage, at: new Date().toISOString() };

  const working = piece.stage === "researching" || piece.stage === "outlining" || piece.stage === "writing";
  useEffect(() => {
    if (!working) return;
    let alive = true;
    const t = setInterval(async () => {
      const res = await fetch(`/api/content/${piece.id}`, { cache: "no-store" }).catch(() => null);
      if (!alive || !res?.ok) return;
      const data = (await res.json().catch(() => null)) as { piece?: ContentPiece } | null;
      if (data?.piece && alive) {
        setPiece(data.piece);
        if (data.piece.error && data.piece.stage !== "failed") setError(data.piece.error);
      }
    }, 2500);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [working, piece.id]);

  const post = async (path: string, body: unknown) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/content/${piece.id}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't start. Try again.");
      if (data.piece) setPiece(data.piece as ContentPiece);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const write = (outline: Outline) => post("write", { outline });
  const plan = (selected?: string[]) => post("outline", selected ? { selected } : {});

  if (piece.stage === "ready" && piece.body) return <ArticleEditor piece={piece} setPiece={setPiece} proof={proof} tracking={tracking} />;

  const r = piece.research;
  const cited = r?.baselines.filter((b) => b.selected).map((b) => b.domain) ?? [];
  const orbit = [...new Set([...cited, ...(r?.baselines.map((b) => b.domain) ?? []), ...sites])].slice(0, 8);
  const crumb = (
    <>
      <span className="text-ink">{piece.mode === "optimize" ? "Improve a page" : FORMAT_LABEL[piece.format]}</span>
      <span className="text-ink-faint"> · “{piece.prompt}”</span>
    </>
  );
  const stageProps = { format: piece.format, title: piece.outline?.title || piece.title || piece.prompt, domain: piece.domain, sites: orbit, rivals: r?.rivalsNamed ?? [] };
  const alert = error && (
    <p role="alert" className="mb-5 rounded-[12px] border border-danger/30 bg-danger/[0.06] px-4 py-3 text-body-13 text-danger">
      {piece.stage === "sources" && /\bJSON\b|Unexpected end of input/i.test(error)
        ? "We couldn’t create the outline. Your selected pages are saved. Try Create outline again."
        : error}
    </p>
  );

  if (working) {
    const stage = piece.stage as "researching" | "outlining" | "writing";
    return (
      <Focus
        crumb={crumb}
        steps={stage === "writing" || piece.settings.auto ? undefined : { at: stage === "researching" ? 2 : 3, total: 3, label: stage === "researching" ? "Sources" : "Outline" }}
        stage={<ContentStage scene={stage === "researching" ? "research" : stage === "outlining" ? "outline" : "writing"} {...stageProps} />}
      >
        {alert}
        <Progress stage={stage} startedAt={since.current.at} auto={Boolean(piece.settings.auto)} />
      </Focus>
    );
  }

  if (piece.stage === "sources" && r) {
    return (
      <Focus crumb={crumb} steps={{ at: 2, total: 3, label: "Pick sources" }}>
        {alert}
        <SourcesStep piece={piece} busy={busy} onCreate={(selected) => plan(selected)} onPiece={setPiece} />
      </Focus>
    );
  }

  if (piece.stage === "outline" && piece.outline) {
    return (
      <Focus crumb={crumb} steps={{ at: 3, total: 3, label: "Outline" }}>
        {alert}
        <OutlineEditor piece={piece} busy={busy} onWrite={write} onRegenerate={() => plan()} />
      </Focus>
    );
  }

  /* failed (or a state with nothing to show) */
  return (
    <Focus crumb={crumb} stage={<ContentStage scene="research" {...stageProps} />}>
      <div className="flex flex-col items-start gap-4 pt-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-[13px] border border-danger/30 bg-danger/[0.06] text-danger" aria-hidden>
          !
        </span>
        <div>
          <h1 className="text-[24px] leading-tight font-[600] text-ink">This one didn’t finish</h1>
          <p className="mt-2 max-w-[34rem] text-body-15 text-ink-muted">{piece.error || error || "Something went wrong."} Nothing was charged twice.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {r ? (
            <button type="button" onClick={() => plan()} disabled={busy} className={BTN_PRIMARY}>
              {busy ? "Starting…" : "Try again"}
            </button>
          ) : (
            <Link href={`/app/content/new${piece.promptKey ? `?prompt=${encodeURIComponent(piece.promptKey)}` : ""}`} className={BTN_PRIMARY}>
              Start again
            </Link>
          )}
          <Link href="/app/content" className={BTN_QUIET}>
            Back to list
          </Link>
        </div>
      </div>
    </Focus>
  );
}
