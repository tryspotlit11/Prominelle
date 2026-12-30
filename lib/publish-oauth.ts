/* ── One-click sign-in for publishing (30 Dec) ────────────────────────
   Notion, Webflow and WordPress.com have a "Allow" screen: the person
   presses Allow and comes back connected, with nothing to copy. Each needs
   an app registered once by us, with this redirect address:
     <our site>/api/publish/oauth/callback
   and its ID and secret in the environment. Without them Notion and Webflow
   still connect with a key; WordPress.com is hidden on the live site,
   because it has no keys. */

import { type PublishConfig, PublishError, call } from "@/lib/publish-http";

export type OauthKind = "notion" | "webflow" | "wordpresscom";
export type Granted = { token: string; refresh?: string; siteUrl?: string; config?: PublishConfig };

const ENV: Record<OauthKind, string> = { notion: "NOTION", webflow: "WEBFLOW", wordpresscom: "WORDPRESSCOM" };
const NAME: Record<OauthKind, string> = { notion: "Notion", webflow: "Webflow", wordpresscom: "WordPress.com" };

export const isOauthKind = (k: unknown): k is OauthKind => typeof k === "string" && Object.hasOwn(ENV, k);

function app(kind: OauthKind): { id: string; secret: string } | null {
  const id = process.env[`${ENV[kind]}_CLIENT_ID`]?.trim();
  const secret = process.env[`${ENV[kind]}_CLIENT_SECRET`]?.trim();
  return id && secret ? { id, secret } : null;
}
export const oauthReady = (kind: OauthKind) => app(kind) !== null;

function need(kind: OauthKind) {
  const a = app(kind);
  if (!a) throw new PublishError(`${NAME[kind]} sign-in isn't set up on this server yet.`);
  return a;
}

export function oauthUrl(kind: OauthKind, redirect: string, state: string): string {
  const { id } = need(kind);
  const start = { notion: "https://api.notion.com/v1/oauth/authorize", webflow: "https://webflow.com/oauth/authorize", wordpresscom: "https://public-api.wordpress.com/oauth2/authorize" }[kind];
  const more: Record<string, string> = kind === "notion" ? { owner: "user" } : { scope: kind === "webflow" ? "sites:read cms:read cms:write" : "posts" };
  /* %20, not "+": Webflow reads scopes joined by %20 */
  return `${start}?${new URLSearchParams({ client_id: id, response_type: "code", redirect_uri: redirect, state, ...more }).toString().replace(/\+/g, "%20")}`;
}

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
const notionAuth = (a: { id: string; secret: string }) => ({ Authorization: `Basic ${Buffer.from(`${a.id}:${a.secret}`).toString("base64")}`, "Content-Type": "application/json", "Notion-Version": "2026-12-01" });

export async function oauthFinish(kind: OauthKind, code: string, redirect: string): Promise<Granted> {
  const a = need(kind);
  const form = { client_id: a.id, client_secret: a.secret, code, grant_type: "authorization_code", redirect_uri: redirect };
  const r =
    kind === "notion"
      ? await call("https://api.notion.com/v1/oauth/token", { method: "POST", headers: notionAuth(a), body: JSON.stringify({ grant_type: "authorization_code", code, redirect_uri: redirect }) }, "Notion")
      : kind === "webflow"
        ? await call("https://api.webflow.com/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }, "Webflow")
        : await call("https://public-api.wordpress.com/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(form).toString() }, "WordPress.com");
  const token = text(r.json?.access_token);
  if (!r.ok || !token) throw new PublishError(`${NAME[kind]} didn't accept the sign-in. Try again.`);
  if (kind !== "wordpresscom") return { token, refresh: text(r.json?.refresh_token) || undefined };
  const site = text(r.json?.blog_url).replace(/^http:/, "https:");
  const blogId = text(r.json?.blog_id);
  if (!blogId || !URL.canParse(site)) throw new PublishError("WordPress.com didn't say which site to use. Try again and pick one.");
  return { token, siteUrl: site.replace(/\/+$/, ""), config: { blogId } };
}

/** Notion hands out a new pair each time; the old one stops working. */
export async function oauthRefresh(kind: OauthKind, refresh: string): Promise<{ token: string; refresh: string } | null> {
  if (kind !== "notion") return null;
  const r = await call("https://api.notion.com/v1/oauth/token", { method: "POST", headers: notionAuth(need("notion")), body: JSON.stringify({ grant_type: "refresh_token", refresh_token: refresh }) }, "Notion");
  const token = text(r.json?.access_token);
  return r.ok && token ? { token, refresh: text(r.json?.refresh_token) || refresh } : null;
}

/** Is a saved Notion sign-in still good? */
export async function notionAlive(token: string): Promise<boolean> {
  return (await call("https://api.notion.com/v1/users/me", { headers: { Authorization: `Bearer ${token}`, "Notion-Version": "2026-12-01" } }, "Notion")).status !== 401;
}
