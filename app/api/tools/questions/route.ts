import { NextRequest, NextResponse } from "next/server";
import { findQuestions } from "@/lib/question-finder";
import { BlockedHostError } from "@/lib/net-guard";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 45;

/* No account, and each run reads a site and calls a model: a tighter limit
   than the file tools. */
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  if (!rateLimit(`questions:${clientIp(req.headers)}`, LIMIT, WINDOW_MS).ok) {
    return NextResponse.json({ error: "Too many tries. Wait a few minutes and try again." }, { status: 429 });
  }
  let domain: unknown;
  try {
    domain = (await req.json())?.domain;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (typeof domain !== "string" || !domain.includes(".") || domain.length > 200) {
    return NextResponse.json({ error: "Enter a website, like yourproduct.com." }, { status: 400 });
  }
  try {
    return NextResponse.json(await findQuestions(domain));
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return NextResponse.json({ error: "We could not reach that website." }, { status: 400 });
    }
    console.error("[tools/questions] failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
