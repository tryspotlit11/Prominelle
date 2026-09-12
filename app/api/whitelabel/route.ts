import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import {
  getWhitelabelForUser,
  updateWhitelabel,
} from "@/lib/whitelabel";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const config = await getWhitelabelForUser(user.id);
  return NextResponse.json({ whitelabel: config });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ent = await getEntitlements(user.id);
  if (!ent.features.whitelabel) {
    return NextResponse.json(
      { error: "White-label is a Team feature", upgradeUrl: "/app/upgrade?feature=whitelabel" },
      { status: 402 },
    );
  }

  const body = await req.json();
  const patch: Partial<{ name: string; logo: string; color: string }> = {};

  if (typeof body.name === "string") patch.name = body.name.trim().slice(0, 100);
  if (typeof body.logo === "string") patch.logo = body.logo.trim().slice(0, 2000);
  if (typeof body.color === "string") {
    const hex = body.color.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) patch.color = hex;
  }

  const ok = await updateWhitelabel(user.id, patch);
  if (!ok) return NextResponse.json({ error: "Update failed" }, { status: 500 });

  const config = await getWhitelabelForUser(user.id);
  return NextResponse.json({ whitelabel: config });
}
