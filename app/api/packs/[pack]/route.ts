import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { findClient } from "@/lib/clients";
import { assertCan } from "@/lib/entitlements";
import { plainError } from "@/lib/content/run";
import { getFacts } from "@/lib/moves/store";
import { loadPacks } from "@/lib/packs/build";
import { findDoors } from "@/lib/packs/doors";
import { listVersions, saveVersion, setLiveUrl } from "@/lib/packs/store";
import { isChannel, isPackId, MAX_RUNS } from "@/lib/packs/types";
import { writeVersion } from "@/lib/packs/write";

/* One gap pack of the brand in view:
   GET   → the doors into the pages AI cites (read lazily, cached a week)
   POST  → write (or rewrite) the version for one channel
   PATCH → save the link where a version went live */
export const maxDuration = 200;

type Ctx = { params: Promise<{ pack: string }> };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

async function load(params: Ctx["params"]) {
  const [{ pack: id }, user] = await Promise.all([params, getCurrentUser()]);
  if (!user) return fail("Sign in first.", 401);
  if (!isPackId(id)) return fail("Not found.", 404);
  const report = await loadBrandReport();
  const pack = report && (await loadPacks(report)).find((p) => p.id === id);
  if (!report || !pack) return fail("Nothing to work on here. Run a scan first.", 404);
  const domain = report.model.you.domain ?? "";
  return { user, report, pack, domain };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const ctx = await load(params);
  if (ctx instanceof NextResponse) return ctx;
  const { report, pack, domain, user } = ctx;
  const client = await findClient(user.id, domain);
  const rivalNames = new Set([...(client?.competitors.map((c) => c.name) ?? []), ...pack.rivals.map((r) => r.name)]);
  const rivalDomains = [
    ...(client?.competitors.map((c) => c.domain ?? "") ?? []),
    ...report.model.brands.filter((b) => rivalNames.has(b.name)).map((b) => b.domain ?? ""),
  ];
  return NextResponse.json({ doors: await findDoors(pack.pages, { name: report.model.you.name, domain }, rivalDomains) });
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const ctx = await load(params);
  if (ctx instanceof NextResponse) return ctx;
  const { report, pack, domain, user } = ctx;
  const { channel } = (await req.json().catch(() => ({}))) as { channel?: unknown };
  if (!isChannel(channel)) return fail("Pick a channel.", 400);
  /* writing versions is part of a paid content plan */
  const gate = await assertCan(user.id, "content");
  if (!gate.ok) return NextResponse.json({ error: gate.reason, upgradeUrl: gate.upgradeUrl }, { status: 402 });

  try {
    const previous = (await listVersions(user.id, domain, pack.id)).find((v) => v.channel === channel) ?? null;
    if (previous && previous.runs >= MAX_RUNS) return fail("That’s the rewrite limit for this one. Edit the text you have.", 429);
    const client = await findClient(user.id, domain);
    const facts = client ? await getFacts(user.id, client.id).catch(() => null) : null;
    const brand = client?.brand;
    const body = await writeVersion({
      channel,
      pack,
      brand: {
        name: report.model.you.name,
        domain,
        about: [report.category && `Category: ${report.category}`, brand?.nounPhrase && `What it is: ${brand.nounPhrase}`, brand?.audience && `Who it is for: ${brand.audience}`, brand?.useCases && `Used for: ${brand.useCases.join("; ")}`].filter(Boolean).join("\n"),
        facts: facts
          ? [facts.price && `Price: ${facts.price}`, facts.plans && `Plans: ${facts.plans}`, facts.freePlan && `Free plan or trial: ${facts.freePlan}`, ...facts.differentiators].filter(Boolean).join("\n")
          : "",
      },
    });
    const version = await saveVersion({ ownerId: user.id, clientId: client?.id ?? null, domain, pack: pack.id, channel, question: pack.questions[0].question, body, previous });
    return NextResponse.json({ version });
  } catch (err) {
    console.error("[packs] write failed:", err);
    return fail(plainError(err), 502);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const ctx = await load(params);
  if (ctx instanceof NextResponse) return ctx;
  const { id, url } = (await req.json().catch(() => ({}))) as { id?: unknown; url?: unknown };
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return fail("Not found.", 404);
  let live: string | null = null;
  if (typeof url === "string" && url.trim()) {
    try {
      const u = new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`);
      if (!u.hostname.includes(".") || u.href.length > 600) throw new Error("bad");
      live = u.toString();
    } catch {
      return fail("Paste the full link of the published page.", 400);
    }
  }
  const version = await setLiveUrl(ctx.user.id, id, live);
  return version ? NextResponse.json({ version }) : fail("Not found.", 404);
}
