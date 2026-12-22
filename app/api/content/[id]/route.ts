import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cleanOutline } from "@/lib/content/ai";
import { extractFaq } from "@/lib/content/markdown";
import { findPublicationMove, PublicationError, verifyPublishedArticle } from "@/lib/content/publication";
import { MoveInputError, startMove } from "@/lib/moves/actions";
import { findClient } from "@/lib/clients";
import { trackQuestions } from "@/lib/tracking";
import { listConnections } from "@/lib/publish";
import { deletePiece, getPiece, updatePiece } from "@/lib/content/store";
import type { ContentMeta, FaqItem } from "@/lib/content/types";

/* One content piece: read (the editor polls this while a step runs),
   save edits, publish, undo to an earlier version, delete. */

export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

async function owner() {
  const user = await getCurrentUser();
  return user?.id ?? null;
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const uid = await owner();
  if (!uid) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const piece = await getPiece((await params).id, uid);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  /* a background step that died (restart, timeout) must not spin forever:
     after 6 minutes, step back so the person can try again */
  const working = piece.stage === "researching" || piece.stage === "outlining" || piece.stage === "writing";
  if (working && Date.now() - Date.parse(piece.updatedAt) > 6 * 60_000) {
    const stage =
      piece.stage === "writing"
        ? piece.body
          ? "ready"
          : "outline"
        : piece.stage === "outlining"
          ? piece.outline
            ? "outline"
            : "sources"
          : "failed";
    const next = await updatePiece(piece.id, uid, { stage, error: "That took too long and stopped. Please try again." });
    return NextResponse.json({ piece: next ?? piece });
  }
  return NextResponse.json({ piece });
}

const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : undefined);

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const uid = await owner();
  if (!uid) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const id = (await params).id;
  const piece = await getPiece(id, uid);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  /* undo: bring back an earlier version (the current one is kept too) */
  if (typeof b.restore === "number") {
    const v = piece.versions[b.restore];
    if (!v) return NextResponse.json({ error: "That version is gone." }, { status: 404 });
    const next = await updatePiece(id, uid, { body: v.body, title: v.title || piece.title, faq: extractFaq(v.body) }, { note: "Before undo", previous: piece });
    return NextResponse.json({ piece: next });
  }

  const patch: Parameters<typeof updatePiece>[2] = {};
  const title = str(b.title, 160);
  if (title !== undefined) patch.title = title.trim() || piece.title;
  const body = str(b.body, 120_000);
  if (body !== undefined) {
    patch.body = body;
    /* the FAQ schema follows the page's FAQ section, but an edited schema
       (GEO tab) stays until that section itself changes */
    const faq = extractFaq(body);
    if (JSON.stringify(faq) !== JSON.stringify(extractFaq(piece.body ?? ""))) patch.faq = faq;
  }
  if (b.meta && typeof b.meta === "object") {
    const m = b.meta as Partial<ContentMeta>;
    patch.meta = {
      seoTitle: str(m.seoTitle, 120)?.trim() ?? piece.meta?.seoTitle ?? "",
      slug: (str(m.slug, 100) ?? piece.meta?.slug ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""),
      description: str(m.description, 300)?.trim() ?? piece.meta?.description ?? "",
    };
  }
  if (Array.isArray(b.faq)) {
    patch.faq = (b.faq as FaqItem[])
      .map((f) => ({ q: String(f?.q ?? "").slice(0, 300).trim(), a: String(f?.a ?? "").slice(0, 1500).trim() }))
      .filter((f) => f.q && f.a)
      .slice(0, 12);
  }
  if (b.outline && typeof b.outline === "object" && piece.stage === "outline") {
    try {
      patch.outline = cleanOutline(b.outline as Record<string, unknown>, piece.keyword);
      patch.title = patch.outline.title;
    } catch {
      return NextResponse.json({ error: "The outline needs at least two sections." }, { status: 400 });
    }
  }
  if (b.status === "published" || b.status === "draft") {
    if (b.status === "published") {
      if (piece.stage !== "ready" || !piece.body) return NextResponse.json({ error: "Finish the draft first." }, { status: 400 });
      try {
        const extraHosts = (await listConnections(uid).catch(() => []))
          .filter((c) => c.kind !== "webhook")
          .map((c) => new URL(c.siteUrl).hostname.replace(/^www\./, ""));
        const article = await verifyPublishedArticle(str(b.publishedUrl, 500), piece.domain, patch.title ?? piece.title, { linkedin: piece.format === "linkedin", extraHosts });
        const move = await findPublicationMove(piece);
        const started = move ? await startMove(move.id, uid, article.url, article) : null;
        if (move && !started) return NextResponse.json({ error: "The linked move is no longer available." }, { status: 409 });
        const samePage = piece.status === "published" && piece.publishedUrl === article.url && piece.settings.verifiedLiveAt;
        patch.status = "published";
        patch.publishedUrl = article.url;
        patch.publishedAt = samePage ? piece.publishedAt ?? article.checkedAt : started?.startedAt ?? article.checkedAt;
        patch.settings = { ...piece.settings, moveId: started?.id, verifiedLiveAt: article.checkedAt };
        /* the page's own question joins the next scans, or it never gets a result */
        const client = await findClient(uid, piece.domain).catch(() => null);
        if (client) await trackQuestions(client, [{ question: piece.prompt }]).catch((err) => console.error("[content] track", err));
      } catch (err) {
        if (err instanceof PublicationError || err instanceof MoveInputError) {
          return NextResponse.json({ error: err.message }, { status: 400 });
        }
        throw err;
      }
    } else {
      patch.status = "draft";
      patch.publishedAt = null;
      patch.settings = { ...piece.settings, verifiedLiveAt: undefined };
    }
  }

  /* a manual body edit keeps the previous body as a version; typing
     (autosave) makes one version per 15 minutes, not one per pause */
  const note = str(b.note, 60) || "Your edit";
  const last = piece.versions[0];
  const typingAgain = b.autosave === true && last?.note === "Before your edits" && Date.now() - Date.parse(last.at) < 15 * 60_000;
  const versioned =
    body !== undefined && piece.body && body !== piece.body && !typingAgain
      ? { note: b.autosave === true ? "Before your edits" : note, previous: piece }
      : undefined;
  const next = await updatePiece(id, uid, patch, versioned);
  return NextResponse.json({ piece: next });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const uid = await owner();
  if (!uid) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  await deletePiece((await params).id, uid);
  return NextResponse.json({ ok: true });
}
