/* ── Publish: send a finished article to your own CMS as a draft ──────
   Improve · Content (18 Dec). The research says one targeted, answer-first
   page on your own site is the move behind every published win, and the
   step founders skip is the copy-paste into their CMS. So a finished
   article goes to the CMS in one click, always as a DRAFT: the founder
   reads it there and presses Publish (no auto-publish, by design).

   Supported: WordPress (application password), Ghost (Admin API key),
   Webflow (API token + CMS collection), Shopify (Admin API token, blog
   articles), and a webhook (Zapier, Make, n8n or your own endpoint), which
   covers every other CMS. Secrets are AES-256-GCM encrypted at rest and
   never leave the server. */

import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { safeFetch } from "@/lib/net-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export type PublishKind = "wordpress" | "ghost" | "webflow" | "shopify" | "webhook";

export const PUBLISH_KINDS: { id: PublishKind; label: string; site: string; secret: string; user?: string; extra?: string; help: string }[] = [
  {
    id: "wordpress",
    label: "WordPress",
    site: "Site address (https://yoursite.com)",
    user: "WordPress username",
    secret: "Application password",
    help: "In WordPress: Users → Profile → Application passwords → Add. Paste the password here (not your login password).",
  },
  {
    id: "ghost",
    label: "Ghost",
    site: "Ghost address (yoursite.ghost.io)",
    secret: "Admin API key",
    help: "Use the address you open Ghost Admin on (for example yoursite.ghost.io), not your main website. In Ghost: Settings → Integrations → Add custom integration, then copy the Admin API key (it looks like id:secret).",
  },
  {
    id: "webflow",
    label: "Webflow",
    site: "Site address (https://yoursite.com)",
    extra: "Blog collection ID",
    secret: "API token (CMS read and write)",
    help: "In Webflow: Site settings → Apps & integrations → API access → Generate token with CMS read and write. The collection ID is in the CMS collection's settings.",
  },
  {
    id: "shopify",
    label: "Shopify",
    site: "Store address (yourstore.myshopify.com)",
    secret: "Admin API access token",
    help: "In Shopify: Settings → Apps → Develop apps → Create app, give it write_content, install it, and copy the Admin API access token (shpat_…).",
  },
  {
    id: "webhook",
    label: "Webhook (Zapier, Make, n8n…)",
    site: "Webhook URL (https://…)",
    secret: "Signing secret (optional)",
    help: "Prominelle POSTs the article as JSON (title, slug, html, markdown, description). Use it with Zapier, Make or n8n to reach Notion, Framer, HubSpot, Contentful or any CMS.",
  },
];

export interface PublishConnection {
  id: string;
  kind: PublishKind;
  label: string;
  siteUrl: string;
  config: { username?: string; collectionId?: string; blogId?: string; bodyField?: string };
  createdAt: string;
  lastUsedAt: string | null;
}

export interface Article {
  title: string;
  slug: string;
  html: string;
  markdown: string;
  description: string;
  question: string;
}

export interface SentDraft {
  /** Where the founder opens the draft to review and publish. */
  editUrl: string | null;
  /** The future public address, when the CMS knows it. */
  url: string | null;
}

export class PublishError extends Error {}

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

const MAX_CONNECTIONS = 5;

/** Checks the details against the CMS first, then saves. */
export async function addConnection(
  ownerId: string,
  input: { kind: PublishKind; siteUrl: string; secret: string; username?: string; collectionId?: string },
): Promise<PublishConnection> {
  const existing = await listConnections(ownerId);
  if (existing.length >= MAX_CONNECTIONS) throw new PublishError(`You can connect up to ${MAX_CONNECTIONS} places. Remove one first.`);
  const siteUrl = normalizeSite(input.kind, input.siteUrl);
  const draft: PublishConnection = {
    id: "",
    kind: input.kind,
    label: "",
    siteUrl,
    config: { username: input.username?.trim() || undefined, collectionId: input.collectionId?.trim() || undefined },
    createdAt: "",
    lastUsedAt: null,
  };
  const secret = input.secret.trim();
  if (input.kind !== "webhook" && !secret) throw new PublishError("Paste the key or password.");
  if (input.kind === "wordpress" && !draft.config.username) throw new PublishError("Add your WordPress username.");
  if (input.kind === "webflow" && !draft.config.collectionId) throw new PublishError("Add the blog collection ID.");
  const found = await test(draft, secret);
  draft.config = { ...draft.config, ...found.config };
  const { data, error } = await createAdminClient()
    .from("publish_connections")
    .insert({ owner_id: ownerId, kind: input.kind, label: found.label, site_url: siteUrl, config: draft.config, secret: seal(secret) })
    .select(COLS)
    .single();
  if (error || !data) throw new PublishError("Couldn't save the connection. Try again.");
  return toConn(data as Row);
}

function normalizeSite(kind: PublishKind, raw: string): string {
  let s = raw.trim();
  if (kind === "shopify" && !/^https?:\/\//i.test(s)) s = `https://${s}`;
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
  /* people paste the Ghost Admin link (…/ghost/#/dashboard): keep the site part */
  if (kind === "ghost") return `${u.origin}${u.pathname.replace(/\/ghost(\/.*)?$/i, "").replace(/\/+$/, "")}`;
  return `${u.origin}${u.pathname.replace(/\/+$/, "")}`;
}

/* ── per CMS ──────────────────────────────────────────── */
async function call(url: string, init: { method?: string; headers?: Record<string, string>; body?: string }, what: string) {
  const res = await safeFetch(url, { timeoutMs: 20_000, maxBytes: 1_000_000, redirectsLeft: 2, method: init.method, headers: init.headers, body: init.body }).catch((e: unknown) => {
    throw new PublishError(`Couldn't reach ${what}${e instanceof Error && /private|blocked|Invalid/i.test(e.message) ? " (that address isn't allowed)" : ""}.`);
  });
  let json: unknown = null;
  try {
    json = res.body ? JSON.parse(res.body) : null;
  } catch {
    json = null;
  }
  return { ok: res.ok, status: res.status, json: json as Record<string, unknown> | null, text: res.body };
}

function authError(status: number, what: string): PublishError {
  if (status === 401 || status === 403) return new PublishError(`${what} said the key or password is wrong, or lacks permission.`);
  if (status === 404) return new PublishError(`${what} didn't answer at that address. Check it.`);
  return new PublishError(`${what} answered with an error (HTTP ${status}).`);
}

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

async function test(c: PublishConnection, secret: string): Promise<{ label: string; config: PublishConnection["config"] }> {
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
    case "webflow": {
      const r = await call(`https://api.webflow.com/v2/collections/${encodeURIComponent(c.config.collectionId ?? "")}`, { headers: { Authorization: `Bearer ${secret}`, accept: "application/json" } }, "Webflow");
      if (!r.ok) throw authError(r.status, "Webflow");
      const fields = (r.json?.fields ?? []) as { slug: string; type: string }[];
      const body = fields.find((f) => f.type === "RichText");
      if (!body) throw new PublishError("That Webflow collection has no rich-text field for the article body.");
      return { label: `Webflow · ${String(r.json?.displayName ?? host)}`, config: { bodyField: body.slug } };
    }
    case "shopify": {
      if (!/\.myshopify\.com$/i.test(host)) throw new PublishError("Use your store's yourstore.myshopify.com address.");
      const r = await call(`${c.siteUrl}/admin/api/${SHOPIFY_API}/blogs.json`, { headers: { "X-Shopify-Access-Token": secret } }, "Shopify");
      if (!r.ok) throw authError(r.status, "Shopify");
      const blogs = (r.json?.blogs ?? []) as { id: number; title: string }[];
      if (!blogs.length) throw new PublishError("This store has no blog yet. Add one in Shopify (Online Store → Blog posts), then connect.");
      return { label: `Shopify · ${blogs[0].title}`, config: { blogId: String(blogs[0].id) } };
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
export async function sendDraft(ownerId: string, connectionId: string, a: Article): Promise<SentDraft & { label: string; kind: PublishKind }> {
  const found = await getWithSecret(ownerId, connectionId);
  if (!found) throw new PublishError("That connection is gone. Connect again in Settings → Connections.");
  const { conn: c, secret } = found;
  let out: SentDraft;
  switch (c.kind) {
    case "wordpress": {
      const r = await call(
        `${c.siteUrl}/wp-json/wp/v2/posts`,
        {
          method: "POST",
          headers: { Authorization: `Basic ${Buffer.from(`${c.config.username}:${secret.replace(/\s+/g, "")}`).toString("base64")}`, "Content-Type": "application/json" },
          body: JSON.stringify({ title: a.title, content: a.html, excerpt: a.description, slug: a.slug, status: "draft" }),
        },
        "WordPress",
      );
      if (!r.ok) throw authError(r.status, "WordPress");
      const id = r.json?.id;
      out = { editUrl: id ? `${c.siteUrl}/wp-admin/post.php?post=${id}&action=edit` : `${c.siteUrl}/wp-admin/edit.php?post_status=draft`, url: null };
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
          body: JSON.stringify({ isArchived: false, isDraft: true, fieldData: { name: a.title, slug: a.slug, [field]: a.html } }),
        },
        "Webflow",
      );
      if (!r.ok) throw r.status === 400 ? new PublishError(`Webflow refused the item: ${String((r.json?.message as string) ?? "check the collection's required fields")}.`) : authError(r.status, "Webflow");
      out = { editUrl: null, url: null };
      break;
    }
    case "shopify": {
      const r = await call(
        `${c.siteUrl}/admin/api/${SHOPIFY_API}/blogs/${c.config.blogId}/articles.json`,
        {
          method: "POST",
          headers: { "X-Shopify-Access-Token": secret, "Content-Type": "application/json" },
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
