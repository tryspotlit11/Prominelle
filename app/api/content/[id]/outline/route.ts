import { NextRequest, NextResponse, after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { runOutline } from "@/lib/content/run";
import { getPiece, updatePiece } from "@/lib/content/store";
import { MAX_BASELINES } from "@/lib/content/types";

/* Plan the outline.
   · From step 2 ("Create outline"): saves which pages to learn from, then
     reads terms/topics/entities from them and plans (after the response).
   · From the outline ("New plan"): a fresh plan from the same analysis. */
export const maxDuration = 300;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const id = (await params).id;
  const piece = await getPiece(id, user.id);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!piece.research) return NextResponse.json({ error: "Research is missing. Start a new piece." }, { status: 400 });
  if (piece.stage === "writing" || piece.stage === "researching" || piece.stage === "outlining") {
    return NextResponse.json({ error: "Still working on it." }, { status: 409 });
  }

  const b = (await req.json().catch(() => ({}))) as { selected?: unknown };
  let research = piece.research;
  const fromSources = piece.stage === "sources" || piece.stage === "failed";
  if (Array.isArray(b.selected)) {
    const pick = new Set(b.selected.filter((u): u is string => typeof u === "string").slice(0, MAX_BASELINES));
    if (pick.size === 0) return NextResponse.json({ error: "Pick at least one page to learn from." }, { status: 400 });
    research = { ...research, baselines: research.baselines.map((x) => ({ ...x, selected: pick.has(x.url) })) };
  }

  const saved = await updatePiece(id, user.id, { research, stage: "outlining", error: null });
  if (!saved) return NextResponse.json({ error: "Not found." }, { status: 404 });
  /* new pages picked = read them again; "New plan" reuses the analysis */
  after(() => runOutline(saved, { reanalyse: fromSources || Array.isArray(b.selected) }));
  return NextResponse.json({ piece: saved }, { status: 202 });
}
