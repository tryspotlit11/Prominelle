import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { articleOf } from "@/lib/content/golive";
import { getPiece, updatePiece } from "@/lib/content/store";
import { PublishError, sendDraft } from "@/lib/publish";

/* POST { pieceId, connectionId } → { editUrl, url, label }
   Sends a finished article to the founder's CMS as a draft. */

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { pieceId?: unknown; connectionId?: unknown } | null;
  if (typeof b?.pieceId !== "string" || typeof b?.connectionId !== "string") return NextResponse.json({ error: "Missing article or connection." }, { status: 400 });
  const piece = await getPiece(b.pieceId, user.id);
  if (!piece) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  if (piece.stage !== "ready" || !piece.body) return NextResponse.json({ error: "Finish the draft first." }, { status: 400 });
  try {
    const sent = await sendDraft(user.id, b.connectionId, articleOf(piece));
    await updatePiece(piece.id, user.id, {
      settings: { ...piece.settings, sentTo: { label: sent.label, kind: sent.kind, editUrl: sent.editUrl, at: new Date().toISOString(), connectionId: b.connectionId, postId: sent.postId, modified: sent.modified } },
    }).catch(() => null);
    return NextResponse.json(sent);
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish] send failed:", err);
    return NextResponse.json({ error: "Couldn't send it. Try again." }, { status: 500 });
  }
}
