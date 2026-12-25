import { NextRequest, NextResponse } from "next/server";
import { GET as noStream } from "@/app/api/mcp/route";
import { requestOrigin } from "@/lib/request-origin";

/* The short address people paste: tryspotlit.com/mcp. A person who opens it
   in a browser lands on the connect steps instead of an error. */
export { POST, DELETE, OPTIONS } from "@/app/api/mcp/route";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  if ((req.headers.get("accept") ?? "").includes("text/html")) return NextResponse.redirect(new URL("/app/settings/connections#ai", requestOrigin(req.headers)));
  return noStream();
}
