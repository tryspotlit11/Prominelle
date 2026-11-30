import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { Film } from "./Film";

/**
 * A real camera shutter, done offline. Each film frame is rendered SAMPLES times across the time the
 * shutter is open (180 degrees = half a frame), and scripts/render.mjs averages them afterwards in full
 * precision. Unlike stacking transparent copies in the browser, this keeps dark tones and colours clean.
 * The shutter opens at the frame and closes half a frame later, so a sample never crosses a hard cut.
 */
export const SAMPLES = 16;

export const Shutter: React.FC = () => {
  const n = useCurrentFrame();
  const F = Math.floor(n / SAMPLES);
  const i = n % SAMPLES;
  const t = F + ((i + 0.5) / SAMPLES) * 0.5;
  return (
    <Freeze frame={t}>
      <Film />
    </Freeze>
  );
};
