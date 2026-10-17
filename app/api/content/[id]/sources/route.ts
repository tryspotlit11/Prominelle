import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readPage } from "@/lib/content/pages";
import { toBaseline } from "@/lib/content/research";
import { getPiece, updatePiece } from "@/lib/content/store";
import { MAX_BASELINES } from "@/lib/content/types";
import { BlockedHostError } from "@/lib/net-guard";
import { rateLimit } from "@/lib/rate-limit";

/* Step 2 · Custom: add a page of your own to learn from (a competitor's
   article you rate, an industry guide). Read now, so it shows with its
   real words, type and headings like the rest. */
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const gate = rateLimit(`content-source:${user.id}`, 30, 10 * 60 * 1000);
  if (!gate.ok) return NextResponse.json({ error: "Too many pages added. Wait a few minutes." }, { status: 429 });

  const id = (await params).id;
  const piece = await getPiece(id, user.id);
  if (!piece?.research) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (piece.stage !== "sources") return NextResponse.json({ error: "Pages can be added before the outline is made." }, { status: 409 });

  const b = (await req.json().catch(() => ({}))) as { url?: unknown };
  const raw = typeof b.url === "string" ? b.url.trim() : "";
  let url = "";
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).toString();
  } catch {
    return NextResponse.json({ error: "That doesn't look like a web address." }, { status: 400 });
  }
  if (piece.research.baselines.some((x) => x.url === url)) {
    return NextResponse.json({ error: "That page is already in the list." }, { status: 409 });
  }

  let page;
  try {
    page = await readPage(url, { timeoutMs: 12_000 });
  } catch (err) {
    if (err instanceof BlockedHostError) return NextResponse.json({ error: "That address can't be reached." }, { status: 400 });
    page = null;
  }
  if (!page) {
    return NextResponse.json({ error: "We couldn't read that page. It may block bots or need a login." }, { status: 422 });
  }
  const added = toBaseline(page, 0, "custom");
  const selectedNow = piece.research.baselines.filter((x) => x.selected).length;
  added.selected = selectedNow < MAX_BASELINES;
  const next = await updatePiece(id, user.id, {
    research: { ...piece.research, baselines: [added, ...piece.research.baselines] },
  });
  return NextResponse.json({ piece: next });
}
