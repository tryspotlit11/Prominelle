/* ── "Connect with your browser" for the Prominelle MCP (20 Dec) ─────────
   OAuth 2.1 so ChatGPT, the Claude app, Claude Code, Codex, Cursor and
   VS Code connect with one URL and one Allow button, no key to copy.
   ChatGPT cannot send a key at all, so this is its only way in.

   No new tables. A client id is a signed note of what the app registered.
   A code is a signed note too, and its row in api_keys makes it work once:
   the token swap replaces the code's hash with the token's. The token is a
   normal personal key (lib/api-keys.ts): listed and revoked in Settings. */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const CODE_TTL_MS = 5 * 60_000;

const b64 = (s: string) => Buffer.from(s).toString("base64url");
function mac(label: string, body: string): string {
  const secret = process.env.AUTH_CLAIM_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("OAuth needs a server secret.");
  return createHmac("sha256", `${secret}:mcp-${label}`).update(body).digest("base64url");
}
function seal(label: string, data: unknown): string {
  const body = b64(JSON.stringify(data));
  return `${body}.${mac(label, body)}`;
}
function open<T>(label: string, sealed: string): T | null {
  const [body, sig, extra] = sealed.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const want = Buffer.from(mac(label, body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

/* ── Clients (dynamic registration) ── */
export interface OAuthClient {
  name: string;
  redirects: string[];
}

const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])$/;
const SCRIPT_SCHEME = /^(javascript|data|vbscript|file|blob|about|view-source|ftp|ws|wss):$/;

/** https anywhere, http only on this computer, or an app's own link (cursor://). */
export function validRedirect(uri: unknown): uri is string {
  if (typeof uri !== "string" || uri.length > 400) return false;
  try {
    const u = new URL(uri);
    if (u.hash || u.username || u.password) return false;
    if (u.protocol === "https:") return true;
    if (u.protocol === "http:") return LOOPBACK.test(u.hostname);
    return !SCRIPT_SCHEME.test(u.protocol) && /^[a-z][a-z0-9+.-]+:\/\//i.test(uri);
  } catch {
    return false;
  }
}

/** Exact match; on this computer the port may differ (RFC 8252 §7.3). */
export function redirectAllowed(client: OAuthClient, uri: string): boolean {
  if (!validRedirect(uri)) return false;
  if (client.redirects.includes(uri)) return true;
  const u = new URL(uri);
  if (u.protocol !== "http:") return false;
  return client.redirects.some((r) => {
    const c = new URL(r);
    return c.protocol === "http:" && c.hostname === u.hostname && c.pathname === u.pathname && c.search === u.search;
  });
}

export const sealClient = (c: OAuthClient) => seal("client", { n: c.name, r: c.redirects });
export function readClient(id: string): OAuthClient | null {
  const c = id.length < 8000 ? open<{ n: string; r: string[] }>("client", id) : null;
  return c ? { name: c.n, redirects: c.r } : null;
}

/** Where Allow sends the person, in words. The app's name is its own claim. */
export function destination(uri: string): string {
  const u = new URL(uri);
  if (u.protocol === "https:") return u.hostname;
  if (u.protocol === "http:") return "an app on this computer";
  return `the ${u.protocol.replace(":", "")} app on this computer`;
}

/* ── Codes ── */
interface CodeNote {
  c: string;
  r: string;
  p: string;
  x: number;
  i: string;
}
const short = (s: string) => createHash("sha256").update(s).digest("base64url").slice(0, 22);

export function sealCode(o: { clientId: string; redirect: string; challenge: string; nonce: string }): string {
  return `slc_${seal("code", { c: short(o.clientId), r: o.redirect, p: o.challenge, x: Date.now() + CODE_TTL_MS, i: o.nonce } satisfies CodeNote)}`;
}

/** True when the code was made for this app, address and PKCE secret, and is fresh. */
export function codeMatches(code: string, o: { clientId: string; redirect: string | null; verifier: string }): boolean {
  const n = code.startsWith("slc_") ? open<CodeNote>("code", code.slice(4)) : null;
  if (!n || n.x < Date.now() || n.c !== short(o.clientId)) return false;
  if (o.redirect !== null && o.redirect !== n.r) return false;
  return createHash("sha256").update(o.verifier).digest("base64url") === n.p;
}

/* ── The authorize request, read once by the page and once by the button ── */
export type AuthorizeRequest =
  | { ok: true; clientId: string; client: OAuthClient; redirect: string; challenge: string; state: string | null }
  | { ok: false; message: string; back?: string };

export function readAuthorize(q: (k: string) => string | null, issuer: string): AuthorizeRequest {
  const clientId = q("client_id") ?? "";
  const client = readClient(clientId);
  if (!client) return { ok: false, message: "This app isn't registered with Prominelle. Remove Prominelle from the app, then add it again." };
  const redirect = q("redirect_uri") ?? (client.redirects.length === 1 ? client.redirects[0] : "");
  if (!redirectAllowed(client, redirect)) return { ok: false, message: "The return address doesn't match the app that asked. Nothing was connected." };
  const state = q("state");
  const bad = (error: string, message: string): AuthorizeRequest => ({ ok: false, message, back: answerUrl(redirect, { error, error_description: message, state, iss: issuer }) });
  if (q("response_type") !== "code") return bad("unsupported_response_type", "Only response_type=code is supported.");
  const challenge = q("code_challenge") ?? "";
  if (q("code_challenge_method") !== "S256" || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return bad("invalid_request", "PKCE with S256 is required.");
  const resource = q("resource");
  if (resource && !ownResource(resource, issuer)) return bad("invalid_target", "That is not the Prominelle MCP address.");
  return { ok: true, clientId, client, redirect, challenge, state };
}

export function ownResource(resource: string, issuer: string): boolean {
  try {
    const u = new URL(resource);
    return u.origin === new URL(issuer).origin && /^\/((api\/)?mcp)?\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}

export function answerUrl(redirect: string, params: Record<string, string | null>): string {
  const u = new URL(redirect);
  for (const [k, v] of Object.entries(params)) if (v !== null) u.searchParams.set(k, v);
  return u.toString();
}

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "WWW-Authenticate",
};
export const preflight = () => new Response(null, { status: 204, headers: CORS });
