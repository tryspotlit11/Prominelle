/* ── Channel versions, kept in content_pieces (no schema change) ──────
   format = "pack:<channel>"; the normal content list and the monthly page
   quota skip these rows. A live link is published_url / published_at.
   ───────────────────────────────────────────────────────────────────── */

import { createAdminClient } from "@/lib/supabase/admin";
import { isChannel, type ChannelId, type PackId, type Version } from "./types";

const COLUMNS = "id, format, body, published_url, published_at, settings, updated_at";

function toVersion(r: Record<string, unknown>): Version | null {
  const channel = String(r.format).slice("pack:".length);
  if (!isChannel(channel)) return null;
  return {
    id: r.id as string,
    channel,
    body: (r.body as string) ?? "",
    liveUrl: (r.published_url as string) ?? null,
    liveAt: (r.published_at as string) ?? null,
    runs: Number((r.settings as { runs?: number } | null)?.runs ?? 1),
    updatedAt: r.updated_at as string,
  };
}

export async function listVersions(ownerId: string, domain: string, pack?: PackId): Promise<(Version & { pack: string })[]> {
  let q = createAdminClient()
    .from("content_pieces")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .eq("domain", domain)
    .like("format", "pack:%")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (pack) q = q.eq("prompt_key", `pack:${pack}`);
  const { data, error } = await q;
  if (error) throw new Error("Could not load your versions.");
  return (data ?? []).flatMap((r) => {
    const v = toVersion(r);
    return v ? [{ ...v, pack: String((r.settings as { pack?: string } | null)?.pack ?? "") }] : [];
  });
}

export async function saveVersion(input: {
  ownerId: string;
  clientId: string | null;
  domain: string;
  pack: PackId;
  channel: ChannelId;
  question: string;
  body: string;
  previous: Version | null;
}): Promise<Version> {
  const db = createAdminClient();
  const settings = { pack: input.pack, runs: (input.previous?.runs ?? 0) + 1 };
  const query = input.previous
    ? db.from("content_pieces").update({ body: input.body, settings }).eq("id", input.previous.id).eq("owner_id", input.ownerId)
    : db.from("content_pieces").insert({
        owner_id: input.ownerId,
        client_id: input.clientId,
        domain: input.domain,
        mode: "write",
        prompt: input.question,
        prompt_key: `pack:${input.pack}`,
        keyword: input.question.slice(0, 90),
        format: `pack:${input.channel}`,
        settings,
        stage: "ready",
        body: input.body,
      });
  const { data, error } = await query.select(COLUMNS).single();
  const saved = data && toVersion(data);
  if (error || !saved) throw new Error("Could not save it. Try again.");
  return saved;
}

export async function setLiveUrl(ownerId: string, id: string, url: string | null): Promise<Version | null> {
  const { data } = await createAdminClient()
    .from("content_pieces")
    .update({ published_url: url, published_at: url ? new Date().toISOString() : null, status: url ? "published" : "draft" })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .like("format", "pack:%")
    .select(COLUMNS)
    .maybeSingle();
  return data ? toVersion(data) : null;
}
