import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {BrandLockup, Eyebrow, SceneCaption, SceneShell, ScreenshotCard} from "../components";
import {COLORS} from "../theme";

export const ScanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const x = interpolate(frame, [0, durationInFrames], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <SceneShell>
      <div style={{display: "flex", flexDirection: "column", gap: 30, height: "100%", opacity: sceneOpacity}}>
        <Eyebrow label="INTRODUCING REACHRADAR" />

        <div style={{display: "flex", flexDirection: "column", gap: 38}}>
          <div style={{translate: `${x}px 0`}}>
            <BrandLockup />
            <h2
              style={{
                margin: "28px 0 0",
                fontSize: 100,
                lineHeight: 0.96,
                letterSpacing: "-0.06em",
                maxWidth: 860,
              }}
            >
              See how AI sees
              <br />
              your category.
            </h2>
            <p
              style={{
                margin: "22px 0 0",
                fontSize: 40,
                lineHeight: 1.32,
                maxWidth: 820,
                color: COLORS.muted,
              }}
            >
              A focused first layer for AI visibility.
            </p>
          </div>

          <div style={{display: "flex", justifyContent: "center"}}>
            <ScreenshotCard
              src="reachradar/home-live.png"
              width={930}
              height={860}
              zoomFrom={1}
              zoomTo={1.05}
              yFrom={0}
              yTo={-16}
            />
          </div>
        </div>

        <SceneCaption text="ReachRadar is built for that moment." />
      </div>
    </SceneShell>
  );
};
