import {Audio} from "@remotion/media";
import {AbsoluteFill, Sequence, staticFile} from "remotion";
import {VOICEOVER_TRACKS} from "./voiceover-manifest";
import {CtaScene} from "./scenes/CtaScene";
import {HookScene} from "./scenes/HookScene";
import {IntroScene} from "./scenes/IntroScene";
import {ProductNowNextScene} from "./scenes/ProductNowNextScene";
import {ReportScene} from "./scenes/ReportScene";
import {ScanScene} from "./scenes/ScanScene";
import {BACKGROUND} from "./theme";

const STARTS = VOICEOVER_TRACKS.map((_, index) => {
  return VOICEOVER_TRACKS.slice(0, index).reduce(
    (sum, track) => sum + track.durationInFrames,
    0,
  );
});

export const ReachRadarIntroVideo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: BACKGROUND,
        color: "#F5F7FA",
        overflow: "hidden",
      }}
    >
      {VOICEOVER_TRACKS.map((track, index) => (
        <Sequence
          key={track.id}
          from={STARTS[index]}
          durationInFrames={track.durationInFrames}
          layout="none"
        >
          <Audio src={staticFile(track.src)} />
        </Sequence>
      ))}
      <Sequence durationInFrames={VOICEOVER_TRACKS[0].durationInFrames} layout="none">
        <HookScene />
      </Sequence>
      <Sequence
        from={STARTS[1]}
        durationInFrames={VOICEOVER_TRACKS[1].durationInFrames}
        layout="none"
      >
        <IntroScene />
      </Sequence>
      <Sequence
        from={STARTS[2]}
        durationInFrames={VOICEOVER_TRACKS[2].durationInFrames}
        layout="none"
      >
        <ScanScene />
      </Sequence>
      <Sequence
        from={STARTS[3]}
        durationInFrames={VOICEOVER_TRACKS[3].durationInFrames}
        layout="none"
      >
        <ReportScene />
      </Sequence>
      <Sequence
        from={STARTS[4]}
        durationInFrames={VOICEOVER_TRACKS[4].durationInFrames}
        layout="none"
      >
        <ProductNowNextScene />
      </Sequence>
      <Sequence
        from={STARTS[5]}
        durationInFrames={VOICEOVER_TRACKS[5].durationInFrames}
        layout="none"
      >
        <CtaScene />
      </Sequence>
    </AbsoluteFill>
  );
};
