import { NextRequest, NextResponse } from "next/server";
import {
  runCrawlerCheck,
  runLlmsTxt,
  runSchemaGenerator,
  type ToolId,
} from "@/lib/tools";
import { BlockedHostError } from "@/lib/net-guard";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const maxDuration = 30;

const VALID: ToolId[] = [
  "ai-crawler-check",
  "llms-txt",
  "schema-generator",
  "robots-txt",
];

/* Unauthenticated and it makes our server fetch a stranger's URL, so the
   limit is real: 10 runs per IP per 10 minutes. */
const LIMIT = 10;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const gate = rateLimit(`tools:${ip}`, LIMIT, WINDOW_MS);

  if (!gate.ok) {
    return NextResponse.json(
      {
        error: "Too many requests. Try again in a few minutes.",
        resetAt: gate.resetAt,
      },
      { status: 429 },
    );
  }

  let body: { tool?: string; domain?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { tool, domain } = body;

  if (!tool || !VALID.includes(tool as ToolId)) {
    return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
  }
  if (!domain || !domain.trim()) {
    return NextResponse.json({ error: "Domain is required" }, { status: 400 });
  }

  try {
    switch (tool as ToolId) {
      case "ai-crawler-check":
      case "robots-txt": {
        const result = await runCrawlerCheck(domain);
        return NextResponse.json(result);
      }
      case "llms-txt": {
        const result = await runLlmsTxt(domain);
        return NextResponse.json(result);
      }
      case "schema-generator": {
        const result = await runSchemaGenerator(domain);
        return NextResponse.json(result);
      }
    }
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return NextResponse.json(
        { error: "That domain could not be reached." },
        { status: 400 },
      );
    }
    console.error(`[tools/${tool}] failed:`, err);
    return NextResponse.json(
      { error: "Check failed. Please try again." },
      { status: 500 },
    );
  }
}
