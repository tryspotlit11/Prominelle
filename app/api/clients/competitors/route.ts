import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getClient, saveClientCompetitors } from "@/lib/clients";
import { cleanRivals } from "@/lib/scan-setup";

/* Competitors → Manage: replace one brand's tracked competitors (names,
   websites, aliases). The report re-labels every saved answer with the new
   list straight away; weekly rescans use it from the next run. */
export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { clientId?: unknown; competitors?: unknown };
  if (typeof body.clientId !== "string" || !body.clientId) {
    return NextResponse.json({ error: "Brand missing." }, { status: 400 });
  }
  const client = await getClient(body.clientId, user.id);
  if (!client) return NextResponse.json({ error: "Brand not found." }, { status: 404 });

  /* your own brand is never your competitor */
  const own = [client.brand?.brandName, client.brandName].filter(Boolean).map((n) => n!.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const list = cleanRivals(body.competitors).filter((r) => !own.includes(r.name.toLowerCase().replace(/[^a-z0-9]/g, "")));
  const competitors = await saveClientCompetitors(client.id, user.id, list);
  if (!competitors) return NextResponse.json({ error: "Couldn't save. Try again." }, { status: 500 });
  return NextResponse.json({ competitors });
}
