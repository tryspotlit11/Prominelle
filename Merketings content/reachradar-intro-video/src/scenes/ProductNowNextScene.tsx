import React from "react";
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Eyebrow, SceneCaption, SceneShell} from "../components";
import {COLORS} from "../theme";

const columnStyle = {
  flex: 1,
  minHeight: 500,
  border: `1px solid ${COLORS.border}`,
  background: "rgba(10,12,16,0.8)",
  padding: "30px 30px 34px",
  display: "flex",
  flexDirection: "column",
  gap: 24,
} satisfies React.CSSProperties;

const rowStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
  paddingBottom: 16,
  borderBottom: `1px solid ${COLORS.border}`,
} satisfies React.CSSProperties;

export const ProductNowNextScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const leftOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const rightOpacity = interpolate(frame, [14, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <SceneShell>
      <div style={{display: "flex", flexDirection: "column", gap: 30, height: "100%", opacity: sceneOpacity}}>
        <Eyebrow label="WHY IT MATTERS" />

        <div style={{display: "flex", flexDirection: "column", gap: 16}}>
          <h2
            style={{
              margin: 0,
              fontSize: 96,
              lineHeight: 0.96,
              letterSpacing: "-0.06em",
            }}
          >
            Search alone
            <br />
            will not be enough.
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 38,
              lineHeight: 1.3,
              maxWidth: 860,
              color: COLORS.muted,
            }}
          >
            Brands will also need visibility inside AI.
          </p>
        </div>

        <div style={{display: "flex", gap: 22}}>
          <div style={{...columnStyle, opacity: leftOpacity}}>
            <div
              style={{
                color: COLORS.blue,
                fontFamily:
                  '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontSize: 22,
              }}
            >
              Understand
            </div>
            <div style={rowStyle}>
              <div style={{fontSize: 44, fontWeight: 600}}>Where you appear</div>
              <div style={{fontSize: 28, lineHeight: 1.34, color: COLORS.muted}}>
                Know if AI mentions your brand.
              </div>
            </div>
            <div style={rowStyle}>
              <div style={{fontSize: 44, fontWeight: 600}}>Who wins</div>
              <div style={{fontSize: 28, lineHeight: 1.34, color: COLORS.muted}}>
                See who gets named instead.
              </div>
            </div>
          </div>

          <div style={{...columnStyle, opacity: rightOpacity}}>
            <div
              style={{
                color: COLORS.faint,
                fontFamily:
                  '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontSize: 22,
              }}
            >
              Improve
            </div>
            <div style={rowStyle}>
              <div style={{fontSize: 44, fontWeight: 600}}>Spot the gaps</div>
              <div style={{fontSize: 28, lineHeight: 1.34, color: COLORS.muted}}>
                See which sources shape the answer.
              </div>
            </div>
            <div style={rowStyle}>
              <div style={{fontSize: 44, fontWeight: 600}}>Move early</div>
              <div style={{fontSize: 28, lineHeight: 1.34, color: COLORS.muted}}>
                Build visibility before the market hardens.
              </div>
            </div>
          </div>
        </div>

        <SceneCaption text="Soon, winning search alone will not be enough." />
      </div>
    </SceneShell>
  );
};
