import {Composition} from "remotion";
import {ReachRadarIntroVideo} from "./ReachRadarIntroVideo";
import {TOTAL_FRAMES} from "./voiceover-manifest";

export const MyComposition = () => {
  return (
    <Composition
      id="ReachRadarIntroShort"
      component={ReachRadarIntroVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
