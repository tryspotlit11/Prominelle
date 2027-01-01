import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { articleOf, canUndo, goLive, rewindMove, unfilled } from "@/lib/content/golive";
import { PublicationError } from "@/lib/content/publication";
import { getPiece, updatePiece } from "@/lib/content/store";
import type { ContentPiece } from "@/lib/content/types";
import { MoveInputError } from "@/lib/moves/actions";
import { PublishError, publishPost, sendDraft, unpublishPost } from "@/lib/publish";

/* Approve and publish (31 Dec). Only after the founder turned publishing on
   for that site AND pressed Publish on this page; nothing calls this alone.
   POST   { pieceId, connectionId } → { piece, verified, note?, problem? }
   DELETE { pieceId }               → { piece }   back to a draft, 30 days */

export const maxDuration = 60;

const running = new Set<string>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function load(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return { fail: bad("Not signed in", 401) };
  const b = (await req.json().catch(() => null)) as { pieceId?: unknown; connectionId?: unknown } | null;
  const piece = typeof b?.pieceId === "string" ? await getPiece(b.pieceId, user.id).catch(() => null) : null;
  if (!piece) return { fail: bad("Article not found.", 404) };
  return { uid: user.id, piece, connectionId: typeof b?.connectionId === "string" ? b.connectionId : null };
}

function explain(err: unknown, fallback: string) {
  if (err instanceof PublishError) return bad(err.message);
  console.error("[publish] live:", err);
  return bad(fallback, 500);
}

export async function POST(req: NextRequest) {
  const r = await load(req);
  if (r.fail) return r.fail;
  const { uid, connectionId } = r;
  let piece: ContentPiece = r.piece;
  if (!connectionId) return bad("Pick where to publish.");
  if (piece.stage !== "ready" || !piece.body) return bad("Finish the draft first.");
  if (piece.format === "linkedin") return bad("LinkedIn articles are posted from your own profile.");
  if (piece.mode === "optimize") return bad("This improves a page you already have. Publishing it here would make a second copy, so update that page instead.");
  if (piece.settings.verifiedLiveAt) return bad("This page is already live.");
  const gap = unfilled(piece);
  if (gap) return bad(`Fill in ${gap} first. Only you know this.`);
  if (running.has(piece.id)) return bad("Already publishing this page. Give it a few seconds.", 409);
  running.add(piece.id);
  try {
    const article = articleOf(piece);
    /* the post is saved before it goes public, so a retry can never make a second one */
    const draft = async () => {
      const sent = await sendDraft(uid, connectionId, article);
      if (!sent.postId) throw new PublishError("Your site didn't confirm the draft. Look in WordPress before trying again.");
      const saved = await updatePiece(piece.id, uid, { settings: { ...piece.settings, sentTo: { label: sent.label, kind: sent.kind, editUrl: sent.editUrl, at: new Date().toISOString(), connectionId, postId: sent.postId, modified: sent.modified } } });
      if (!saved) throw new PublishError("This page was deleted meanwhile.");
      piece = saved;
    };
    if (piece.settings.sentTo?.connectionId !== connectionId || !piece.settings.sentTo.postId) await draft();
    let live = await publishPost(uid, connectionId, piece.settings.sentTo!.postId!, article, piece.settings.sentTo!.modified);
    if (!live) {
      /* they deleted the draft in WordPress: send it again, once */
      await draft();
      live = await publishPost(uid, connectionId, piece.settings.sentTo!.postId!, article, piece.settings.sentTo!.modified);
    }
    if (!live) throw new PublishError("The draft disappeared from your site. Try again.");

    const at = new Date().toISOString();
    piece =
      (await updatePiece(piece.id, uid, {
        publishedUrl: live.url,
        settings: { ...piece.settings, sentTo: { ...piece.settings.sentTo!, modified: live.modified }, live: { connectionId, postId: live.postId, label: live.label, url: live.url, at } },
      })) ?? piece;
    const note = live.kept ? "Published with the changes you made in WordPress." : undefined;

    /* it is public now; caches can need a moment before the page answers */
    let problem = "";
    for (const wait of [0, 3000, 6000]) {
      if (wait) await sleep(wait);
      try {
        const done = await goLive(piece, uid, live.url, live.title);
        return NextResponse.json({ piece: (await updatePiece(piece.id, uid, done)) ?? piece, verified: true, note });
      } catch (err) {
        if (!(err instanceof PublicationError || err instanceof MoveInputError)) throw err;
        problem = err.message;
        if (err instanceof MoveInputError) break;
      }
    }
    return NextResponse.json({ piece, verified: false, note, problem });
  } catch (err) {
    return explain(err, "Something stopped halfway. Reload this page to see if it went live before trying again.");
  } finally {
    running.delete(piece.id);
  }
}

export async function DELETE(req: NextRequest) {
  const r = await load(req);
  if (r.fail) return r.fail;
  const { uid, piece } = r;
  const live = piece.settings.live;
  if (!live) return bad("This page wasn't published from here. Change it on your site.");
  if (!canUndo(piece.settings)) return bad("Undo closes after 30 days. Change it in WordPress instead.");
  if (running.has(piece.id)) return bad("Still working on this page. Give it a few seconds.", 409);
  running.add(piece.id);
  try {
    const modified = await unpublishPost(uid, live.connectionId, live.postId);
    await rewindMove(piece, uid);
    const next = await updatePiece(piece.id, uid, {
      status: "draft",
      publishedAt: null,
      publishedUrl: null,
      settings: { ...piece.settings, live: undefined, verifiedLiveAt: undefined, sentTo: modified && piece.settings.sentTo ? { ...piece.settings.sentTo, modified } : undefined },
    });
    return NextResponse.json({ piece: next ?? piece });
  } catch (err) {
    return explain(err, "Couldn't undo it. Set the post back to draft in WordPress.");
  } finally {
    running.delete(piece.id);
  }
}
