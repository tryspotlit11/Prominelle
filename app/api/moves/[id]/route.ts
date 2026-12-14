import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { MoveInputError, dismissMove, openMove, recheckMove, reopenMove, startMove } from "@/lib/moves/actions";
import { sendMoveEmail } from "@/lib/moves/outreach";

/* Move actions are scoped to the signed-in owner. */

export const maxDuration = 60;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Move not found" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as {
    action?: string; liveUrl?: unknown; reason?: unknown; to?: unknown; subject?: unknown; message?: unknown;
  } | null;

  try {
    const move =
      body?.action === "send_email"
        ? await sendMoveEmail(id, user, body)
        : body?.action === "open" || body?.action === "rewrite" || body?.action === "find_email"
          ? await openMove(id, user.id, body.action)
          : body?.action === "start"
            ? await startMove(id, user.id, body.liveUrl)
            : body?.action === "recheck"
              ? await recheckMove(id, user.id)
              : body?.action === "dismiss"
                ? await dismissMove(id, user.id, body.reason)
                : body?.action === "reopen"
                  ? await reopenMove(id, user.id)
                  : undefined;
    if (move === undefined) return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    if (!move) return NextResponse.json({ error: "Move not found" }, { status: 404 });
    return NextResponse.json({ move });
  } catch (err) {
    if (err instanceof MoveInputError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[api/moves]", err);
    return NextResponse.json({ error: "That didn't work. Try again." }, { status: 500 });
  }
}
