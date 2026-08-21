import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {BrandLockup, Eyebrow, SceneCaption, SceneShell} from "../components";
import {COLORS} from "../theme";

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const lift = interpolate(frame, [0, durationInFrames], [34, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const pulse = interpolate(
    frame,
    [0, durationInFrames * 0.5, durationInFrames],
    [0.96, 1.04, 1],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

  return (
    <SceneShell>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
          opacity: sceneOpacity,
          translate: `0 ${lift}px`,
        }}
      >
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
          <BrandLockup compact />
          <Eyebrow label="THE SHIFT" />
        </div>

        <div style={{display: "flex", flexDirection: "column", gap: 28}}>
          <h1
            style={{
              margin: 0,
              fontSize: 124,
              lineHeight: 0.95,
              letterSpacing: "-0.06em",
              maxWidth: 920,
            }}
          >
            AI answers shape
            <br />
            first impressions.
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 42,
              lineHeight: 1.32,
              maxWidth: 760,
              color: COLORS.muted,
            }}
          >
            Before a click happens, a recommendation may already be formed.
          </p>
        </div>

        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: 999,
            border: "1px solid rgba(122,162,247,0.28)",
            scale: pulse,
            boxShadow: "0 0 110px rgba(122,162,247,0.18)",
            alignSelf: "flex-end",
          }}
        />

        <SceneCaption text="AI answers are becoming the first impression." />
      </div>
    </SceneShell>
  );
};
