/* ── Article images ─────────────────────────────────────────────────────
   Every image ends up in our public bucket (content-images, migration
   023), so the page keeps its pictures wherever it is published:

     photos   free stock photos: Pexels when PEXELS_API_KEY is set (pro
              quality), else Creative Commons photographs (Openverse, no
              key); copied in with their credit as the caption
     cover    a branded cover drawn from the title and the brand's logo
              (next/og), free and instant
     ai       an illustration from Gemini's image model (needs Google
              billing on; until then it says so plainly)
     upload   the person's own file
   ───────────────────────────────────────────────────────────────────── */

import { assertPublicHost } from "@/lib/net-guard";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "content-images";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

export interface PhotoResult {
  id: string;
  url: string;
  thumb: string;
  title: string;
  credit: string;
  width: number | null;
  height: number | null;
}

/** Free photos for a phrase (Creative Commons, commercial use allowed). */
/* A page's search phrase ("VEJA vs Adidas sustainable casual sneakers") is
   too narrow for a photo library: on no results, try plainer versions
   (no brand names: the last two words, then the last one). */
export async function searchPhotos(q: string): Promise<{ photos: PhotoResult[]; query: string }> {
  const words = q.replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).filter(Boolean);
  const plain = words.filter((w) => !/^(vs|versus|and|or|for|the|a|an|of|in|on|with|to|best|top|20\d\d)$/i.test(w) && !/^\p{Lu}{2,}$|^\p{Lu}\p{Ll}+$/u.test(w));
  /* the library matches any word of a long phrase, so short beats long */
  const tries = [q, plain.slice(-2).join(" "), plain.slice(-1).join(" ")]
    .map((t) => t.trim())
    .filter((t, i, all) => t.length >= 2 && all.indexOf(t) === i);
  const search = process.env.PEXELS_API_KEY ? searchPexels : searchOpenverse;
  for (const t of tries) {
    const found = await search(t);
    if (found.length) return { photos: found, query: t };
  }
  return { photos: [], query: q };
}

/* Pexels: professional stock photos, free for commercial use, no credit
   required (we still caption the photographer). Needs a free key. */
async function searchPexels(q: string): Promise<PhotoResult[]> {
  const params = new URLSearchParams({ query: q, per_page: "18", orientation: "landscape" });
  const res = await fetch(`https://api.pexels.com/v1/search?${params}`, {
    headers: { Authorization: process.env.PEXELS_API_KEY ?? "" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return searchOpenverse(q);
  const data = (await res.json()) as { photos?: { id: number; alt?: string; photographer?: string; width?: number; height?: number; src?: Record<string, string> }[] };
  return (data.photos ?? [])
    .map((p) => {
      const title = (p.alt || q).slice(0, 120);
      return {
        id: `px${p.id}`,
        url: p.src?.large2x || p.src?.large || "",
        thumb: p.src?.medium || p.src?.small || "",
        title,
        credit: `Photo by ${p.photographer || "unknown"} on Pexels`,
        width: p.width ?? null,
        height: p.height ?? null,
      };
    })
    .filter((p) => /^https:\/\//.test(p.url));
}

/* Openverse: Creative Commons photographs (no key; plainer quality). */
async function searchOpenverse(q: string): Promise<PhotoResult[]> {
  const params = new URLSearchParams({ q, page_size: "18", license_type: "commercial", mature: "false", category: "photograph" });
  const res = await fetch(`https://api.openverse.org/v1/images/?${params}`, {
    headers: { "User-Agent": "Prominelle/1.0 (content images)" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(res.status === 429 ? "Photo search is busy. Try again in a minute." : "Photo search is unavailable right now.");
  const data = (await res.json()) as { results?: Record<string, unknown>[] };
  return (data.results ?? [])
    .map((r) => {
      const license = `${String(r.license ?? "").toUpperCase()}${r.license_version ? ` ${r.license_version}` : ""}`.trim();
      const creator = typeof r.creator === "string" && r.creator ? r.creator : "unknown";
      const title = typeof r.title === "string" ? r.title.slice(0, 120) : "Photo";
      return {
        id: String(r.id ?? ""),
        url: String(r.url ?? ""),
        thumb: String(r.thumbnail ?? r.url ?? ""),
        title,
        credit: `Photo: “${title}” by ${creator}, ${license === "CC0" || license.startsWith("PDM") ? "public domain" : `CC ${license.replace(/^CC\s*/, "")}`} (via Openverse)`,
        width: typeof r.width === "number" ? r.width : null,
        height: typeof r.height === "number" ? r.height : null,
      };
    })
    .filter((p) => /^https:\/\//.test(p.url));
}

/* Fetch an image from the web, re-checking every redirect hop. */
async function fetchImage(url: string): Promise<{ bytes: ArrayBuffer; type: string }> {
  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    const u = new URL(current);
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Unsupported image address.");
    await assertPublicHost(u.hostname);
    const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "Mozilla/5.0 Prominelle/1.0" } });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current).toString();
      continue;
    }
    if (!res.ok) throw new Error("That image couldn't be loaded.");
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!TYPES.has(type)) throw new Error("That isn't a PNG, JPG, WebP or GIF image.");
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength > MAX_BYTES) throw new Error("That image is over 5 MB.");
    return { bytes, type };
  }
  throw new Error("Too many redirects.");
}

/** Store bytes in the public bucket; returns the public URL. */
export async function storeImage(input: { ownerId: string; pieceId: string; bytes: ArrayBuffer; type: string; name: string }): Promise<string> {
  if (!TYPES.has(input.type)) throw new Error("Use a PNG, JPG, WebP or GIF image.");
  if (input.bytes.byteLength > MAX_BYTES) throw new Error("Images must be 5 MB or less.");
  const ext = input.type === "image/jpeg" ? "jpg" : input.type.split("/")[1];
  const path = `${input.ownerId}/${input.pieceId}/${Date.now().toString(36)}-${input.name.replace(/[^a-z0-9-]+/gi, "-").slice(0, 40) || "image"}.${ext}`;
  const db = createAdminClient();
  const { error } = await db.storage.from(BUCKET).upload(path, new Uint8Array(input.bytes), { contentType: input.type, upsert: false });
  if (error) throw new Error(`Couldn't save the image: ${error.message}`);
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function copyPhoto(input: { ownerId: string; pieceId: string; url: string }): Promise<string> {
  const { bytes, type } = await fetchImage(input.url);
  return storeImage({ ...input, bytes, type, name: "photo" });
}

/** An illustration from Gemini's image model. */
export async function generateIllustration(input: { ownerId: string; pieceId: string; prompt: string }): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI images aren't set up.");
  const brief = `${input.prompt}. Editorial illustration for a web article: clean, modern, soft natural light, realistic materials, no text, no letters, no logos, no watermark, 16:9.`;
  for (const model of ["gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"]) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: brief }] }], generationConfig: { responseModalities: ["IMAGE"] } }),
      signal: AbortSignal.timeout(90_000),
    }).catch(() => null);
    if (!res) continue;
    if (res.status === 429) {
      const body = await res.text();
      if (/quota|billing/i.test(body)) throw new Error("AI images need Google billing turned on for this Gemini key. Use a free photo or the cover for now.");
      continue;
    }
    if (!res.ok) continue;
    const data = (await res.json()) as { candidates?: { content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[] };
    const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part?.inlineData?.data) continue;
    const bytes = Buffer.from(part.inlineData.data, "base64");
    return storeImage({
      ownerId: input.ownerId,
      pieceId: input.pieceId,
      bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
      type: part.inlineData.mimeType ?? "image/png",
      name: "ai",
    });
  }
  throw new Error("The image model is busy. Try again in a minute, or use a free photo.");
}
