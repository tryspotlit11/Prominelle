import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getActiveClientId, setActiveClientId } from "@/lib/active-client";
import { deleteClient, listClients, updateClient, getClient } from "@/lib/clients";
import { getEntitlements } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const clients = await listClients(user.id);
  return NextResponse.json({ clients });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid brand." }, { status: 400 });
  }
  try {
    const result = await deleteClient(id, user.id);
    if (result === "busy") {
      return NextResponse.json({ error: "A scan or email is finishing. Try again in a few minutes." }, { status: 409 });
    }
    if (await getActiveClientId() === id) await setActiveClientId(null);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Could not delete this brand. Try again." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { id, trackingEnabled, displayName, status } = body as {
    id?: string;
    trackingEnabled?: boolean;
    displayName?: string | null;
    status?: "active" | "paused" | "archived";
  };

  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  // Ownership check before any write.
  const existing = await getClient(id, user.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  /* Weekly tracking is a paid feature — enforce it here, not just in the
     UI, or the toggle is a client-side suggestion. */
  if (trackingEnabled === true) {
    const ent = await getEntitlements(user.id);
    if (!canAccess(ent.planId, "tracking")) {
      return NextResponse.json(
        {
          error: "Weekly tracking is available on Pro and Team.",
          upgradeUrl: "/app/upgrade?feature=tracking",
        },
        { status: 402 },
      );
    }
  }

  const updated = await updateClient(id, user.id, {
    ...(trackingEnabled !== undefined ? { trackingEnabled } : {}),
    ...(displayName !== undefined ? { displayName } : {}),
    ...(status !== undefined ? { status } : {}),
  });

  if (!updated) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  return NextResponse.json({ client: updated });
}
