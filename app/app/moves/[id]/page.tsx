import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import MoveFocus from "@/components/app/moves/MoveFocus";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { findMovePiece } from "@/lib/content/store";
import { outreachPage } from "@/lib/moves/contact";
import { ladderFor } from "@/lib/moves/ladder";
import { outreachSender } from "@/lib/moves/outreach";
import { getMove } from "@/lib/moves/store";
import { loadBrandContext } from "@/lib/moves/sync";

export const metadata: Metadata = { title: "Move" };
export const maxDuration = 60;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* One move: Why → Do it → Done, then its receipt (components/app/moves/MoveFocus.tsx). */
export default async function MovePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  if (!user) redirect(`/auth/sign-in?next=/app/moves/${id}`);
  if (!UUID_RE.test(id)) notFound();
  const move = await getMove(id, user.id);
  if (!move) notFound();
  const target = move.evidence.targets[0]?.key;
  const legacyKey = target && move.key === "page:" + target ? target : undefined;
  const [client, contentId] = await Promise.all([
    findClient(user.id, move.domain).catch(() => null),
    move.type === "answer_page" ? findMovePiece(user.id, move.domain, id, legacyKey) : undefined,
  ]);
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || move.domain;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const ladder = ctx ? ladderFor(move, ctx.model) : [];
  const external = Boolean(outreachPage(move));
  return <MoveFocus key={id} initial={move} brand={brand} ladder={ladder} contentId={contentId} external={external} sender={external ? outreachSender(user) : null} />;
}
