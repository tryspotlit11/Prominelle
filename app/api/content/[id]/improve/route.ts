import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { reviseText } from "@/lib/content/ai";
import { checkContent } from "@/lib/content/checks";
import { extractFaq, joinSections, splitSections } from "@/lib/content/markdown";
import { LANGUAGE } from "@/lib/content/run";
import { getPiece, updatePiece } from "@/lib/content/store";
import { rateLimit } from "@/lib/rate-limit";

/* AI edits in the editor:
   · a section action ("shorter", "add an example", your own instruction)
   · "fix": apply the fixes the AI-readiness score found (one, or all)
   The old body is kept as a version, so every AI edit can be undone. */
export const maxDuration = 120;

const SECTION_ACTIONS: Record<string, string> = {
  shorter: "Make this section about 40% shorter. Keep the key facts, links and the heading.",
  longer: "Expand this section with specific, useful detail (examples, steps or numbers from FACTS). No filler.",
  simpler: "Rewrite this section in simpler, plainer words with shorter sentences.",
  example: "Add one concrete, realistic example that makes the point clearer. Don't invent statistics.",
  fact: "Add one relevant fact from FACTS with its inline source link, if one fits. If none fits, tighten the section instead.",
  rewrite: "Rewrite this section so it is clearer, more specific and more useful to a buyer.",
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const gate = rateLimit(`content-improve:${user.id}`, 40, 10 * 60 * 1000);
  if (!gate.ok) return NextResponse.json({ error: "That's a lot of edits. Wait a few minutes." }, { status: 429 });

  const id = (await params).id;
  const piece = await getPiece(id, user.id);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!piece.body || !piece.research || piece.stage !== "ready") {
    return NextResponse.json({ error: "Write the article first." }, { status: 400 });
  }

  const b = (await req.json().catch(() => ({}))) as { action?: string; section?: number; instruction?: string; checks?: string[] };
  const action = typeof b.action === "string" ? b.action : "";
  const common = {
    prompt: piece.prompt,
    keyword: piece.keyword,
    format: piece.format,
    settings: piece.settings,
    research: piece.research,
    language: LANGUAGE,
    title: piece.title ?? undefined,
  };

  try {
    let body: string;
    let note: string;
    if (action === "fix") {
      const { checks } = checkContent({ title: piece.title ?? "", body: piece.body, prompt: piece.prompt, format: piece.format, settings: piece.settings, research: piece.research });
      const wanted = Array.isArray(b.checks) && b.checks.length ? checks.filter((c) => b.checks!.includes(c.id)) : checks;
      const fixes = wanted.filter((c) => c.fix && c.status !== "pass");
      if (!fixes.length) return NextResponse.json({ piece, note: "Nothing to fix." });
      body = await reviseText({
        ...common,
        text: piece.body,
        scope: "article",
        instruction: `Improve the article so AI assistants are more likely to quote it. Make exactly these changes, and change nothing else:\n${fixes.map((f, i) => `${i + 1}. ${f.fix}`).join("\n")}`,
      });
      note = fixes.length === 1 ? `Before fix: ${fixes[0].label}` : `Before ${fixes.length} fixes`;
    } else if (action === "simplify") {
      /* the Readability card's "Make it simpler": the whole page, plainer */
      body = await reviseText({
        ...common,
        text: piece.body,
        scope: "article",
        instruction:
          "Rewrite the article in plainer English for an 8th–9th grade reading level: shorter sentences (most under 15 words), everyday words instead of long ones (\"make\" not \"manufacture\", \"clear\" not \"transparent\"). Keep every heading, fact, number, link, image, table and FAQ exactly as they are. Don't add or remove points.",
      });
      note = "Before making it simpler";
    } else if (action === "add-fact" || action === "add-faq" || action === "add-search") {
      /* GEO tab: put one fact, one question or one search into the page */
      const what = typeof b.instruction === "string" ? b.instruction.trim().slice(0, 400) : "";
      if (!what) return NextResponse.json({ error: "Nothing to add." }, { status: 400 });
      const fact = action === "add-fact" ? piece.research.facts.find((f) => f.text === what) : null;
      if (action === "add-fact" && !fact) return NextResponse.json({ error: "That fact isn't in the research." }, { status: 400 });
      const instruction =
        action === "add-fact"
          ? `Add this fact where it best supports a point, in one sentence, with its source as an inline markdown link ([${new URL(fact!.url).hostname.replace(/^www\./, "")}](${fact!.url})): "${fact!.text}". Change nothing else.`
          : action === "add-faq"
            ? `Add this question to the "## Frequently asked questions" section (create it at the end if missing) as an H3 ("### ${what.charAt(0).toUpperCase()}${what.slice(1)}"), written with proper capitalization (brand and product names capitalized), and a direct 2–3 sentence answer. Change nothing else.`
            : `Make sure the page answers this search ChatGPT runs: "${what}". Add a short paragraph (or a short H3 section) in the best place. Change nothing else.`;
      body = await reviseText({ ...common, text: piece.body, scope: "article", instruction });
      note = action === "add-fact" ? "Before adding a fact" : action === "add-faq" ? "Before adding a question" : "Before covering a search";
    } else {
      const sections = splitSections(piece.body);
      const i = typeof b.section === "number" ? b.section : -1;
      if (i < 0 || i >= sections.length) return NextResponse.json({ error: "Pick a section." }, { status: 400 });
      const custom = typeof b.instruction === "string" ? b.instruction.trim().slice(0, 400) : "";
      const instruction = action === "custom" ? custom : SECTION_ACTIONS[action];
      if (!instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });
      const revised = await reviseText({ ...common, text: sections[i].md, scope: "section", instruction });
      /* the opening has no heading; a section must keep its own */
      if (sections[i].heading && !/^##\s/.test(revised.trim())) sections[i] = { ...sections[i], md: `## ${sections[i].heading}\n\n${revised}` };
      else sections[i] = { ...sections[i], md: revised };
      body = joinSections(sections);
      note = `Before AI edit: ${sections[i].heading ?? "opening"}`;
    }
    if (body.split(/\s+/).length < 100) throw new Error("The edit came back too short. Nothing was changed.");
    const next = await updatePiece(id, user.id, { body, faq: extractFaq(body) }, { note, previous: piece });
    return NextResponse.json({ piece: next });
  } catch (err) {
    const m = err instanceof Error ? err.message : "";
    return NextResponse.json(
      { error: /rate limit|busy|429|503|unavailable/i.test(m) ? "The writer is busy. Try again in a minute." : m || "Couldn't make that change." },
      { status: 503 },
    );
  }
}
