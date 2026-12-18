/* ── Personal API keys for the Spotlit MCP (18 Dec, step 7) ──────────
   A key lets the founder's own AI (Claude Code, Cursor, VS Code,
   Windsurf) read their tracking data and moves. Only a SHA-256 hash is
   stored; the key is shown once. Revoked keys stop at once. */

import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
}

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const MAX_KEYS = 5;

export async function listKeys(ownerId: string): Promise<ApiKey[]> {
  const { data, error } = await createAdminClient()
    .from("api_keys")
    .select("id, name, prefix, created_at, last_used_at")
    .eq("owner_id", ownerId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  if (error) return [];
  return (data ?? []).map((r) => ({ id: r.id as string, name: r.name as string, prefix: r.prefix as string, createdAt: r.created_at as string, lastUsedAt: (r.last_used_at as string) || null }));
}

/** Returns the plain key once; only its hash is kept. */
export async function createKey(ownerId: string, name: string): Promise<{ key: string; row: ApiKey }> {
  const existing = await listKeys(ownerId);
  if (existing.length >= MAX_KEYS) throw new Error(`You have ${MAX_KEYS} keys already. Revoke one first.`);
  const key = `sl_${randomBytes(30).toString("base64url")}`;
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

/** The owner of a live key, or null. Marks it used (at most every 10 min). */
export async function ownerOfKey(key: string): Promise<string | null> {
  if (!/^sl_[A-Za-z0-9_-]{30,60}$/.test(key)) return null;
  const db = createAdminClient();
  const { data } = await db.from("api_keys").select("id, owner_id, last_used_at").eq("key_hash", hash(key)).is("revoked_at", null).maybeSingle();
  if (!data) return null;
  const last = data.last_used_at ? Date.parse(data.last_used_at as string) : 0;
  if (Date.now() - last > 10 * 60_000) await db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return data.owner_id as string;
}
