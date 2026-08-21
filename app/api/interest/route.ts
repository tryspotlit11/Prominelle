import { NextResponse, type NextRequest } from "next/server";
import { createRouteClient } from "@/lib/supabase/route";

export async function POST(request: NextRequest) {
  const response = NextResponse.next();
  const supabase = createRouteClient(request, response);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const feature = typeof body?.feature === "string" ? body.feature.slice(0, 64) : null;

  if (!feature) {
    return NextResponse.json({ error: "feature required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("feature_interest")
    .upsert(
      { user_id: user.id, email: user.email ?? "", feature },
      { onConflict: "user_id,feature", ignoreDuplicates: true },
    );

  if (error) {
    console.error("feature_interest upsert:", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
