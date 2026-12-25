import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { getGscQueries } from "@/lib/gsc";
import { researchPrompts } from "@/lib/prompt-research";
import { rateLimit } from "@/lib/rate-limit";
import { listBrandScans } from "@/lib/moves/store";
import { trackedSet } from "@/lib/tracking";

/* Prompt research: buyer questions to track, with a real demand hint.
   POST { domain, seed? } → { ideas } */

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; seed?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  if (!rateLimit(`research:${user.id}`, 10, 3_600_000).ok) return NextResponse.json({ error: "That's a lot of research this hour. Try again later." }, { status: 429 });

  const scans = await listBrandScans(user.id, client.domain, 1).catch(() => []);
  const latest = scans[0];
  const b = client.brand;
  const gsc = await getGscQueries(user.id, client.domain).catch(() => []);
  try {
    const ideas = await researchPrompts({
      brand: b?.brandName || client.brandName || client.displayName || client.domain,
      domain: client.domain,
      nounPhrase: b?.nounPhrase || b?.category || latest?.category || "",
      audience: b?.audience || "",
      useCases: b?.useCases ?? [],
      problems: b?.problems ?? [],
      rivals: client.competitors.map((r) => r.name).slice(0, 6),
      tracked: (await trackedSet(client)).questions.map((q) => q.question),
      seed: typeof body?.seed === "string" ? body.seed : "",
      gscQueries: gsc.map((q) => q.query),
    });
    return NextResponse.json({ ideas, gsc: gsc.length > 0 });
  } catch (err) {
    console.error("[prompts/research]", err);
    return NextResponse.json({ error: "Couldn't find questions this time. Try again in a minute." }, { status: 500 });
  }
}
