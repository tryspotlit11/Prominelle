import React from "react";
import { Composition } from "remotion";
import "./lib/fonts";
import { Film } from "./Film";
import { SAMPLES, Shutter } from "./Shutter";
import { Cover } from "./Cover";
import { FPS, TOTAL } from "./timeline";

export const Root: React.FC = () => (
  <>
    <Composition id="Film-16x9" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    <Composition id="Film-9x16" component={Film} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Shutter-16x9" component={Shutter} durationInFrames={TOTAL * SAMPLES} fps={FPS * SAMPLES} width={1920} height={1080} />
    <Composition id="Shutter-9x16" component={Shutter} durationInFrames={TOTAL * SAMPLES} fps={FPS * SAMPLES} width={1080} height={1920} />
    <Composition id="Cover-16x9" component={Cover} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="Cover-9x16" component={Cover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
