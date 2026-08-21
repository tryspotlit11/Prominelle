import {Easing, interpolate, spring} from "remotion";

export const clampOpacity = (frame: number, start: number, end: number) => {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
};

export const riseIn = (frame: number, fps: number, delay = 0) => {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {
      damping: 200,
      stiffness: 180,
      mass: 0.9,
    },
  });
};
