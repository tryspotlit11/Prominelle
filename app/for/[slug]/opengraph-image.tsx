import { ImageResponse } from "next/og";
import { AUDIENCES, getAudience } from "@/lib/audiences";

export const alt = "Prominelle, an AI visibility tool for SaaS, online businesses and online brands";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => AUDIENCES.map((a) => ({ slug: a.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getAudience((await params).slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: "linear-gradient(160deg, #0a0a0a 55%, #1a1812)", color: "#fff" }}>
        <div style={{ display: "flex", fontSize: 36, color: "#e9c46a", marginBottom: 32 }}>{`Prominelle for ${a?.name ?? "online brands"}`}</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 600, lineHeight: 1.08, letterSpacing: -2 }}>{a?.h1 ?? "Get AI to recommend you."}</div>
        <div style={{ display: "flex", fontSize: 30, color: "#9a9a9a", marginTop: 36 }}>ChatGPT, Google AI Mode and Gemini. First scan free.</div>
      </div>
    ),
    size,
  );
}
