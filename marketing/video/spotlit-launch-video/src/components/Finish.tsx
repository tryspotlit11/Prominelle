import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { useFormat } from "./Stage";

/**
 * Dither only: just enough fine noise that dark falloffs don't band after social compression.
 * No vignette and no visible grain. The light on the screens is the only falloff in the film.
 */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H } = useFormat();
  const tick = Math.floor(f / 2);
  const ox = Math.floor(random(`gx${tick}`) * 512);
  const oy = Math.floor(random(`gy${tick}`) * 512);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: -ox,
          top: -oy,
          width: W + 1024,
          height: H + 1024,
          backgroundImage: `url(${staticFile("noise.png")})`,
          backgroundSize: "512px 512px",
          opacity: 0.016,
        }}
      />
      <Img src={staticFile("noise.png")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
