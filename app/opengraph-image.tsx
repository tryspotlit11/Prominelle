import { ImageResponse } from "next/og";

/* The card shown when a Prominelle link is shared. Static, drawn at build. */
export const alt = "Prominelle — Get AI to recommend your online business";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "linear-gradient(160deg, #0a0a0a 55%, #1a1812)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, color: "#e9c46a", marginBottom: 32 }}>Prominelle</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>
          Get AI to recommend your online business.
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#9a9a9a", marginTop: 36 }}>
          ChatGPT, Google AI Mode and Gemini. First scan free.
        </div>
      </div>
    ),
    size,
  );
}
