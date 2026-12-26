/* ── Content pieces in the database (table content_pieces, migration 022) ──
   Server only. Every read and write is scoped to the owner, on top of the
   table's owner-only RLS.
   ───────────────────────────────────────────────────────────────────── */

import { createAdminClient } from "@/lib/supabase/admin";
import {
  defaultSettings,
  isFormat,
  type ContentPiece,
  type ContentSettings,
  type ContentStage,
  type ContentVersion,
  type FaqItem,
} from "./types";

const MAX_VERSIONS = 12;

function toPiece(row: Record<string, unknown>): ContentPiece {
  const format = isFormat(row.format) ? row.format : "listicle";
  const settings = { ...defaultSettings(format), ...((row.settings as Partial<ContentSettings>) ?? {}) };
  return {
    id: row.id as string,
    ownerId: row.owner_id as string,
    clientId: (row.client_id as string) ?? null,
    domain: row.domain as string,
    mode: row.mode === "optimize" ? "optimize" : "write",
    prompt: row.prompt as string,
    promptKey: (row.prompt_key as string) ?? null,
    keyword: row.keyword as string,
    format,
    settings,
    stage: row.stage as ContentStage,
    research: (row.research as ContentPiece["research"]) ?? null,
    outline: (row.outline as ContentPiece["outline"]) ?? null,
    title: (row.title as string) ?? null,
    body: (row.body as string) ?? null,
    meta: (row.meta as ContentPiece["meta"]) ?? null,
    faq: Array.isArray(row.faq) ? (row.faq as FaqItem[]) : [],
    versions: Array.isArray(row.versions) ? (row.versions as ContentVersion[]) : [],
    status: row.status === "published" ? "published" : "draft",
    publishedUrl: (row.published_url as string) ?? null,
    publishedAt: (row.published_at as string) ?? null,
    error: (row.error as string) ?? null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function createPiece(input: {
  ownerId: string;
  clientId: string | null;
  domain: string;
  mode: "write" | "optimize";
  prompt: string;
  promptKey: string | null;
  keyword: string;
  format: ContentPiece["format"];
  settings: ContentSettings;
}): Promise<ContentPiece> {
  const { data, error } = await createAdminClient()
    .from("content_pieces")
    .insert({
      owner_id: input.ownerId,
      client_id: input.clientId,
      domain: input.domain,
      mode: input.mode,
      prompt: input.prompt,
      prompt_key: input.promptKey,
      keyword: input.keyword,
      format: input.format,
      settings: input.settings,
      stage: "researching",
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(`Could not save the content: ${error?.message ?? "no row"}`);
  return toPiece(data);
}

export async function getPiece(id: string, ownerId: string): Promise<ContentPiece | null> {
  const { data } = await createAdminClient().from("content_pieces").select("*").eq("id", id).eq("owner_id", ownerId).maybeSingle();
  return data ? toPiece(data) : null;
}

/** The list view: everything but the heavy research. */
export async function listPieces(ownerId: string, domain?: string): Promise<ContentPiece[]> {
  let q = createAdminClient()
    .from("content_pieces")
    .select("id, owner_id, client_id, domain, mode, prompt, prompt_key, keyword, format, settings, stage, title, body, meta, faq, status, published_url, published_at, error, created_at, updated_at, versions, research")
    .eq("owner_id", ownerId)
    /* channel versions of a gap pack (lib/packs) are listed on the pack */
    .not("format", "like", "pack:%")
    .order("updated_at", { ascending: false })
    .limit(200);
  if (domain) q = q.eq("domain", domain);
  const { data } = await q;
  return (data ?? []).map((r) => toPiece({ ...r, versions: [] }));
}

export async function findMovePiece(ownerId: string, domain: string, moveId: string, legacyPromptKey?: string) {
  const query = () => createAdminClient().from("content_pieces").select("id")
    .eq("owner_id", ownerId).eq("domain", domain).order("updated_at", { ascending: false }).limit(1);
  const { data } = await query().contains("settings", { moveId }).maybeSingle();
  if (data || !legacyPromptKey) return data?.id as string | undefined;
  const { data: legacy } = await query().eq("prompt_key", legacyPromptKey).eq("mode", "write").is("settings->>moveId", null).maybeSingle();
  return legacy?.id as string | undefined;
}

export async function countPiecesSince(ownerId: string, sinceIso: string): Promise<number> {
  const { count } = await createAdminClient()
    .from("content_pieces")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", ownerId)
    .not("format", "like", "pack:%")
    .gte("created_at", sinceIso);
  return count ?? 0;
}

type Patch = Partial<{
  stage: ContentStage;
  research: ContentPiece["research"];
  outline: ContentPiece["outline"];
  title: string | null;
  body: string | null;
  meta: ContentPiece["meta"];
  faq: FaqItem[];
  status: "draft" | "published";
  publishedUrl: string | null;
  publishedAt: string | null;
  error: string | null;
  keyword: string;
  format: ContentPiece["format"];
  settings: ContentSettings;
}>;

export async function updatePiece(
  id: string,
  ownerId: string,
  patch: Patch,
  version?: { note: string; previous: ContentPiece },
): Promise<ContentPiece | null> {
  const row: Record<string, unknown> = {};
  const map: Record<string, string> = { publishedUrl: "published_url", publishedAt: "published_at" };
  for (const [k, v] of Object.entries(patch)) if (v !== undefined) row[map[k] ?? k] = v;
  /* keep the body as it was, so any change can be undone */
  if (version?.previous.body) {
    const entry: ContentVersion = {
      at: new Date().toISOString(),
      note: version.note,
      title: version.previous.title ?? "",
      body: version.previous.body,
    };
    row.versions = [entry, ...version.previous.versions].slice(0, MAX_VERSIONS);
  }
  const { data, error } = await createAdminClient()
    .from("content_pieces")
    .update(row)
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(`Could not save: ${error.message}`);
  return data ? toPiece(data) : null;
}

export async function deletePiece(id: string, ownerId: string): Promise<void> {
  await createAdminClient().from("content_pieces").delete().eq("id", id).eq("owner_id", ownerId);
}
