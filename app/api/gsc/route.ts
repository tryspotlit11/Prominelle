import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteGscConnection } from "@/lib/gsc";

/* Disconnect Search Console (revokes the token at Google too). */
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await deleteGscConnection(user.id).catch(() => {});
  return NextResponse.json({ ok: true });
}
