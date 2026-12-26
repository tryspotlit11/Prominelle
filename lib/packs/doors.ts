/* ── Open doors: how can you get onto each page AI reads? ─────────────
   Cold email to list authors mostly gets no reply. Many pages say on the
   page how they take new entries; we read that instead of guessing.
   Every fetch goes through safeFetch. Cached a week per page.
   ───────────────────────────────────────────────────────────────────── */

import * as cheerio from "cheerio";
import { unstable_cache } from "next/cache";
import { safeFetch } from "@/lib/net-guard";
import { pageOwner } from "@/lib/moves/contact";
import type { Door, DoorKind } from "./types";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const OPEN = /submit (your|a|an) (tool|product|company|startup|app)|add your (tool|product)|suggest a (tool|product)|get (your (ai )?(tool|product|company|saas)[^.]{0,30})?(featured|listed)|list your (tool|product)/i;
const PAID = /affiliate (link|commission|disclosure|partner)|we may (earn|receive) (a )?commission|earn a commission|sponsored (placement|listing|post)|paid placement|advertise with us|media kit/i;
const DOOR_LINK = /submit|add-tool|get-listed|get-featured|advertise|sponsor|write-for|contact/i;

type Read = { kind: DoorKind; proof?: string; link?: string };

async function read(url: string): Promise<Read> {
  const res = await safeFetch(url, { timeoutMs: 8000, maxBytes: 1_500_000, headers: { "User-Agent": UA, Accept: "text/html" } }).catch(() => null);
  /* thrown, so a bad moment is not cached for a week */
  if (!res?.ok) throw new Error(`could not read ${url}: ${res?.status ?? "no answer"}`);
  const $ = cheerio.load(res.body);
  $("script,style,noscript,svg").remove();
  /* menu words are not "their page says" */
  const menu = $("nav a, header a, footer a").toArray().map((a) => $(a).text().trim()).find((l) => OPEN.test(l));
  const text = $("body").text().replace(/\s+/g, " ");
  const links = $("a[href]")
    .toArray()
    .map((a) => ({ href: $(a).attr("href") ?? "", label: $(a).text().trim() }))
    .filter((a) => DOOR_LINK.test(a.href) && !/reddit\.com\/submit|facebook|twitter|linkedin/.test(a.href));
  links.sort((a, b) => Number(/contact/i.test(a.href)) - Number(/contact/i.test(b.href)));
  let link: string | undefined;
  try {
    if (links[0]) link = new URL(links[0].href, res.finalUrl || url).toString();
    if (link && !/^https?:/.test(link)) link = undefined;
  } catch {
    link = undefined;
  }
  $("nav,header,footer").remove();
  const body = $("body").text().replace(/\s+/g, " ");
  /* whole words around the match */
  const quote = (m: RegExpMatchArray) => {
    const at = m.index ?? 0;
    const cut = body.slice(Math.max(0, at - 30), at + m[0].length + 40);
    return `…${cut.replace(/^\S*\s/, "").replace(/\s\S*$/, "")}…`;
  };
  const open = body.match(OPEN);
  const paid = body.match(PAID);
  if (open) return { kind: "open", proof: quote(open), link };
  if (menu) return { kind: "open", proof: `Menu link “${menu}”`, link };
  if (paid) return { kind: "paid", proof: quote(paid), link };
  if (OPEN.test(text)) return { kind: "open", link };
  return { kind: "ask", link };
}

const cached = unstable_cache(
  async (url: string, brand: string, domain: string): Promise<Read> => {
    const found = await read(url);
    /* a stated way in wins: writers who sell places often name themselves too */
    if (found.kind === "open" || found.kind === "paid") return found;
    const owner = await pageOwner(url, brand, domain).catch(() => null);
    if (!owner?.vendor) return found;
    return { kind: "rival", proof: `${owner.vendor} is on its own list` };
  },
  ["pack-door-v3"],
  { revalidate: 7 * 24 * 3600 },
);

export async function findDoors(
  pages: { url: string; title: string; domain: string; cited: number }[],
  brand: { name: string; domain: string },
  rivalDomains: string[],
): Promise<Door[]> {
  const rivals = rivalDomains.map((d) => d.toLowerCase().replace(/^www\./, "")).filter(Boolean);
  const doors = await Promise.all(
    pages.map(async (p): Promise<Door | null> => {
      const d = p.domain;
      /* AI vendors' help pages are not a place anyone can join */
      if (/(^|\.)(openai\.com|chatgpt\.com|google\.com)$/.test(d)) return null;
      if (/(^|\.)(reddit\.com|quora\.com)$/.test(d)) return { ...p, kind: "community" };
      if (/(^|\.)(youtube\.com|youtu\.be)$/.test(d)) return { ...p, kind: "video" };
      if (rivals.some((r) => d === r || d.endsWith(`.${r}`))) return { ...p, kind: "rival" };
      const read = await cached(p.url, brand.name, brand.domain).catch((err): Read => {
        console.warn("[packs] door:", err instanceof Error ? err.message : err);
        return { kind: "unknown" };
      });
      return { ...p, ...read };
    }),
  );
  const order: DoorKind[] = ["open", "paid", "community", "video", "ask", "unknown", "rival"];
  return doors.filter((d): d is Door => d !== null).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.cited - a.cited);
}
