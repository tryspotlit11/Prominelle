import * as cheerio from "cheerio";
import { safeFetch } from "@/lib/net-guard";
import { getMove, listMoves } from "@/lib/moves/store";
import type { Move } from "@/lib/moves/types";
import type { ContentPiece } from "./types";

export class PublicationError extends Error {}

function onBrand(url: URL, domain: string): boolean {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const brand = domain.toLowerCase().replace(/^www\./, "");
  return Boolean(brand && (host === brand || host.endsWith("." + brand)));
}

function titleWords(text: string): Set<string> {
  return new Set(text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
}

export async function verifyPublishedArticle(raw: unknown, domain: string, title?: string | null, opts: { linkedin?: boolean; extraHosts?: string[] } = {}) {
  let url: URL;
  try {
    url = new URL(typeof raw === "string" ? raw.trim() : "");
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port) throw new Error();
  } catch {
    throw new PublicationError("Paste the full public page address (https://…).");
  }
  /* LinkedIn blocks automated reads, so a LinkedIn article is accepted by
     its address shape (linkedin.com/pulse/… or /posts/…) without a fetch. */
  if (opts.linkedin) {
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "linkedin.com" || !/^\/(?:pulse|posts)\/[^/]+/.test(url.pathname)) {
      throw new PublicationError("Paste the link to your LinkedIn article (linkedin.com/pulse/…).");
    }
    url.hash = "";
    url.search = "";
    return { url: url.href, checkedAt: new Date().toISOString() };
  }
  /* a blog on a site you connected in Publishing (e.g. yourblog.ghost.io) counts too */
  const extra = (opts.extraHosts ?? []).some((h) => onBrand(url, h));
  if (!onBrand(url, domain) && !extra) {
    throw new PublicationError(`Use a page on ${domain}${opts.extraHosts?.length ? " or on a site you connected" : ""}.`);
  }
  url.hash = "";

  const page = await safeFetch(url.href, { timeoutMs: 6000, maxBytes: 2_000_000, redirectsLeft: 3 }).catch(() => null);
  if (!page?.ok) {
    const status = page?.status ? " (HTTP " + page.status + ")" : "";
    throw new PublicationError("We couldn’t open that page" + status + ". Publish it first, then try again.");
  }

  const final = new URL(page.finalUrl);
  /* a password-protected site (Ghost "private site", a coming-soon page…) hides the article from ChatGPT too */
  if (/^\/(?:private|password|protected)\b/i.test(final.pathname) || /[?&]r=%2F/i.test(final.search)) {
    throw new PublicationError("This page is behind a password, so ChatGPT can't read it either. Make the site public (in Ghost: Settings → General → turn off \"Make this site private\"), then try again.");
  }
  if (!onBrand(final, domain) && !extra) throw new PublicationError("The link redirects away from " + domain + ".");
  if (!onBrand(final, domain) && extra && !(opts.extraHosts ?? []).some((h) => onBrand(final, h))) {
    throw new PublicationError("The link redirects to another site. Paste the article's final address.");
  }
  const $ = cheerio.load(page.body);
  const noindex = $("meta[name]").toArray().some((tag) =>
    /^(?:robots|googlebot|bingbot|oai-searchbot)$/i.test($(tag).attr("name") ?? "") &&
    /\bnoindex\b/i.test($(tag).attr("content") ?? ""),
  );
  if (noindex || /\bnoindex\b/i.test(page.robotsTag ?? "")) {
    throw new PublicationError("This page is set to noindex. Update the page and try again.");
  }

  $("script, style, noscript").remove();
  const heading = $("main h1, article h1").first().text().trim() || $("h1").first().text().trim();
  if (!heading || /^(?:404\b|page not found\b|sign in\b|log in\b)/i.test(heading)) {
    throw new PublicationError("We couldn’t find a public article at this address.");
  }
  if (title) {
    const expected = titleWords(title);
    const actual = titleWords(heading);
    const matched = [...expected].filter((word) => actual.has(word)).length;
    if (matched < Math.ceil(expected.size * 0.75) || matched < Math.ceil(actual.size * 0.6)) {
      throw new PublicationError("That URL opens a different page. Paste the link to this article.");
    }
  }
  final.hash = "";
  return { url: final.href, checkedAt: new Date().toISOString() };
}

export function matchesContentMove(move: Move | null, domain: string, promptKey: string | null): move is Move {
  return Boolean(move && move.domain === domain && move.type === "answer_page" && promptKey &&
    move.evidence.targets.some((target) => target.key === promptKey));
}

export async function findPublicationMove(piece: ContentPiece): Promise<Move | null> {
  if (piece.settings.moveId) {
    const move = await getMove(piece.settings.moveId, piece.ownerId);
    return matchesContentMove(move, piece.domain, piece.promptKey) ? move : null;
  }
  if (!piece.promptKey || piece.mode !== "write") return null;
  const moves = await listMoves(piece.ownerId, piece.domain);
  return moves.find((move) => move.key === "page:" + piece.promptKey &&
    matchesContentMove(move, piece.domain, piece.promptKey) && move.status !== "dismissed") ?? null;
}
