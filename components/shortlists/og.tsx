import { ImageResponse } from "next/og";

/* The share card of the shortlist pages: the topic and the tools ChatGPT
   names most. Text only, so it never waits for a logo. */
export const ogSize = { width: 1200, height: 630 };

export function shortlistCard(title: string, lines: string[], foot: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(160deg, #0a0a0a 55%, #14171c)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: "#ecd08c" }}>Prominelle</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 600, lineHeight: 1.08, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 40 }}>
            {lines.map((l) => (
              <div key={l} style={{ display: "flex", fontSize: 30, padding: "12px 26px", borderRadius: 999, border: "2px solid #3a3a3a" }}>{l}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#a3a3a3" }}>{foot}</div>
      </div>
    ),
    ogSize,
  );
}
