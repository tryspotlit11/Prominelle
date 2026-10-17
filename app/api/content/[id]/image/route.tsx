import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og";
import { getCurrentUser } from "@/lib/auth";
import { copyPhoto, generateIllustration, storeImage } from "@/lib/content/images";
import { getPiece } from "@/lib/content/store";
import { FORMAT_LABEL } from "@/lib/content/types";
import { rateLimit } from "@/lib/rate-limit";

/* Add an image to an article. Every kind ends in our public bucket, so the
   page keeps its images wherever it is published:
     cover   branded cover from the title and the brand's logo (instant, free)
     photo   a free Creative Commons photo, copied in (credit as caption)
     ai      an illustration from Gemini's image model
     upload  the person's own file (multipart form, field "file") */
export const maxDuration = 120;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const gate = rateLimit(`content-image:${user.id}`, 30, 10 * 60 * 1000);
  if (!gate.ok) return NextResponse.json({ error: "Too many images. Wait a few minutes." }, { status: 429 });
  const piece = await getPiece((await params).id, user.id);
  if (!piece) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const base = { ownerId: user.id, pieceId: piece.id };

  try {
    if ((req.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
      const url = await storeImage({ ...base, bytes: await file.arrayBuffer(), type: file.type, name: file.name.replace(/\.[a-z0-9]+$/i, "") });
      return NextResponse.json({ url, alt: file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ") });
    }

    const b = (await req.json().catch(() => ({}))) as { kind?: string; url?: string; credit?: string; alt?: string; prompt?: string };
    if (b.kind === "photo") {
      if (typeof b.url !== "string") return NextResponse.json({ error: "Pick a photo." }, { status: 400 });
      const url = await copyPhoto({ ...base, url: b.url });
      return NextResponse.json({ url, alt: String(b.alt ?? "").slice(0, 120), credit: String(b.credit ?? "").slice(0, 200) });
    }
    if (b.kind === "ai") {
      const prompt = String(b.prompt ?? piece.title ?? piece.prompt).slice(0, 400);
      const url = await generateIllustration({ ...base, prompt });
      return NextResponse.json({ url, alt: prompt.slice(0, 120) });
    }
    if (b.kind === "cover") {
      const title = (piece.title ?? piece.prompt).slice(0, 110);
      const domain = piece.domain;
      const img = new ImageResponse(
        (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "64px 72px",
              background: "radial-gradient(120% 90% at 85% 0%, #2a2414 0%, #111111 45%, #0a0a0a 100%)",
              color: "#f4f4f2",
              fontFamily: "sans-serif",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`} width={56} height={56} style={{ borderRadius: 14, background: "#ffffff" }} />
              <span style={{ fontSize: 30, color: "#cfcfc9" }}>{domain}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <span style={{ fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#ecd08c" }}>{FORMAT_LABEL[piece.format]}</span>
              <span style={{ fontSize: title.length > 70 ? 56 : 68, lineHeight: 1.08, fontWeight: 700, letterSpacing: -1.5, maxWidth: 1000 }}>{title}</span>
            </div>
            <div style={{ display: "flex", height: 6, width: 160, borderRadius: 3, background: "#ecd08c" }} />
          </div>
        ),
        { width: 1200, height: 630 },
      );
      const url = await storeImage({ ...base, bytes: await img.arrayBuffer(), type: "image/png", name: "cover" });
      return NextResponse.json({ url, alt: title });
    }
    return NextResponse.json({ error: "Unknown image request." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't add the image." }, { status: 400 });
  }
}
