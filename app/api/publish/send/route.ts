import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { articleHtml } from "@/lib/content/markdown";
import { getPiece, updatePiece } from "@/lib/content/store";
import { PublishError, sendDraft } from "@/lib/publish";

/* POST { pieceId, connectionId } → { editUrl, url, label }
   Sends a finished article to the founder's CMS as a draft. */

export const maxDuration = 30;

const slugify = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "article";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { pieceId?: unknown; connectionId?: unknown } | null;
  if (typeof b?.pieceId !== "string" || typeof b?.connectionId !== "string") return NextResponse.json({ error: "Missing article or connection." }, { status: 400 });
  const piece = await getPiece(b.pieceId, user.id);
  if (!piece) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  if (piece.stage !== "ready" || !piece.body) return NextResponse.json({ error: "Finish the draft first." }, { status: 400 });
  const title = piece.title || piece.prompt;
  const description = piece.meta?.description ?? "";
  try {
    const sent = await sendDraft(user.id, b.connectionId, {
      title,
      slug: piece.meta?.slug || slugify(title),
      /* the CMS shows its own title, so the body starts after the H1 */
      html: articleHtml(title, piece.body, piece.faq, "").replace(/^<h1>[\s\S]*?<\/h1>\s*/, ""),
      markdown: piece.body,
      description,
      question: piece.prompt,
    });
    await updatePiece(piece.id, user.id, {
      settings: { ...piece.settings, sentTo: { label: sent.label, kind: sent.kind, editUrl: sent.editUrl, at: new Date().toISOString() } },
    }).catch(() => null);
    return NextResponse.json(sent);
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish] send failed:", err);
    return NextResponse.json({ error: "Couldn't send it. Try again." }, { status: 500 });
  }
}
