import { NextRequest, NextResponse } from "next/server";
import { createKey, listKeys, revokeKey } from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/auth";

/* Personal keys for the Prominelle MCP.
   GET                → { keys }
   POST   { name }    → { key, row }   (the plain key, shown once)
   DELETE { id }      → { ok } */

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json({ keys: await listKeys(user.id) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { name?: unknown } | null;
  try {
    return NextResponse.json(await createKey(user.id, typeof body?.name === "string" ? body.name : "My AI"));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't create the key." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== "string") return NextResponse.json({ error: "Key not found" }, { status: 404 });
  await revokeKey(user.id, body.id);
  return NextResponse.json({ ok: true });
}
