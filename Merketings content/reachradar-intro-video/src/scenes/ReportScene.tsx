import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Eyebrow, MetricPill, SceneCaption, SceneShell, ScreenshotCard} from "../components";
import {COLORS} from "../theme";

export const ReportScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  const y = interpolate(frame, [0, durationInFrames], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <SceneShell>
      <div style={{display: "flex", flexDirection: "column", gap: 28, height: "100%", opacity: sceneOpacity}}>
        <Eyebrow label="UNDERSTAND THE ANSWER" />

        <div style={{translate: `0 ${y}px`, display: "flex", flexDirection: "column", gap: 20}}>
          <h2
            style={{
              margin: 0,
              fontSize: 98,
              lineHeight: 0.96,
              letterSpacing: "-0.06em",
              maxWidth: 920,
            }}
          >
            See your AI
            <br />
            visibility clearly.
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 38,
              lineHeight: 1.3,
              maxWidth: 720,
              color: COLORS.muted,
            }}
          >
            Short. Useful. Easy to read.
          </p>
        </div>

        <div style={{display: "flex", gap: 16, flexWrap: "wrap"}}>
          <MetricPill label="Visibility" value="48" highlight />
          <MetricPill label="Named In" value="2/4" />
          <MetricPill label="Sources" value="1/12" />
        </div>

        <div style={{display: "flex", justifyContent: "center"}}>
          <ScreenshotCard
            src="reachradar/report-live.png"
            width={930}
            height={770}
            zoomFrom={1}
            zoomTo={1.04}
            yFrom={0}
            yTo={-12}
          />
        </div>

        <SceneCaption text="It shows where your brand appears, who gets named instead, and what sources shape the answer." />
      </div>
    </SceneShell>
  );
};
