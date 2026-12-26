/* ── Personal API keys for the Prominelle MCP (18 Dec, step 7) ──────────
   A key lets the founder's own AI (Claude Code, Cursor, VS Code,
   Windsurf) read their tracking data and moves. Only a SHA-256 hash is
   stored; the key is shown once. Revoked keys stop at once. */

import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { CODE_TTL_MS, sealCode } from "@/lib/mcp/oauth";

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
}

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const MAX_KEYS = 20;
/* A row with this prefix is a one-time connect code, not a key yet. */
const CODE = "oauth_code";
const newKey = () => `sl_${randomBytes(30).toString("base64url")}`;

export async function listKeys(ownerId: string): Promise<ApiKey[]> {
  const { data, error } = await createAdminClient()
    .from("api_keys")
    .select("id, name, prefix, created_at, last_used_at")
    .eq("owner_id", ownerId)
    .is("revoked_at", null)
    .neq("prefix", CODE)
    .order("created_at", { ascending: false });
  if (error) return [];
  return (data ?? []).map((r) => ({ id: r.id as string, name: r.name as string, prefix: r.prefix as string, createdAt: r.created_at as string, lastUsedAt: (r.last_used_at as string) || null }));
}

/** Returns the plain key once; only its hash is kept. */
export async function createKey(ownerId: string, name: string): Promise<{ key: string; row: ApiKey }> {
  const existing = await listKeys(ownerId);
  if (existing.length >= MAX_KEYS) throw new Error(`You have ${MAX_KEYS} connections already. Remove one first.`);
  const key = newKey();
  const prefix = key.slice(0, 10);
  const { data, error } = await createAdminClient()
    .from("api_keys")
    .insert({ owner_id: ownerId, name: name.trim().slice(0, 40) || "My AI", prefix, key_hash: hash(key) })
    .select("id, name, prefix, created_at, last_used_at")
    .single();
  if (error || !data) throw new Error(/api_keys/.test(error?.message ?? "") ? "Keys need a database update (migration 027)." : "Couldn't create the key. Try again.");
  return { key, row: { id: data.id as string, name: data.name as string, prefix: data.prefix as string, createdAt: data.created_at as string, lastUsedAt: null } };
}

export async function revokeKey(ownerId: string, id: string): Promise<void> {
  await createAdminClient().from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("id", id).eq("owner_id", ownerId);
}

/** Allow pressed: a code that works once, for five minutes. */
export async function createCode(ownerId: string, name: string, o: { clientId: string; redirect: string; challenge: string }): Promise<string> {
  if ((await listKeys(ownerId)).length >= MAX_KEYS) throw new Error(`You have ${MAX_KEYS} connections already.`);
  const db = createAdminClient();
  /* codes nobody used */
  await db.from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("owner_id", ownerId).eq("prefix", CODE).is("revoked_at", null).lt("created_at", new Date(Date.now() - CODE_TTL_MS).toISOString());
  const code = sealCode({ ...o, nonce: randomBytes(16).toString("base64url") });
  const { error } = await db.from("api_keys").insert({ owner_id: ownerId, name: name.slice(0, 40), prefix: CODE, key_hash: hash(code) });
  if (error) throw new Error("Couldn't connect. Try again.");
  return code;
}

/** Swaps a code for a key in one update, so a second try finds nothing. */
export async function redeemCode(code: string): Promise<string | null> {
  const key = newKey();
  const { data, error } = await createAdminClient()
    .from("api_keys")
    .update({ key_hash: hash(key), prefix: key.slice(0, 10) })
    .eq("key_hash", hash(code))
    .eq("prefix", CODE)
    .is("revoked_at", null)
    .gt("created_at", new Date(Date.now() - CODE_TTL_MS).toISOString())
    .select("id");
  return !error && data?.length === 1 ? key : null;
}

/** The AI app logged out: its key stops working. */
export async function revokeByKey(key: string): Promise<void> {
  if (!key.startsWith("sl_")) return;
  await createAdminClient().from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("key_hash", hash(key)).is("revoked_at", null);
}

/** The owner of a live key, or null. Marks it used (at most every 10 min). */
export async function ownerOfKey(key: string): Promise<string | null> {
  if (!/^sl_[A-Za-z0-9_-]{30,60}$/.test(key)) return null;
  const db = createAdminClient();
  const { data, error } = await db.from("api_keys").select("id, owner_id, last_used_at").eq("key_hash", hash(key)).is("revoked_at", null).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const last = data.last_used_at ? Date.parse(data.last_used_at as string) : 0;
  if (Date.now() - last > 10 * 60_000) await db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return data.owner_id as string;
}
