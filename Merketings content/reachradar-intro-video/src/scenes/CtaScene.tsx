import {Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {BrandLockup, Eyebrow, SceneCaption, SceneShell} from "../components";
import {COLORS} from "../theme";

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const screenshotOpacity = interpolate(frame, [0, 24, durationInFrames], [0.14, 0.32, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const screenshotScale = interpolate(frame, [0, durationInFrames], [1, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell>
      <Img
        src={staticFile("reachradar/home-live.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: screenshotOpacity,
          scale: screenshotScale,
          filter: "blur(5px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(7,9,12,0.66) 0%, rgba(7,9,12,0.92) 46%, rgba(7,9,12,0.98) 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
          opacity: sceneOpacity,
        }}
      >
        <div style={{display: "flex", flexDirection: "column", gap: 30}}>
          <BrandLockup />
          <Eyebrow label="REACHRADAR" />
          <h2
            style={{
              margin: 0,
              fontSize: 112,
              lineHeight: 0.95,
              letterSpacing: "-0.06em",
              maxWidth: 840,
            }}
          >
            Understand AI
            <br />
            visibility early.
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 40,
              lineHeight: 1.32,
              color: COLORS.muted,
              maxWidth: 760,
            }}
          >
            Built in public for brands preparing for the next discovery layer.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 18,
            borderTop: `1px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              fontFamily:
                '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
              fontSize: 24,
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              color: COLORS.faint,
            }}
          >
            ReachRadar
          </div>
          <div
            style={{
              fontSize: 34,
              color: COLORS.blue,
              fontWeight: 600,
            }}
          >
            Built in public
          </div>
        </div>

        <SceneCaption text="This is ReachRadar. Built in public for brands that want to understand AI visibility early." />
      </div>
    </SceneShell>
  );
};
