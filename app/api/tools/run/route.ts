import { NextRequest, NextResponse } from "next/server";
import { BlockedHostError } from "@/lib/net-guard";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { findTool } from "@/lib/free-tools/catalog";
import { ToolInputError } from "@/lib/free-tools/http";
import { HEAVY, RUN } from "@/lib/free-tools/run";
import { write } from "@/lib/free-tools/writer";

export const maxDuration = 60;

const TEN_MIN = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

const no = (error: string, status: number) => NextResponse.json({ error }, { status });

/* No account, and every run visits a stranger's address or asks a model. So:
   limits per visitor, a daily cap on model calls, and strict input sizes. */
export async function POST(req: NextRequest) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "same-site") return no("Open the tool on prominelle.com to use it.", 403);

  let body: { tool?: unknown; values?: unknown };
  try {
    body = await req.json();
  } catch {
    return no("Invalid request", 400);
  }
  const tool = typeof body.tool === "string" ? findTool(body.tool) : undefined;
  if (!tool || tool.mode === "widget" || !body.values || typeof body.values !== "object") return no("Unknown tool", 400);

  const given = body.values as Record<string, unknown>;
  const values: Record<string, string> = {};
  for (const f of tool.fields ?? []) {
    const raw = given[f.name];
    const val = typeof raw === "string" ? raw.trim() : "";
    if (!val && !f.optional) return no(`Fill in "${f.label}" first.`, 400);
    const max = f.max ?? (f.type === "textarea" ? 4000 : f.type === "image" ? 1_500_000 : 500);
    if (val.length > max) return no(f.type === "image" ? "That picture is too large." : `"${f.label}" is too long. The limit is ${max.toLocaleString("en-US")} characters.`, 400);
    if (f.type === "select" && val && !f.options?.includes(val)) return no(`Choose one of the options for "${f.label}".`, 400);
    values[f.name] = val;
  }

  const ip = clientIp(req.headers);
  const ai = tool.mode === "ai";
  const heavy = HEAVY.has(tool.slug);
  const gate = rateLimit(`free:${ai ? "ai" : heavy ? "heavy" : "check"}:${ip}`, ai ? 12 : heavy ? 6 : 20, TEN_MIN);
  if (!gate.ok) return no("You have used this a lot in a short time. Wait a few minutes and try again.", 429);
  /* The model key is the one the paid scans use, with a limit per minute
     (reached at about 15 calls, tested 2 Jan 2027). Free visitors together
     get half of it, so they can never stop a customer's scan. */
  if (ai && !rateLimit("free:ai-minute", 7, 60_000).ok) return no("Many people are writing right now. Please try again in a minute.", 429);
  if (ai && (!rateLimit(`free:ai-day:${ip}`, 30, DAY).ok || !rateLimit("free:ai-all", 400, DAY).ok)) return no("The free writing limit for today is used up. Come back tomorrow.", 429);

  try {
    return NextResponse.json(ai ? await write(tool.slug, values) : await RUN[tool.slug](values));
  } catch (err) {
    if (err instanceof ToolInputError) return no(err.message, 400);
    if (err instanceof BlockedHostError) return no("We could not reach that website. Check the address.", 400);
    console.error(`[free-tools/${tool.slug}] failed:`, err);
    return no("Something went wrong on our side. Please try again.", 500);
  }
}
