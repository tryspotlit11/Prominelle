import React from "react";
import { C, FONT, MONO } from "../lib/brand";
import { E, tween } from "../lib/anim";

/**
 * A line of words lit by a passing beam: it starts in the dark and the light crosses it, quickly.
 * The film's one way of showing text. `at <= 0` means already lit on the first frame of the shot.
 */
export const Lit: React.FC<{
  f: number;
  at: number;
  dur?: number;
  out?: number;
  size: number;
  weight?: number;
  color?: string;
  tracking?: string;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ f, at, dur = 12, out, size, weight = 500, color = C.ink, tracking = "-0.028em", lineHeight = 1.12, align = "left", style, children }) => {
  const p = at <= 0 ? 1.4 : tween(f, at, at + dur, -0.3, 1.4, E.type);
  const fade = out !== undefined ? tween(f, out, out + 5, 1, 0, E.exit) : 1;
  const a = (p - 0.28) * 100;
  const b = (p + 0.28) * 100;
  const visible = at <= 0 || f >= at - 0.5;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: tracking,
        lineHeight,
        textAlign: align,
        opacity: visible ? fade : 0,
        ...style,
      }}
    >
      <span
        style={{
          WebkitMaskImage: `linear-gradient(100deg, #000 ${a}%, transparent ${b}%)`,
          maskImage: `linear-gradient(100deg, #000 ${a}%, transparent ${b}%)`,
          color,
          display: "inline-block",
          paddingBottom: size * 0.16,
          marginBottom: -size * 0.16,
        }}
      >
        {children}
      </span>
    </div>
  );
};

/** The one colour in the film. Gold marks "you", exactly as it does in the product. */
export const Gold: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.spot }}>{children}</span>;

/** The evidence line: what was scanned and when. Small, dated, always true. */
export const Stamp: React.FC<{ f: number; at: number; size: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ f, at, size, style, children }) => {
  const o = at <= 0 ? 1 : tween(f, at, at + 8, 0, 1, E.enter);
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: size,
        fontWeight: 400,
        letterSpacing: "-0.015em",
        lineHeight: 1.35,
        color: "rgba(250,250,250,0.56)",
        opacity: o,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
