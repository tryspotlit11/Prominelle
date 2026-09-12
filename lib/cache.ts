import { createAdminClient } from "@/lib/supabase/admin";
import type { Citation } from "./gemini";

export interface CategoryCacheEntry {
  category: string;
  sourceList: Citation[];
  fanOutQueries: string[];
  responses: { question: string; text: string; citations: Citation[] }[];
  createdAt: string;
}

const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/* Bump whenever the shape of a cached answer changes. Old rows then never
   match a lookup, so a format change cannot serve a stale answer into a new
   scan. Without this the discovery question kept returning the search API's
   one-sentence summary — and a zero broad score with it — for a week after
   the scan started generating ranked lists.

   v2 · answers are LLM-generated ranked lists, not search-API summaries */
const CACHE_VERSION = "v2";

function versionedKey(category: string): string {
  return `${CACHE_VERSION}:${category.toLowerCase().trim()}`;
}

export async function getCategoryCache(category: string): Promise<CategoryCacheEntry | null> {
  const normalized = versionedKey(category);
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("category_cache")
    .select("*")
    .eq("category", normalized)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return null;

  const age = Date.now() - new Date(data.created_at).getTime();
  if (age > TTL_MS) return null;

  return {
    category: data.category,
    sourceList: data.source_list || [],
    fanOutQueries: data.fan_out_queries || [],
    responses: data.responses || [],
    createdAt: data.created_at,
  };
}

export async function setCategoryCache(
  category: string,
  sourceList: Citation[],
  fanOutQueries: string[],
  responses: { question: string; text: string; citations: Citation[] }[]
): Promise<void> {
  const normalized = versionedKey(category);
  const supabase = createAdminClient();

  const { error } = await supabase.from("category_cache").upsert(
    {
      category: normalized,
      source_list: sourceList,
      fan_out_queries: fanOutQueries,
      responses,
      created_at: new Date().toISOString(),
    },
    { onConflict: "category" }
  );

  if (error) {
    console.error("Cache write failed:", error);
  }
}
