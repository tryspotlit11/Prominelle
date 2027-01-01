/* ── Publish: send a finished article to your own CMS as a draft ──────
   Improve · Content (18 Dec). The research says one targeted, answer-first
   page on your own site is the move behind every published win, and the
   step founders skip is the copy-paste into their CMS. So a finished
   article goes to the CMS in one click, as a DRAFT the founder publishes
   there. On WordPress they can also turn on "publish from here" (31 Dec):
   off by default, one press per article, undo for 30 days. Nothing is
   ever published on its own.

   Supported (30 Dec): WordPress, WordPress.com, Webflow, Framer, Wix, Ghost,
   Shopify, Next.js Blog, GitHub (a pull request), Notion, and a webhook
   (Zapier, Make, n8n or your own endpoint), which covers every other CMS.
   Connecting: one click where the app has an approve or Allow screen
   (WordPress; Notion, Webflow and WordPress.com through
   lib/publish-oauth.ts), otherwise one key. We find the blog ourselves and
   only ask when there is more than one. Secrets are AES-256-GCM encrypted
   at rest and never leave the server. */

import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { safeFetch } from "@/lib/net-guard";
import { checkFramer, checkGithub, checkNotion, checkWix, checkWordpressCom, sendFramer, sendGithub, sendNotion, sendWix, sendWordpressCom } from "@/lib/publish-apps";
import { type Article, type Checked, type Choice, type PublishConfig, PublishError, type SentDraft, authError, call } from "@/lib/publish-http";
import { checkNextjs, sendNextjs } from "@/lib/publish-nextjs";
import { type Granted, type OauthKind, isOauthKind, notionAlive, oauthReady, oauthRefresh } from "@/lib/publish-oauth";
import { createAdminClient } from "@/lib/supabase/admin";

export { PublishError } from "@/lib/publish-http";
export type { Choice } from "@/lib/publish-http";

export type PublishKind = "wordpress" | "wordpresscom" | "webflow" | "framer" | "wix" | "ghost" | "shopify" | "nextjs" | "github" | "notion" | "webhook";
export type PublishGroup = "Website builders and blogs" | "Stores" | "Site built in code" | "Anything else";

export interface PublishKindInfo {
  id: PublishKind;
  label: string;
  group: PublishGroup;
  /** Whose icon to show. */
  domain: string;
  /** What to type. No `site` = the key already says which site it is. */
  site?: { label: string; placeholder: string };
  user?: { label: string; placeholder: string };
  secret: { label: string; placeholder: string; optional?: boolean };
  /** Two or three short steps to get the key. */
  steps: string[];
  /** The exact page where the key is made. {site} = the address they typed. */
  open?: { label: string; url: string };
  /** No key to copy. "site" = type your address, then approve (WordPress).
      "signin" = straight to the app's Allow screen (set by publishKinds). */
  oneClick?: "site" | "signin";
}

const GITHUB_TOKEN_URL = "https://github.com/settings/personal-access-tokens/new?name=Prominelle&description=Sends+article+drafts+as+pull+requests&expires_in=366&contents=write&pull_requests=write";

export const PUBLISH_KINDS: PublishKindInfo[] = [
  {
    id: "wordpress",
    label: "WordPress",
    group: "Website builders and blogs",
    domain: "wordpress.org",
    oneClick: "site",
    site: { label: "Your site address", placeholder: "yoursite.com" },
    user: { label: "WordPress username", placeholder: "Your username" },
    secret: { label: "Application password", placeholder: "xxxx xxxx xxxx xxxx" },
    steps: ["Open your WordPress profile and scroll to Application Passwords.", "Name it Prominelle and press Add.", "Paste the password here. It is not your login password."],
    open: { label: "Open my profile", url: "{site}/wp-admin/profile.php#application-passwords-section" },
  },
  {
    id: "wordpresscom",
    label: "WordPress.com",
    group: "Website builders and blogs",
    domain: "wordpress.com",
    secret: { label: "", placeholder: "" },
    steps: [],
  },
  {
    id: "webflow",
    label: "Webflow",
    group: "Website builders and blogs",
    domain: "webflow.com",
    secret: { label: "API token", placeholder: "Paste the token" },
    steps: ["In Webflow, open Site settings → Apps & integrations → API access.", "Press Generate API token. Set CMS to Read and write, and Sites to Read.", "Paste it here. We find your blog."],
    open: { label: "Open Webflow", url: "https://webflow.com/dashboard" },
  },
  {
    id: "framer",
    label: "Framer",
    group: "Website builders and blogs",
    domain: "framer.com",
    site: { label: "Project address", placeholder: "https://framer.com/projects/…" },
    secret: { label: "API key", placeholder: "Paste the key" },
    steps: ["Open your project in Framer and copy its address from the browser.", "In the project: Site Settings → General → API key → create one.", "Paste both here. We find your blog."],
    open: { label: "Open Framer", url: "https://framer.com/projects/" },
  },
  {
    id: "wix",
    label: "Wix",
    group: "Website builders and blogs",
    domain: "wix.com",
    site: { label: "Wix dashboard address", placeholder: "https://manage.wix.com/dashboard/…" },
    secret: { label: "API key", placeholder: "Paste the key" },
    steps: ["Open your site's dashboard in Wix and copy its address from the browser.", "Create an API key: name it Prominelle and tick All site permissions.", "Paste both here. We find your blog."],
    open: { label: "Create the key", url: "https://manage.wix.com/account/api-keys" },
  },
  {
    id: "ghost",
    label: "Ghost",
    group: "Website builders and blogs",
    domain: "ghost.org",
    site: { label: "Ghost Admin address", placeholder: "yoursite.ghost.io" },
    secret: { label: "Admin API key", placeholder: "id:secret" },
    steps: ["Type the address where you open Ghost Admin.", "In Ghost: Settings → Integrations → Add custom integration.", "Copy the Admin API key and paste it here."],
    open: { label: "Open integrations", url: "{site}/ghost/#/settings/integrations" },
  },
  {
    id: "shopify",
    label: "Shopify",
    group: "Stores",
    domain: "shopify.com",
    site: { label: "Store address", placeholder: "yourstore.myshopify.com" },
    user: { label: "Client ID", placeholder: "From the app's Settings" },
    secret: { label: "Client secret", placeholder: "shpss_…" },
    steps: ["Open the Dev Dashboard and create an app. Give it read_content and write_content, then release it.", "Install the app on your store.", "Open the app's Settings and copy the Client ID and secret here."],
    open: { label: "Open Dev Dashboard", url: "https://dev.shopify.com/dashboard/" },
  },
  {
    id: "nextjs",
    label: "Next.js Blog",
    group: "Site built in code",
    domain: "nextjs.org",
    secret: { label: "GitHub access token", placeholder: "github_pat_…" },
    steps: ["Open GitHub. The name and permissions are already filled in.", "Under Repository access, pick only your website's repository. Press Generate token.", "Paste it here. No blog yet? Your first article adds one to your site. Merge the pull request to publish."],
    open: { label: "Create the token", url: GITHUB_TOKEN_URL },
  },
  {
    id: "github",
    label: "GitHub",
    group: "Site built in code",
    domain: "github.com",
    secret: { label: "Access token", placeholder: "github_pat_…" },
    steps: ["Open GitHub. The name and permissions are already filled in.", "Under Repository access, pick only your website's repository. Press Generate token.", "Paste it here. Articles arrive as pull requests: merge to publish."],
    open: { label: "Create the token", url: GITHUB_TOKEN_URL },
  },
  {
    id: "notion",
    label: "Notion",
    group: "Anything else",
    domain: "notion.so",
    secret: { label: "Access token", placeholder: "ntn_…" },
    steps: ["Open Notion's developer page and create a personal access token.", "Turn on Notion API and pick your workspace.", "Paste it here, then choose the page for your articles."],
    open: { label: "Open Notion", url: "https://www.notion.so/developers" },
  },
  {
    id: "webhook",
    label: "Webhook",
    group: "Anything else",
    domain: "zapier.com",
    site: { label: "Webhook URL", placeholder: "https://hooks.zapier.com/…" },
    secret: { label: "Signing secret (optional)", placeholder: "Leave empty if you don't have one", optional: true },
    steps: ["In Zapier, Make or n8n, start with a webhook trigger and copy its URL.", "Paste it here. We send the title, slug, HTML, Markdown and description.", "Use it for HubSpot, Sanity, Contentful, Squarespace or your own site."],
  },
];

/** The list as this server can really offer it: "one click" only where our
    sign-in app is set up, and no WordPress.com on the live site without it
    (it has no other way to connect). */
export function publishKinds(): PublishKindInfo[] {
  return PUBLISH_KINDS.filter((k) => k.id !== "wordpresscom" || oauthReady("wordpresscom") || process.env.NODE_ENV !== "production").map((k) =>
    isOauthKind(k.id) && (oauthReady(k.id) || k.id === "wordpresscom") ? { ...k, oneClick: "signin" as const } : k,
  );
}

/** These apps know their own address, so nobody types one. */
const FIXED_SITE: Partial<Record<PublishKind, string>> = {
  webflow: "https://webflow.com",
  github: "https://github.com",
  nextjs: "https://github.com",
  notion: "https://www.notion.so",
};

/** Addresses that belong to the founder's own site (not github.com, a
    dashboard or a webhook tool), so a live article there counts as published. */
export function ownHosts(list: PublishConnection[]): string[] {
  return list
    .filter((c) => !["webhook", "github", "nextjs", "notion", "framer"].includes(c.kind) && c.siteUrl !== FIXED_SITE[c.kind] && !c.siteUrl.startsWith("https://manage.wix.com/"))
    .map((c) => new URL(c.siteUrl).hostname.replace(/^www\./, ""));
}

export interface PublishConnection {
  id: string;
  kind: PublishKind;
  label: string;
  siteUrl: string;
  config: PublishConfig;
  createdAt: string;
  lastUsedAt: string | null;
}

/* The "spotlit-publish:" prefix is part of the encryption key. The product was
   renamed on 26 Dec 2026; never change this text or saved secrets stop opening. */
/* ── secrets at rest ──────────────────────────────────── */
function key(): Buffer {
  const base = process.env.PUBLISH_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!base) throw new PublishError("Publishing isn't set up on this server yet.");
  return createHash("sha256").update(`spotlit-publish:${base}`).digest();
}
export function seal(plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${enc.toString("base64")}`;
}
export function unseal(sealed: string): string {
  if (!sealed) return "";
  const [v, iv, tag, enc] = sealed.split(":");
  if (v !== "v1" || !iv || !tag || !enc) throw new PublishError("This connection is broken. Remove it and connect again.");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(enc, "base64")), d.final()]).toString("utf8");
}

/* ── store ────────────────────────────────────────────── */
const COLS = "id, kind, label, site_url, config, created_at, last_used_at";
type Row = { id: string; kind: PublishKind; label: string; site_url: string; config: PublishConnection["config"] | null; created_at: string; last_used_at: string | null; secret?: string };
const toConn = (r: Row): PublishConnection => ({ id: r.id, kind: r.kind, label: r.label, siteUrl: r.site_url, config: r.config ?? {}, createdAt: r.created_at, lastUsedAt: r.last_used_at });

export async function listConnections(ownerId: string): Promise<PublishConnection[]> {
  const { data, error } = await createAdminClient().from("publish_connections").select(COLS).eq("owner_id", ownerId).order("created_at", { ascending: true });
  if (error) return [];
  return (data as Row[]).map(toConn);
}

async function getWithSecret(ownerId: string, id: string): Promise<{ conn: PublishConnection; secret: string } | null> {
  const { data } = await createAdminClient().from("publish_connections").select(`${COLS}, secret`).eq("owner_id", ownerId).eq("id", id).maybeSingle();
  if (!data) return null;
  const r = data as Row;
  return { conn: toConn(r), secret: unseal(r.secret ?? "") };
}

export async function deleteConnection(ownerId: string, id: string): Promise<void> {
  await createAdminClient().from("publish_connections").delete().eq("owner_id", ownerId).eq("id", id);
}

const MAX_CONNECTIONS = 10;

/** Checks the details against the app first, then saves. When the key opens
    more than one blog, returns the choices instead of saving. */
export async function addConnection(
  ownerId: string,
  input: { kind: PublishKind; siteUrl: string; secret: string; username?: string; target?: string },
  grant?: Granted,
): Promise<{ connection: PublishConnection } | { ask: string; choices: Choice[] }> {
  const existing = await listConnections(ownerId);
  if (existing.length >= MAX_CONNECTIONS) throw new PublishError(`You can connect up to ${MAX_CONNECTIONS} places. Remove one first.`);
  if (input.kind === "wordpresscom" && !grant) throw new PublishError("Connect WordPress.com by signing in.");
  const siteUrl = FIXED_SITE[input.kind] ?? normalizeSite(input.kind, input.siteUrl);
  const draft: PublishConnection = { id: "", kind: input.kind, label: "", siteUrl, config: { username: input.username?.trim() || undefined, ...(grant ? { ...grant.config, oauth: true } : {}) }, createdAt: "", lastUsedAt: null };
  const secret = input.secret.trim();
  if (input.kind !== "webhook" && !secret) throw new PublishError("Paste the key or password.");
  if (input.kind === "wordpress" && !draft.config.username) throw new PublishError("Add your WordPress username.");
  if (input.kind === "shopify" && !draft.config.username && !/^shpat_/.test(secret)) throw new PublishError("Add the Client ID from the app's Settings.");
  const found = await test(draft, secret, input.target?.trim() ?? "");
  if ("choices" in found) return found;
  draft.config = { ...draft.config, ...found.config };
  const { data, error } = await createAdminClient()
    .from("publish_connections")
    .insert({ owner_id: ownerId, kind: input.kind, label: found.label, site_url: found.siteUrl ?? siteUrl, config: draft.config, secret: seal(grant ? packGrant(grant.token, grant.refresh) : secret) })
    .select(COLS)
    .single();
  if (error || !data) {
    console.error("[publish] save failed:", error?.code, error?.message);
    throw new PublishError("The details are right, but we couldn't save the connection. Try again.");
  }
  return { connection: toConn(data as Row) };
}

/* ── signed in with the app's own Allow screen ─────────── */
const packGrant = (t: string, r?: string) => JSON.stringify({ t, r });

export const addSignedIn = (ownerId: string, kind: OauthKind, grant: Granted, target: string) => addConnection(ownerId, { kind, siteUrl: grant.siteUrl ?? "", secret: grant.token, target }, grant);

/** A sign-in that still needs an answer ("which blog?"). Encrypted, for this
    person only, 15 minutes. */
export const sealGrant = (ownerId: string, kind: OauthKind, grant: Granted) => seal(JSON.stringify({ ownerId, kind, grant, until: Date.now() + 900_000 }));
export function openGrant(ownerId: string, kind: PublishKind, sealed: string): Granted {
  try {
    const g = JSON.parse(unseal(sealed)) as { ownerId: string; kind: string; grant: Granted; until: number };
    if (g.ownerId === ownerId && g.kind === kind && g.until > Date.now()) return g.grant;
  } catch {
    /* missing or changed: same answer as expired */
  }
  throw new PublishError("That sign-in expired. Connect again.");
}

/** The token to use now. Notion's can run out: then we swap it for a new
    pair and save that at once, because the old pair stops working. */
async function liveToken(ownerId: string, c: PublishConnection, secret: string): Promise<string> {
  if (!c.config.oauth) return secret;
  const { t, r } = JSON.parse(secret) as { t: string; r?: string };
  if (c.kind !== "notion" || !r || (await notionAlive(t))) return t;
  const fresh = await oauthRefresh("notion", r);
  if (!fresh) throw new PublishError("Notion signed us out. Remove this connection and connect again.");
  const { error } = await createAdminClient().from("publish_connections").update({ secret: seal(packGrant(fresh.token, fresh.refresh)) }).eq("id", c.id).eq("owner_id", ownerId);
  if (error) console.error("[publish] couldn't save the new Notion sign-in:", error.code);
  return fresh.token;
}

/* ── WordPress in one click ───────────────────────────────
   WordPress has its own approve screen (wp-admin/authorize-application.php):
   the person presses Yes there and WordPress sends us an application
   password. It only sends people back to https addresses. */
export async function wordpressApproveUrl(rawSite: string, back: (state: string) => string): Promise<{ url: string; site: string; state: string }> {
  const typed = normalizeSite("wordpress", rawSite);
  const r = await call(`${typed}/wp-json/`, {}, "your site");
  const auth = (r.json?.authentication ?? null) as { "application-passwords"?: { endpoints?: { authorization?: string } } } | null;
  if (!r.ok || !r.json || !auth) throw new PublishError("We couldn't find WordPress at that address. Check it, or connect with a password instead.");
  const screen = auth["application-passwords"]?.endpoints?.authorization;
  if (!screen) throw new PublishError("Application passwords are turned off on this WordPress site. A security plugin often does this. Turn them on, then try again.");
  const url = new URL(screen);
  const site = r.finalUrl.replace(/\/wp-json\/?$/, "");
  const bare = (h: string) => h.replace(/^www\./, "");
  if (url.protocol !== "https:" || !site.startsWith("https://") || bare(url.hostname) !== bare(new URL(site).hostname)) throw new PublishError("This site uses an unusual WordPress address. Connect with a password instead.");
  const state = randomBytes(24).toString("base64url");
  url.searchParams.set("app_name", "Prominelle");
  url.searchParams.set("success_url", back(state));
  url.searchParams.set("reject_url", `${back(state)}&success=false`);
  return { url: url.toString(), site, state };
}

function normalizeSite(kind: PublishKind, raw: string): string {
  let s = raw.trim();
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    throw new PublishError("That address doesn't look right.");
  }
  if (u.protocol !== "https:") throw new PublishError("Use an https:// address.");
  if (u.username || u.password) throw new PublishError("Leave the login out of the address.");
  if (kind === "webhook") return u.href;
  /* people paste the Shopify admin link: turn it into the store address */
  const store = kind === "shopify" && /^admin\.shopify\.com$/i.test(u.hostname) ? u.pathname.match(/^\/store\/([\w-]+)/)?.[1] : null;
  if (store) return `https://${store}.myshopify.com`;
  if (kind === "wix") {
    const id = u.pathname.match(/^\/(?:dashboard|editor|studio)\/([0-9a-f]{8}-[0-9a-f-]{27})/i)?.[1];
    if (!/(^|\.)wix\.com$/i.test(u.hostname) || !id) throw new PublishError("Open your site's dashboard in Wix and copy its address. It starts with https://manage.wix.com/dashboard/.");
    return `https://manage.wix.com/dashboard/${id.toLowerCase()}`;
  }
  if (kind === "framer") {
    const id = u.pathname.match(/^\/projects\/([^/]+)/)?.[1];
    if (!/^(www\.)?framer\.com$/i.test(u.hostname) || !id) throw new PublishError("Open your project in Framer and copy its address. It starts with https://framer.com/projects/.");
    return `https://framer.com/projects/${id}`;
  }
  /* people paste the Ghost Admin link (…/ghost/#/dashboard): keep the site part */
  if (kind === "ghost") return `${u.origin}${u.pathname.replace(/\/ghost(\/.*)?$/i, "").replace(/\/+$/, "")}`;
  return `${u.origin}${u.pathname.replace(/\/+$/, "")}`;
}

/* ── per CMS ──────────────────────────────────────────── */
function ghostToken(adminKey: string): string {
  const [id, secret] = adminKey.split(":");
  if (!id || !secret || !/^[0-9a-f]+$/i.test(secret)) throw new PublishError("A Ghost Admin API key looks like id:secret.");
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "HS256", kid: id, typ: "JWT" });
  const body = b64({ iat: now, exp: now + 300, aud: "/admin/" });
  const sig = createHmac("sha256", Buffer.from(secret, "hex")).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${sig}`;
}

const SHOPIFY_API = "2025-01";

/** Shopify, two ways: an app from the Dev Dashboard (Client ID + secret, a
    24-hour token each time) or an older app's permanent shpat_ token. */
async function shopifyToken(c: PublishConnection, secret: string): Promise<string> {
  if (/^shpat_/.test(secret)) return secret;
  const r = await call(
    `${c.siteUrl}/admin/oauth/access_token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({ grant_type: "client_credentials", client_id: c.config.username ?? "", client_secret: secret }).toString(),
    },
    "Shopify",
  );
  if (/shop_not_permitted/.test(r.text)) throw new PublishError("That app belongs to another Shopify organization. Create it in the Dev Dashboard of the account that owns this store.");
  if (/app_not_installed|not installed/i.test(r.text)) throw new PublishError("Install the app on your store first, then try again.");
  if (!r.ok || typeof r.json?.access_token !== "string") throw r.status === 400 ? new PublishError("Shopify didn't accept the Client ID and secret. Check both, and that the app is installed on this store.") : authError(r.status, "Shopify");
  return r.json.access_token;
}

type WebflowField = { slug: string; type: string };

/** The token says which sites it opens; find the blog collection there. */
async function checkWebflow(token: string, target: string): Promise<Checked> {
  const headers = { Authorization: `Bearer ${token}`, accept: "application/json" };
  const s = await call("https://api.webflow.com/v2/sites", { headers }, "Webflow");
  if (s.status === 403) throw new PublishError("The token also needs Sites: Read. Generate it again with CMS (read and write) and Sites (read).");
  if (!s.ok) throw authError(s.status, "Webflow");
  const sites = ((s.json?.sites ?? []) as { id: string; displayName?: string; shortName?: string; customDomains?: { url?: string }[] }[]).slice(0, 5);
  if (!sites.length) throw new PublishError("That token can't open any Webflow site.");
  const lists = await Promise.all(sites.map((x) => call(`https://api.webflow.com/v2/sites/${encodeURIComponent(x.id)}/collections`, { headers }, "Webflow")));
  if (lists.every((l) => !l.ok)) throw lists[0].status === 403 ? new PublishError("The token also needs CMS: Read and write.") : authError(lists[0].status, "Webflow");
  const all = lists.flatMap((l, i) => ((l.json?.collections ?? []) as { id: string; displayName?: string; slug?: string }[]).map((c) => ({ ...c, site: sites[i] })));
  const blogish = all.filter((c) => /blog|post|article|news|resource/i.test(`${c.slug} ${c.displayName}`));
  const details = await Promise.all(
    (target ? all.filter((c) => c.id === target) : [...blogish, ...all.filter((c) => !blogish.includes(c))].slice(0, 12)).map(async (c) => {
      const r = await call(`https://api.webflow.com/v2/collections/${encodeURIComponent(c.id)}`, { headers }, "Webflow");
      return { ...c, fields: (r.json?.fields ?? []) as WebflowField[] };
    }),
  );
  const usable = details.filter((c) => c.fields.some((f) => f.type === "RichText"));
  if (!usable.length) throw new PublishError("No blog found. Add a CMS collection with a rich text field in Webflow, then connect.");
  const pick = target || usable.length === 1 ? usable[0] : null;
  const many = sites.length > 1;
  if (!pick) return { ask: "Which collection is your blog?", choices: usable.map((c) => ({ id: c.id, label: `${c.displayName ?? c.slug}${many ? ` · ${c.site.displayName ?? ""}` : ""}` })) };
  const host = pick.site.customDomains?.[0]?.url?.replace(/^https?:\/\//, "") || (pick.site.shortName ? `${pick.site.shortName}.webflow.io` : "");
  return {
    label: `Webflow · ${pick.site.displayName ?? "Site"} · ${pick.displayName ?? pick.slug}`,
    siteUrl: /^[\w.-]+$/.test(host) ? `https://${host}` : undefined,
    config: { collectionId: pick.id, bodyField: pick.fields.find((f) => f.type === "RichText")?.slug, summaryField: pick.fields.find((f) => f.type === "PlainText" && /summary|excerpt|description/i.test(f.slug))?.slug },
  };
}

async function test(c: PublishConnection, secret: string, target: string): Promise<Checked> {
  const host = new URL(c.siteUrl).hostname.replace(/^www\./, "");
  switch (c.kind) {
    case "wordpress": {
      const r = await call(`${c.siteUrl}/wp-json/wp/v2/users/me?context=edit`, { headers: { Authorization: `Basic ${Buffer.from(`${c.config.username}:${secret.replace(/\s+/g, "")}`).toString("base64")}` } }, "WordPress");
      if (!r.ok) throw authError(r.status, "WordPress");
      const caps = (r.json?.capabilities ?? {}) as Record<string, boolean>;
      if (caps.edit_posts === false) throw new PublishError("This WordPress user can't write posts.");
      return { label: `WordPress · ${host}`, config: {} };
    }
    case "ghost": {
      const token = ghostToken(secret);
      /* 1. is there a Ghost here at all? (this call needs no key) */
      const site = await call(`${c.siteUrl}/ghost/api/admin/site/`, { headers: { "Accept-Version": "v5.0" } }, "Ghost");
      const info = (site.json?.site ?? null) as { title?: string } | null;
      if (!site.ok || !info) throw new PublishError(`No Ghost site at ${host}. Use the address you open Ghost Admin on, like yoursite.ghost.io.`);
      const home = await safeFetch(c.siteUrl, { timeoutMs: 10_000 }).catch(() => null);
      if (home && new URL(home.finalUrl).pathname.startsWith("/private")) {
        throw new PublishError("Your Ghost site is private, so AI can't read it. In Ghost: Settings → General → turn off “Make this site private”, then connect again.");
      }
      /* 2. does the key work? (posts need a valid Admin API key) */
      const r = await call(`${c.siteUrl}/ghost/api/admin/posts/?limit=1&fields=id`, { headers: { Authorization: `Ghost ${token}`, "Accept-Version": "v5.0" } }, "Ghost");
      if (!r.ok) throw authError(r.status, "Ghost");
      return { label: `Ghost · ${info.title || host}`, config: {} };
    }
    case "webflow":
      return checkWebflow(secret, target);
    case "framer":
      return checkFramer(c.siteUrl, secret, target);
    case "github":
      return checkGithub(secret, target);
    case "nextjs":
      return checkNextjs(secret, target);
    case "notion":
      return checkNotion(secret, target);
    case "wix":
      return checkWix(c.siteUrl.split("/").pop() ?? "", secret, target);
    case "wordpresscom":
      return checkWordpressCom(secret, c.config.blogId ?? "", c.siteUrl);
    case "shopify": {
      if (!/\.myshopify\.com$/i.test(host)) throw new PublishError("Use your store's yourstore.myshopify.com address.");
      const token = await shopifyToken(c, secret);
      const r = await call(`${c.siteUrl}/admin/api/${SHOPIFY_API}/blogs.json`, { headers: { "X-Shopify-Access-Token": token } }, "Shopify");
      if (r.status === 403) throw new PublishError("The app needs read_content and write_content. Add them, release the app, then try again.");
      if (!r.ok) throw authError(r.status, "Shopify");
      const blogs = (r.json?.blogs ?? []) as { id: number; title: string }[];
      if (!blogs.length) throw new PublishError("This store has no blog yet. Add one in Shopify (Online Store → Blog posts), then connect.");
      const blog = target ? blogs.find((b) => String(b.id) === target) : blogs.length === 1 ? blogs[0] : null;
      if (!blog) return { ask: "Which blog?", choices: blogs.map((b) => ({ id: String(b.id), label: b.title })) };
      return { label: `Shopify · ${blog.title}`, config: { blogId: String(blog.id) } };
    }
    case "webhook": {
      const body = JSON.stringify({ event: "prominelle.test", sentAt: new Date().toISOString() });
      const r = await call(c.siteUrl, { method: "POST", headers: webhookHeaders(body, secret), body }, "the webhook");
      if (!r.ok) throw new PublishError(`The webhook answered with HTTP ${r.status}. Check the URL.`);
      return { label: `Webhook · ${host}`, config: {} };
    }
  }
}

function webhookHeaders(body: string, secret: string): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (secret) {
    const sig = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
    h["X-Prominelle-Signature"] = sig;
    h["X-Spotlit-Signature"] = sig; // the old name (before 26 Dec 2026), for webhooks already set up
  }
  return h;
}

/** Sends the article as a draft. The founder publishes it in the CMS. */
/* ── WordPress: publish from here, and undo (31 Dec) ───── */
const wpHeaders = (c: PublishConnection, secret: string) => ({ Authorization: `Basic ${Buffer.from(`${c.config.username}:${secret.replace(/\s+/g, "")}`).toString("base64")}`, "Content-Type": "application/json" });
const wpEdit = (c: PublishConnection, id: string) => `${c.siteUrl}/wp-admin/post.php?post=${id}&action=edit`;

async function wordpressOf(ownerId: string, connectionId: string) {
  const found = await getWithSecret(ownerId, connectionId);
  if (!found) throw new PublishError("That connection is gone. Connect your site again in Settings → Connections, or change the post in WordPress.");
  if (found.conn.kind !== "wordpress") throw new PublishError("Publishing from here works with WordPress for now. Send it as a draft instead.");
  return found;
}

/** The founder's own switch, per site. Turning it on checks that this user may publish. */
export async function setAllowPublish(ownerId: string, connectionId: string, on: boolean): Promise<PublishConnection> {
  const { conn: c, secret } = await wordpressOf(ownerId, connectionId);
  if (on) {
    const r = await call(`${c.siteUrl}/wp-json/wp/v2/users/me?context=edit`, { headers: wpHeaders(c, secret) }, "WordPress");
    if (!r.ok) throw authError(r.status, "WordPress");
    const caps = (r.json?.capabilities ?? {}) as Record<string, boolean>;
    if (caps.publish_posts !== true) throw new PublishError("This WordPress user can write drafts but not publish. Connect with an Author, Editor or Admin user.");
  }
  const config = { ...c.config, allowPublish: on };
  const { error } = await createAdminClient().from("publish_connections").update({ config }).eq("id", c.id).eq("owner_id", ownerId);
  if (error) throw new PublishError("Couldn't save that. Try again.");
  return { ...c, config };
}

export interface LivePost { postId: string; url: string; title: string; modified: string; label: string; /** changed in WordPress after we sent it: their version went live */ kept: boolean }

/** Makes one existing draft public. Null when the draft is no longer there. */
export async function publishPost(ownerId: string, connectionId: string, postId: string, a: Article, sentModified?: string): Promise<LivePost | null> {
  const { conn: c, secret } = await wordpressOf(ownerId, connectionId);
  if (!c.config.allowPublish) throw new PublishError("Turn on publishing for this site first.");
  const at = `${c.siteUrl}/wp-json/wp/v2/posts/${encodeURIComponent(postId)}`;
  const now = await call(`${at}?context=edit`, { headers: wpHeaders(c, secret) }, "WordPress");
  if (now.status === 404 || now.status === 410 || now.json?.status === "trash") return null;
  if (!now.ok) throw authError(now.status, "WordPress");
  const read = (j: Record<string, unknown> | null, kept: boolean): LivePost => {
    const t = j?.title as { raw?: string; rendered?: string } | undefined;
    return { postId, url: String(j?.link ?? ""), title: t?.raw || t?.rendered || a.title, modified: String(j?.modified_gmt ?? ""), label: c.label, kept };
  };
  /* they already pressed Publish in WordPress: nothing to change */
  if (now.json?.status === "publish") return read(now.json, true);
  /* edited in WordPress since we sent it: their words win */
  const kept = !sentModified || String(now.json?.modified_gmt ?? "") !== sentModified;
  const r = await call(
    at,
    { method: "POST", headers: wpHeaders(c, secret), body: JSON.stringify({ status: "publish", ...(kept ? {} : { title: a.title, content: a.html, excerpt: a.description, slug: a.slug }) }) },
    "WordPress",
  );
  if (!r.ok) throw authError(r.status, "WordPress");
  if (r.json?.status !== "publish" || !r.json?.link) throw new PublishError("WordPress saved the post but didn't publish it. A plugin or this user's role holds it for review. Check it there.");
  await createAdminClient().from("publish_connections").update({ last_used_at: new Date().toISOString() }).eq("id", c.id).eq("owner_id", ownerId);
  return read(r.json, kept);
}

/** Back to a draft. Null when the post is already gone. Works even after
    the switch was turned off: taking a page down must never be blocked. */
export async function unpublishPost(ownerId: string, connectionId: string, postId: string): Promise<string | null> {
  const { conn: c, secret } = await wordpressOf(ownerId, connectionId);
  const at = `${c.siteUrl}/wp-json/wp/v2/posts/${encodeURIComponent(postId)}`;
  const now = await call(`${at}?context=edit`, { headers: wpHeaders(c, secret) }, "WordPress");
  if (now.status === 404 || now.status === 410 || now.json?.status === "trash") return null;
  if (!now.ok) throw authError(now.status, "WordPress");
  const r = await call(at, { method: "POST", headers: wpHeaders(c, secret), body: JSON.stringify({ status: "draft" }) }, "WordPress");
  if (!r.ok) throw authError(r.status, "WordPress");
  return String(r.json?.modified_gmt ?? "");
}

export async function sendDraft(ownerId: string, connectionId: string, a: Article): Promise<SentDraft & { label: string; kind: PublishKind }> {
  const found = await getWithSecret(ownerId, connectionId);
  if (!found) throw new PublishError("That connection is gone. Connect again in Settings → Connections.");
  const { conn: c } = found;
  const secret = await liveToken(ownerId, c, found.secret);
  let out: SentDraft;
  switch (c.kind) {
    case "wordpress": {
      const r = await call(
        `${c.siteUrl}/wp-json/wp/v2/posts`,
        {
          method: "POST",
          headers: wpHeaders(c, secret),
          body: JSON.stringify({ title: a.title, content: a.html, excerpt: a.description, slug: a.slug, status: "draft" }),
        },
        "WordPress",
      );
      if (!r.ok) throw authError(r.status, "WordPress");
      const id = r.json?.id;
      out = { editUrl: id ? wpEdit(c, String(id)) : `${c.siteUrl}/wp-admin/edit.php?post_status=draft`, url: null, ...(id ? { postId: String(id), modified: String(r.json?.modified_gmt ?? "") } : {}) };
      break;
    }
    case "ghost": {
      const r = await call(
        `${c.siteUrl}/ghost/api/admin/posts/?source=html`,
        {
          method: "POST",
          headers: { Authorization: `Ghost ${ghostToken(secret)}`, "Accept-Version": "v5.0", "Content-Type": "application/json" },
          body: JSON.stringify({ posts: [{ title: a.title, html: a.html, slug: a.slug, status: "draft", custom_excerpt: a.description.slice(0, 300), meta_description: a.description.slice(0, 500) }] }),
        },
        "Ghost",
      );
      if (!r.ok) throw authError(r.status, "Ghost");
      const post = ((r.json?.posts ?? []) as { id: string; url?: string }[])[0];
      out = { editUrl: post ? `${c.siteUrl}/ghost/#/editor/post/${post.id}` : `${c.siteUrl}/ghost/#/posts?type=draft`, url: null };
      break;
    }
    case "webflow": {
      const field = c.config.bodyField || "post-body";
      const r = await call(
        `https://api.webflow.com/v2/collections/${encodeURIComponent(c.config.collectionId ?? "")}/items`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json", accept: "application/json" },
          body: JSON.stringify({ isArchived: false, isDraft: true, fieldData: { name: a.title, slug: a.slug, ...(c.config.summaryField ? { [c.config.summaryField]: a.description } : {}), [field]: a.html } }),
        },
        "Webflow",
      );
      if (!r.ok) throw r.status === 400 ? new PublishError(`Webflow refused the item: ${String((r.json?.message as string) ?? "check the collection's required fields")}.`) : authError(r.status, "Webflow");
      out = { editUrl: null, url: null };
      break;
    }
    case "framer":
      out = await sendFramer(c.siteUrl, c.config, secret, a);
      break;
    case "github":
      out = await sendGithub(c.config, secret, a);
      break;
    case "nextjs":
      /* a site that already keeps Markdown posts gets a Markdown file */
      out = await (c.config.appDir ? sendNextjs : sendGithub)(c.config, secret, a);
      break;
    case "notion":
      out = await sendNotion(c.config, secret, a);
      break;
    case "wix":
      out = await sendWix(c.config, secret, a);
      break;
    case "wordpresscom":
      out = await sendWordpressCom(c.config, secret, a, c.siteUrl);
      break;
    case "shopify": {
      const token = await shopifyToken(c, secret);
      const r = await call(
        `${c.siteUrl}/admin/api/${SHOPIFY_API}/blogs/${c.config.blogId}/articles.json`,
        {
          method: "POST",
          headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
          body: JSON.stringify({ article: { title: a.title, body_html: a.html, summary_html: a.description, handle: a.slug, published: false } }),
        },
        "Shopify",
      );
      if (!r.ok) throw authError(r.status, "Shopify");
      const id = (r.json?.article as { id?: number } | undefined)?.id;
      const store = new URL(c.siteUrl).hostname.replace(/\.myshopify\.com$/i, "");
      out = { editUrl: id ? `https://admin.shopify.com/store/${store}/articles/${id}` : null, url: null };
      break;
    }
    case "webhook": {
      const body = JSON.stringify({ event: "spotlit.article", status: "draft", sentAt: new Date().toISOString(), ...a });
      const r = await call(c.siteUrl, { method: "POST", headers: webhookHeaders(body, secret), body }, "the webhook");
      if (!r.ok) throw new PublishError(`The webhook answered with HTTP ${r.status}.`);
      out = { editUrl: null, url: null };
      break;
    }
  }
  await createAdminClient().from("publish_connections").update({ last_used_at: new Date().toISOString() }).eq("id", c.id).eq("owner_id", ownerId);
  return { ...out, label: c.label, kind: c.kind };
}
