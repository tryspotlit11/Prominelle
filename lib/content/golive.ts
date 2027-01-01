/* ── A page goes live (31 Dec) ────────────────────────────────────────
   One path for both ways: the founder pastes the public link, or approves
   publishing from here. The public page is read first; only a page that
   really opens starts the before/after. */

import { articleHtml } from "./markdown";
import { findPublicationMove, verifyPublishedArticle } from "@/lib/content/publication";
import type { ContentPiece, ContentSettings } from "./types";
import { findClient } from "@/lib/clients";
import { MoveInputError, startMove } from "@/lib/moves/actions";
import { getMove, updateMove } from "@/lib/moves/store";
import { listConnections, ownHosts } from "@/lib/publish";
import type { Article } from "@/lib/publish-http";
import { trackQuestions } from "@/lib/tracking";

/** Undo stays open this long after publishing from here. */
export const UNDO_DAYS = 30;
export const canUndo = (s: ContentSettings, now = Date.now()): boolean => Boolean(s.live && now - Date.parse(s.live.at) < UNDO_DAYS * 86_400_000);

const slugify = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "article";

/** The article as every publishing app receives it. */
export function articleOf(piece: ContentPiece): Article {
  const title = piece.title || piece.prompt;
  return {
    title,
    slug: piece.meta?.slug || slugify(title),
    /* the CMS shows its own title, so the body starts after the H1 */
    html: articleHtml(title, piece.body ?? "", piece.faq, "").replace(/^<h1>[\s\S]*?<\/h1>\s*/, ""),
    markdown: piece.body ?? "",
    description: piece.meta?.description ?? "",
    question: piece.prompt,
  };
}

/** A gap only the founder can fill, left in the text: never publish it. */
export function unfilled(piece: Pick<ContentPiece, "title" | "body">): string | null {
  const text = `${piece.title ?? ""}\n${piece.body ?? ""}`.replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
  return /\[(?:add|your|insert|blank|fill|the correct|needs?|todo|tbd)\b[^\]\n]{0,80}\](?!\()/i.exec(text)?.[0] ?? null;
}

/** Reads the public page, starts its move, tracks its question. Throws
    PublicationError or MoveInputError in plain words. */
export async function goLive(piece: ContentPiece, ownerId: string, url: unknown, title: string | null) {
  const extraHosts = ownHosts(await listConnections(ownerId).catch(() => []));
  const article = await verifyPublishedArticle(url, piece.domain, title, { linkedin: piece.format === "linkedin", extraHosts });
  const move = await findPublicationMove(piece);
  const started = move ? await startMove(move.id, ownerId, article.url, article) : null;
  if (move && !started) throw new MoveInputError("The linked move is no longer available.");
  const samePage = piece.status === "published" && piece.publishedUrl === article.url && piece.settings.verifiedLiveAt;
  /* the page's own question joins the next scans, or it never gets a result */
  const client = await findClient(ownerId, piece.domain).catch(() => null);
  if (client) await trackQuestions(client, [{ question: piece.prompt }]).catch((err) => console.error("[content] track", err));
  return {
    status: "published" as const,
    publishedUrl: article.url,
    publishedAt: samePage ? piece.publishedAt ?? article.checkedAt : started?.startedAt ?? article.checkedAt,
    settings: { ...piece.settings, moveId: started?.id, verifiedLiveAt: article.checkedAt },
  };
}

/** Undo: the move goes back to the to-do list, its clock is thrown away. */
export async function rewindMove(piece: ContentPiece, ownerId: string): Promise<void> {
  if (!piece.settings.moveId) return;
  const move = await getMove(piece.settings.moveId, ownerId);
  if (!move || move.status !== "measuring" || move.liveUrl !== piece.publishedUrl) return;
  await updateMove(move.id, ownerId, { status: "in_progress", bet: null, started_at: null, live_url: null, verdict: null, result: null, check_result: null }, "measuring");
}
