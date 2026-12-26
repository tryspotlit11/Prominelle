import { ImageResponse } from "next/og";
import { formatDate } from "@/components/app/features/ui";
import { loadSharedReport, shareHeadline } from "@/lib/share";

/* The preview card LinkedIn and X show for a share link (app/s/[token]).
   Only this scan's real numbers: the headline from shareHeadline, the
   date the answers were collected, and the top brands ChatGPT named.
   Same look as the site card (app/opengraph-image.tsx). */
export const alt = "What ChatGPT says about this brand: a Prominelle report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function ShareImage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const shared = await loadSharedReport(token).catch(() => null);

  const frame = (body: React.ReactNode) =>
    new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 80,
            background: "linear-gradient(160deg, #0a0a0a 55%, #1a1812)",
            color: "#fff",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 30 }}>
            <div style={{ display: "flex", color: "#ecd08c" }}>Prominelle</div>
            <div style={{ display: "flex", color: "#9a9a9a", fontSize: 26 }}>ChatGPT · real answers</div>
          </div>
          {body}
        </div>
      ),
      size,
    );

  if (!shared) {
    return frame(
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginBottom: 40 }}>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 600, letterSpacing: -2 }}>Does ChatGPT recommend you?</div>
        <div style={{ display: "flex", fontSize: 32, color: "#9a9a9a" }}>Free AI visibility scan at prominelle.com</div>
      </div>,
    );
  }

  const { report, collectedAt } = shared;
  const h = shareHeadline(report);
  const brands = [...report.model.brands].filter((b) => b.mentions > 0).sort((a, b) => b.mentions - a.mentions).slice(0, 3);
  const answers = report.model.answers;

  return frame(
    <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", fontSize: 34, color: "#ecd08c" }}>{h.brand}</div>
        <div style={{ display: "flex", fontSize: h.line.length > 60 ? 56 : 66, fontWeight: 600, lineHeight: 1.08, letterSpacing: -1.5 }}>{h.line}</div>
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        {brands.map((b) => (
          <div
            key={b.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 18px",
              borderRadius: 14,
              border: b.isYou ? "2px solid #ecd08c" : "2px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.04)",
              fontSize: 26,
            }}
          >
            <span style={{ display: "flex", color: b.isYou ? "#ecd08c" : "#fff" }}>{b.name}</span>
            <span style={{ display: "flex", color: "#9a9a9a" }}>
              {b.mentions}/{answers}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", fontSize: 26, color: "#9a9a9a" }}>
        {h.detail} · answers collected {formatDate(collectedAt)}
      </div>
    </div>,
  );
}
