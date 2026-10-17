import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { searchPhotos } from "@/lib/content/images";
import { rateLimit } from "@/lib/rate-limit";

/* Free photo search for the editor's image dialog (Openverse, Creative
   Commons with commercial use allowed). */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const gate = rateLimit(`content-photos:${user.id}`, 40, 10 * 60 * 1000);
  if (!gate.ok) return NextResponse.json({ error: "Too many searches. Wait a few minutes." }, { status: 429 });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ photos: [] });
  try {
    return NextResponse.json(await searchPhotos(q));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Photo search failed." }, { status: 503 });
  }
}
