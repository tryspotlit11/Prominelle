import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { reviseSelection, suggestLinks, suggestOptimizations } from "@/lib/content/ai";
import { coverage } from "@/lib/content/checks";
import { splitBlocks } from "@/lib/content/markdown";
import { getPiece } from "@/lib/content/store";
import { rateLimit } from "@/lib/rate-limit";

/* Suggestions the person reviews before anything changes (nothing is
   saved here; the editor applies what they keep and saves a version):
     optimize   RadarKit's Auto-Optimize: block edits that add the terms,
                entities and topics the cited pages cover and this misses
     links      internal links from phrases already in the page
     selection  "Improve" on selected text */
export const maxDuration = 120;

const SELECTION: Record<string, string> = {
  improve: "Make it clearer, more specific and more convincing for a buyer.",
  shorter: "Make it about 40% shorter, same meaning.",
  longer: "Expand it with one or two useful specifics. No filler, no invented numbers.",
  simpler: "Use simpler, plainer words and shorter sentences.",
  grammar: "Fix grammar, spelling and punctuation only.",
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const gate = rateLimit(`content-suggest:${user.id}`, 40, 10 * 60 * 1000);
  if (!gate.ok) return NextResponse.json({ error: "That's a lot of requests. Wait a few minutes." }, { status: 429 });

  const piece = await getPiece((await params).id, user.id);
  if (!piece?.research || !piece.body || piece.stage !== "ready") {
    return NextResponse.json({ error: "Write the article first." }, { status: 400 });
  }
  const b = (await req.json().catch(() => ({}))) as { kind?: string; body?: string; text?: string; action?: string; instruction?: string };
  /* the editor sends what is on screen (it may be newer than the last save) */
  const body = typeof b.body === "string" && b.body.trim().length > 50 ? b.body : piece.body;
  const blocks = splitBlocks(body);

  try {
    if (b.kind === "optimize") {
      const cov = coverage(body, piece.research);
      const edits = await suggestOptimizations({
        prompt: piece.prompt,
        blocks,
        missingTerms: cov.terms.filter((t) => t.state === "under").map((t) => t.term),
        missingEntities: cov.entities.filter((e) => !e.covered).map((e) => e.name),
        missingTopics: cov.topics.filter((t) => !t.covered).map((t) => t.name),
        research: piece.research,
      });
      return NextResponse.json({ edits, blocks: blocks.length });
    }
    if (b.kind === "links") {
      const links = await suggestLinks({ blocks, pages: piece.research.brandPages });
      return NextResponse.json({ links });
    }
    if (b.kind === "selection") {
      const text = typeof b.text === "string" ? b.text.slice(0, 4000) : "";
      if (text.trim().length < 2) return NextResponse.json({ error: "Select some text first." }, { status: 400 });
      const instruction = b.action === "custom" ? String(b.instruction ?? "").slice(0, 300) : SELECTION[b.action ?? "improve"];
      if (!instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });
      const out = await reviseSelection({ text, instruction, prompt: piece.prompt, research: piece.research });
      return NextResponse.json({ text: out });
    }
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  } catch (err) {
    const m = err instanceof Error ? err.message : "";
    return NextResponse.json(
      { error: /rate limit|busy|429|503|unavailable|abort/i.test(m) ? "The writer is busy. Try again in a minute." : "Couldn't make suggestions. Try again." },
      { status: 503 },
    );
  }
}
