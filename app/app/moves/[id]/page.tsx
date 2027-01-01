import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import MoveFocus, { type PageTracker } from "@/components/app/moves/MoveFocus";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { findMovePiece } from "@/lib/content/store";
import { outreachPage } from "@/lib/moves/contact";
import { ladderFor } from "@/lib/moves/ladder";
import { outreachSender } from "@/lib/moves/outreach";
import { getPageClicks, gscEnabled } from "@/lib/gsc";
import { getMove, listMoves } from "@/lib/moves/store";
import { betFor } from "@/lib/moves/actions";
import { goalLine } from "@/lib/moves/receipt";
import { loadBrandContext } from "@/lib/moves/sync";
import { isTalk } from "@/lib/moves/types";
import { trackingState } from "@/lib/tracking";

export const metadata: Metadata = { title: "Recommendation" };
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
  /* a thread to reply to opens next to the other threads */
  if (isTalk(move) && (move.status === "new" || move.status === "in_progress")) redirect(`/app/moves?tab=talk&thread=${id}`);
  const target = move.evidence.targets[0]?.key;
  const legacyKey = target && move.key === "page:" + target ? target : undefined;
  const [client, contentId, others] = await Promise.all([
    findClient(user.id, move.domain).catch(() => null),
    move.type === "answer_page" ? findMovePiece(user.id, move.domain, id, legacyKey) : undefined,
    listMoves(user.id, move.domain).catch(() => []),
  ]);
  const after = others.filter((m) => m.id !== id && !isTalk(m) && (m.status === "new" || m.status === "in_progress")).sort((a, b) => b.score - a.score)[0];
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || move.domain;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const ladder = ctx ? ladderFor(move, ctx.model) : [];
  const external = Boolean(outreachPage(move));
  const tracker = ctx ? trackPage(move, ctx.model.runs) : null;
  /* Google clicks to the move's own page, before vs since (Search Console) */
  const clicks = tracker && move.startedAt ? await getPageClicks(user.id, move.domain, tracker.url, move.startedAt).catch(() => null) : null;
  const tracking = client && move.status === "measuring"
    ? await trackingState(client, move.bet?.targets ?? move.evidence.targets, move.evidence.kind === "wrong_fact" ? "Your brand" : undefined).catch(() => null)
    : null;
  /* what counts as a win, shown before the work starts */
  const open = move.status === "new" || move.status === "in_progress";
  const goal = open && move.evidence.targets.length > 0 && move.evidence.kind !== "wrong_fact" ? await betFor(move).then(goalLine).catch(() => null) : null;
  return <MoveFocus key={id} goal={goal} initial={move} brand={brand} ladder={ladder} contentId={contentId} external={external} sender={external ? outreachSender(user) : null} tracker={tracker} clicks={clicks} tracking={tracking} gscOn={gscEnabled()} next={after ? { id: after.id, title: after.title } : null} />;
}

/* Page tracker (Promptwatch, 18 Dec): after a move's page goes live,
   which tracked questions' answers cite it, from the scans since. */
const norm = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/$/, "");
function trackPage(m: Awaited<ReturnType<typeof getMove>>, runs: { date: string; key: string; question: string; sources: { url: string }[] }[]): PageTracker | null {
  if (!m || !m.startedAt) return null;
  const own = m.evidence.page?.kind === "owned" ? m.evidence.page.url : null;
  const url = m.liveUrl ?? own;
  if (!url || m.type === "cited_page") return null;
  const target = norm(url);
  const hits = runs.filter((r) => r.date >= m.startedAt! && r.sources.some((s) => norm(s.url) === target));
  const questions = [...new Map(hits.map((r) => [r.key, { key: r.key, question: r.question }])).values()].slice(0, 6);
  const lastSeen = hits.reduce<string | null>((a, r) => (!a || r.date > a ? r.date : a), null);
  return { url, cited: hits.length, questions, lastSeen };
}
