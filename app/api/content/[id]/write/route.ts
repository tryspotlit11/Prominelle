import { NextRequest, NextResponse, after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cleanOutline } from "@/lib/content/ai";
import { runWrite } from "@/lib/content/run";
import { getPiece, updatePiece } from "@/lib/content/store";

/* "Write article": saves the outline as the person left it, then writes
   the page after the response (~1 min); the editor polls the stage. */
export const maxDuration = 300;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const id = (await params).id;
  const piece = await getPiece(id, user.id);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (piece.stage === "writing" || piece.stage === "researching") {
    return NextResponse.json({ error: "Still working on it." }, { status: 409 });
  }

  const b = (await req.json().catch(() => ({}))) as { outline?: unknown };
  let outline = piece.outline;
  if (b.outline && typeof b.outline === "object") {
    try {
      outline = cleanOutline(b.outline as Record<string, unknown>, piece.keyword);
    } catch {
      return NextResponse.json({ error: "The outline needs at least two sections." }, { status: 400 });
    }
  }
  if (!outline) return NextResponse.json({ error: "Make the outline first." }, { status: 400 });

  const saved = await updatePiece(id, user.id, { outline, title: outline.title, stage: "writing", error: null });
  if (!saved) return NextResponse.json({ error: "Not found." }, { status: 404 });
  after(() => runWrite(saved, outline!));
  return NextResponse.json({ piece: saved }, { status: 202 });
}
