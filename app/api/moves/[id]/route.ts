import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  MoveInputError,
  acceptMove,
  askNowMove,
  pollAskNowMove,
  chatMove,
  clearChat,
  dismissMove,
  editMove,
  listedMove,
  openMove,
  recheckMove,
  reopenMove,
  replyMove,
  startMove,
} from "@/lib/moves/actions";
import { returnAgentMessage, takeAgentMessage } from "@/lib/ai-usage";
import { sendMoveEmail } from "@/lib/moves/outreach";

/* Move actions are scoped to the signed-in owner.
   ask_now starts up to 6 ChatGPT asks in the background; ask_now_poll
   reads them (the page calls it every few seconds until they're back). */

export const maxDuration = 300;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* "Do it with AI": 40 messages an hour per person (one server instance) */
const chats = new Map<string, number[]>();
function chatAllowed(userId: string): boolean {
  const now = Date.now();
  const recent = (chats.get(userId) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 40) return false;
  recent.push(now);
  chats.set(userId, recent);
  return true;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Move not found" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as {
    action?: string; liveUrl?: unknown; reason?: unknown; to?: unknown; subject?: unknown; message?: unknown;
    editId?: unknown; accepted?: unknown; answer?: unknown; all?: unknown; text?: unknown; post?: unknown;
  } | null;
  const action = body?.action;
  if (action === "chat" && !chatAllowed(user.id)) return NextResponse.json({ error: "That's a lot of messages this hour. Try again later." }, { status: 429 });

  try {
    let move;
    switch (action) {
      case "send_email": move = await sendMoveEmail(id, user, body ?? {}); break;
      case "open":
      case "rewrite":
      case "find_email": move = await openMove(id, user.id, action); break;
      case "accept": move = await acceptMove(id, user.id); break;
      case "edit": move = await editMove(id, user.id, body ?? {}); break;
      case "reply": move = await replyMove(id, user.id, { text: body?.text, post: body?.post }); break;
      case "chat": {
        const allowance = await takeAgentMessage(user.id);
        if (!allowance.ok) return NextResponse.json({ error: allowance.message }, { status: 402 });
        try {
          move = await chatMove(id, user.id, body?.text);
        } catch (err) {
          await returnAgentMessage(user.id);
          throw err;
        }
        if (!move) await returnAgentMessage(user.id);
        break;
      }
      case "clear_chat": move = await clearChat(id, user.id); break;
      case "ask_now": move = await askNowMove(id, user.id); break;
      case "ask_now_poll": move = await pollAskNowMove(id, user.id); break;
      case "start": move = await startMove(id, user.id, body?.liveUrl); break;
      case "recheck": move = await recheckMove(id, user.id); break;
      case "listed": move = await listedMove(id, user.id); break;
      case "dismiss": move = await dismissMove(id, user.id, body?.reason); break;
      case "reopen": move = await reopenMove(id, user.id); break;
      default: return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    if (!move) return NextResponse.json({ error: "Move not found" }, { status: 404 });
    return NextResponse.json({ move });
  } catch (err) {
    if (err instanceof MoveInputError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[api/moves]", err);
    return NextResponse.json({ error: "That didn't work. Try again." }, { status: 500 });
  }
}
