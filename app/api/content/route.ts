import { NextRequest, NextResponse, after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { findClient } from "@/lib/clients";
import { assertCan } from "@/lib/entitlements";
import { promptOptions } from "@/lib/content/options";
import { createPiece, findMovePiece, getPiece, listPieces } from "@/lib/content/store";
import { runResearch } from "@/lib/content/run";
import { matchesContentMove } from "@/lib/content/publication";
import { getMove } from "@/lib/moves/store";
import { defaultSettings, isFormat, TONES, type ContentSettings } from "@/lib/content/types";

/* Content: create a piece for one tracked question (research + outline run
   after the response; the page polls the piece) and list the brand's
   pieces. The heavy work happens in lib/content. */
export const maxDuration = 300;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const report = await loadBrandReport();
  const pieces = await listPieces(user.id, report?.model.you.domain ?? undefined);
  return NextResponse.json({ pieces: pieces.map(({ research: _r, ...p }) => p) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const promptKey = typeof body.promptKey === "string" ? body.promptKey : "";
  const mode = body.mode === "optimize" ? "optimize" : "write";
  if (!promptKey) return NextResponse.json({ error: "Pick the question this page should win." }, { status: 400 });

  const moveId = typeof body.moveId === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.moveId) ? body.moveId : null;
  /* one click, one page: a second click opens the page already started */
  if (body.once === true && moveId) {
    const move = await getMove(moveId, user.id);
    const started = move ? await findMovePiece(user.id, move.domain, moveId) : undefined;
    const piece = started ? await getPiece(started, user.id) : null;
    /* one that failed before it read anything is started afresh */
    if (piece && !(piece.stage === "failed" && !piece.research)) return NextResponse.json({ id: piece.id, existing: true });
  }

  const gate = await assertCan(user.id, "content");
  if (!gate.ok) return NextResponse.json({ error: gate.reason, upgradeUrl: gate.upgradeUrl }, { status: 402 });

  /* the brand in view (the content flow is scoped to it, like every page) */
  const report = await loadBrandReport();
  if (!report) return NextResponse.json({ error: "Run a scan first: content is written from your scan's answers." }, { status: 400 });
  const prompt = report.model.prompts.find((p) => p.key === promptKey);
  if (!prompt) return NextResponse.json({ error: "That question isn't tracked for this brand." }, { status: 404 });
  const domain = report.model.you.domain ?? report.history[0]?.domain ?? "";

  /* improving a page: the research reads its type; "page" until then */
  const suggested = () => promptOptions(report).find((o) => o.key === promptKey)?.format ?? "listicle";
  const format = mode === "optimize" ? "page" : isFormat(body.format) && body.format !== "page" ? body.format : suggested();
  const raw = (body.settings ?? {}) as Partial<ContentSettings>;
  const base = defaultSettings(format);
  const settings: ContentSettings = {
    tone: TONES.some((t) => t.id === raw.tone) ? raw.tone! : base.tone,
    notes: typeof raw.notes === "string" ? raw.notes.slice(0, 600) : "",
    table: typeof raw.table === "boolean" ? raw.table : base.table,
    prosCons: typeof raw.prosCons === "boolean" ? raw.prosCons : base.prosCons,
    faq: typeof raw.faq === "boolean" ? raw.faq : base.faq,
    ...(body.auto === true ? { auto: true } : {}),
  };

  if (moveId) {
    const move = await getMove(moveId, user.id);
    if (matchesContentMove(move, domain, prompt.key)) settings.moveId = move.id;
  }

  if (mode === "optimize") {
    const url = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";
    let host = "";
    try {
      const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
      host = u.hostname.replace(/^www\./, "");
      settings.sourceUrl = u.toString();
    } catch {
      /* handled below */
    }
    /* only the brand's own pages: improving someone else's page isn't the job */
    if (!host || !domain || !(host === domain || host.endsWith(`.${domain}`))) {
      return NextResponse.json({ error: `Paste a page on ${domain || "your site"} to improve.` }, { status: 400 });
    }
  }

  const keyword = typeof body.keyword === "string" ? body.keyword.replace(/\s+/g, " ").trim().slice(0, 90) : "";
  const client = await findClient(user.id, domain);
  const piece = await createPiece({
    ownerId: user.id,
    clientId: report.client?.id ?? client?.id ?? null,
    domain,
    mode,
    prompt: prompt.question,
    promptKey: prompt.key,
    keyword,
    format,
    settings,
  });

  const rivals = (client?.competitors.length ? client.competitors.map((c) => c.name) : report.history[0]?.competitors ?? []).slice(0, 10);
  after(() => runResearch({ piece, report, prompt, brand: client?.brand ?? null, rivals }));

  return NextResponse.json({ id: piece.id }, { status: 202 });
}
