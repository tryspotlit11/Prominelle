import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCategoryLeaderboard } from "@/lib/leaderboard";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const category = req.nextUrl.searchParams.get("category");
  const domain = req.nextUrl.searchParams.get("domain");

  if (!category || !domain) {
    return NextResponse.json(
      { error: "category and domain required" },
      { status: 400 },
    );
  }

  const leaderboard = await getCategoryLeaderboard(category, domain);
  return NextResponse.json(leaderboard);
}
