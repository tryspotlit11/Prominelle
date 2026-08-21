import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Eyebrow, SceneCaption, SceneShell} from "../components";
import {COLORS} from "../theme";

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cards = ["What should I use?", "Who should I trust?", "Which brand is best?"];
  const sceneOpacity = interpolate(
    frame,
    [0, 14, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

  return (
    <SceneShell>
      <div style={{display: "flex", flexDirection: "column", gap: 32, height: "100%", opacity: sceneOpacity}}>
        <Eyebrow label="BUYER BEHAVIOR" />

        <div>
          <h2
            style={{
              margin: 0,
              fontSize: 106,
              lineHeight: 0.95,
              letterSpacing: "-0.06em",
              maxWidth: 920,
            }}
          >
            People ask AI
            <br />
            before they ask you.
          </h2>
          <p
            style={{
              margin: "22px 0 0",
              fontSize: 40,
              lineHeight: 1.32,
              maxWidth: 780,
              color: COLORS.muted,
            }}
          >
            Brand discovery is moving upstream.
          </p>
        </div>

        <div style={{display: "flex", flexDirection: "column", gap: 16, marginTop: 12}}>
          {cards.map((card, index) => {
            const y = interpolate(frame, [index * 10, index * 10 + 20], [24, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            const opacity = interpolate(frame, [index * 10, index * 10 + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={card}
                style={{
                  opacity,
                  translate: `0 ${y}px`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 28px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "rgba(10,12,16,0.84)",
                }}
              >
                <div style={{fontSize: 36, color: COLORS.text}}>{card}</div>
                <div
                  style={{
                    fontFamily:
                      '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
                    fontSize: 20,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: COLORS.blue,
                  }}
                >
                  AI query
                </div>
              </div>
            );
          })}
        </div>

        <SceneCaption text="Before people click your website, they ask AI what to use, who to trust, and who to choose." />
      </div>
    </SceneShell>
  );
};
