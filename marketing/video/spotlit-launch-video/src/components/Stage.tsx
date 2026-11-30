import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { C } from "../lib/brand";
import { smoothstep } from "../lib/anim";

export type Rect = { x: number; y: number; w: number; h: number };

export type Light = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** how dark the world is outside the pool, 0..1 */
  floor?: number;
  /** extra light added inside the pool, 0..1 */
  glow?: number;
  /** size of the fully lit core, 0..1 of the radius */
  core?: number;
};

export function useFormat() {
  const { width, height } = useVideoConfig();
  return { W: width, H: height, tall: height > width };
}

/** The room. One lens for the whole film. */
export const Stage: React.FC<{ children: React.ReactNode; perspective?: number }> = ({ children, perspective }) => {
  const { W, H } = useFormat();
  const p = perspective ?? Math.max(W, H) * 1.15;
  return (
    <AbsoluteFill style={{ perspective: p, perspectiveOrigin: "50% 50%", overflow: "hidden" }}>{children}</AbsoluteFill>
  );
};

/**
 * A real screen, floating in the room.
 * `look` is the point on the screen that the camera aims at, and `at` is where that point lands in the frame.
 * So a camera move is just: change `look`.
 */
export const Plane: React.FC<{
  w: number;
  h: number;
  src?: string;
  at: { x: number; y: number };
  look: { x: number; y: number };
  s?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  light?: Light | null;
  radius?: number;
  opacity?: number;
  mask?: string;
  imgOffsetY?: number;
  children?: React.ReactNode;
  /** children drawn above the darkness (always lit) */
  over?: React.ReactNode;
}> = ({ w, h, src, at, look, s = 1, z = 0, rx = 0, ry = 0, rz = 0, light, radius = 18, opacity = 1, mask, imgOffsetY = 0, children, over }) => {
  const transform = `translate3d(${at.x}px, ${at.y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s}) translate(${-look.x}px, ${-look.y}px)`;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        transformOrigin: "0 0",
        transform,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          overflow: "hidden",
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      >
        {src ? <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: imgOffsetY, width: w, maxWidth: "none" }} /> : null}
        {children}
        {light ? <LightPool light={light} /> : null}
      </div>
      {over}
    </div>
  );
};

function poolGradient(l: Light) {
  const floor = l.floor ?? 0.92;
  const core = l.core ?? 0.22;
  const stops: string[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = floor * smoothstep((t - core) / (1 - core));
    stops.push(`rgba(3,3,4,${a.toFixed(3)}) ${(t * 100).toFixed(1)}%`);
  }
  return `radial-gradient(${l.rx}px ${l.ry}px at ${l.x}px ${l.y}px, ${stops.join(", ")})`;
}

const LightPool: React.FC<{ light: Light }> = ({ light }) => {
  const glow = light.glow ?? 0.07;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: poolGradient(light) }} />
      {glow > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            mixBlendMode: "screen",
            background: `radial-gradient(${light.rx * 0.82}px ${light.ry * 0.82}px at ${light.x}px ${light.y}px, rgba(${C.light},${glow}) 0%, rgba(${C.light},${glow * 0.42}) 45%, rgba(${C.light},0) 100%)`,
          }}
        />
      ) : null}
    </>
  );
};

/** One piece of a screen, cut from the full capture, so it can arrive on its own. */
export const Part: React.FC<{
  src: string;
  w: number;
  rect: Rect;
  opacity?: number;
  dx?: number;
  dy?: number;
  scale?: number;
  pad?: number;
}> = ({ src, w, rect, opacity = 1, dx = 0, dy = 0, scale = 1, pad = 0 }) => {
  if (opacity <= 0.001) return null;
  const r = { x: rect.x - pad, y: rect.y - pad, w: rect.w + pad * 2, h: rect.h + pad * 2 };
  return (
    <div
      style={{
        position: "absolute",
        left: r.x + dx,
        top: r.y + dy,
        width: r.w,
        height: r.h,
        overflow: "hidden",
        opacity,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
      }}
    >
      <Img src={staticFile(src)} style={{ position: "absolute", left: -r.x, top: -r.y, width: w, maxWidth: "none" }} />
    </div>
  );
};

/** Keeps a screen out from under the words: the frame simply falls to black there. Screen space, not a glow. */
export const Shade: React.FC<{ side: "top" | "left" | "bottom"; solid: number; fade: number }> = ({ side, solid, fade }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(${side === "top" ? "180deg" : side === "left" ? "90deg" : "0deg"}, ${C.bg} ${solid}px, rgba(4,4,4,0) ${solid + fade}px)`,
    }}
  />
);
