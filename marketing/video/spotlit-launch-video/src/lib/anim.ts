import { Easing, interpolate, spring } from "remotion";
import { FPS } from "../timeline";

export type Ease = (t: number) => number;

// One curve per kind of thing, so motion has a grammar. No bounce, no template curves.
export const E = {
  enter: Easing.bezier(0.23, 1, 0.32, 1), // UI and light arriving
  exit: Easing.bezier(0.4, 0.14, 1, 1), // things leaving, fast
  move: Easing.bezier(0.77, 0, 0.175, 1), // camera travelling across the screen
  land: Easing.bezier(0.32, 0.72, 0, 1), // camera arriving and staying
  travel: Easing.bezier(0.6, 0, 0.3, 1), // camera between two names, fast but not violent
  type: Easing.bezier(0, 0, 0.3, 1), // the beam crossing a line of words
  linear: (t: number) => t, // slow pushes
};

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function tween(f: number, a: number, b: number, from: number, to: number, ease: Ease = E.enter) {
  return interpolate(f, [a, b], [from, to], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Piecewise path: [[frame, value], ...], with one curve per segment. */
export function path(f: number, pts: [number, number][], ease: Ease = E.move) {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, va] = pts[i];
    const [b, vb] = pts[i + 1];
    if (f <= b) return va + (vb - va) * ease(clamp01((f - a) / (b - a)));
  }
  return pts[pts.length - 1][1];
}

/** The only thing in the film allowed to overshoot, and only just: the gold spark. */
export function spark(f: number, at: number) {
  if (f < at) return 0;
  // Film fps on purpose: the shutter render runs the same film at a higher internal rate.
  return spring({ frame: f - at, fps: FPS, config: { stiffness: 158, damping: 21.4, mass: 1 } });
}

export function smoothstep(t: number) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}
