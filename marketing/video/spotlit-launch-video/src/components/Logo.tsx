import React from "react";
import { C } from "../lib/brand";
import { tween } from "../lib/anim";
import { I_DOT, LETTERS_PATH, WORDMARK_VIEWBOX } from "../lib/logo";

/**
 * The real logo, built from the film's own idea: a disc of light, cut in two, shifted.
 * The gold dot on the "i" arrives last.
 * cut 0..1: full disc -> real mark. letters 0..1: wordmark slides out. dot 0..1: gold spot.
 */
export const Lockup: React.FC<{
  height: number;
  cut: number;
  letters: number;
  dot: number;
  color?: string;
  id?: string;
}> = ({ height, cut, letters, dot, color = C.ink, id = "lt" }) => {
  const k = height / WORDMARK_VIEWBOX.h;
  const w = WORDMARK_VIEWBOX.w * k;
  // Real mark: top half centred at x=33 with its flat at y=29, bottom half centred at x=25 with its flat at y=35.
  // At cut=0 both halves meet as one disc centred at (29, 32).
  const dx = 4 * (1 - cut);
  const dy = 3 * (1 - cut);
  const lettersW = (WORDMARK_VIEWBOX.w - 128 + 6) * letters;
  return (
    <svg width={w} height={height} viewBox={`0 0 ${WORDMARK_VIEWBOX.w} ${WORDMARK_VIEWBOX.h}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <clipPath id={id}>
          <rect x={128} y={-30} width={lettersW} height={170} />
        </clipPath>
      </defs>
      <g transform="translate(0 0) scale(1.5763) translate(2 -2)">
        <path fill={color} transform={`translate(${-dx} ${dy})`} d="M6 29A27 27 0 0 1 60 29Z" />
        <path fill={color} transform={`translate(${dx} ${-dy})`} d="M-2 35H52A27 27 0 0 1 -2 35Z" />
      </g>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${134.1 - (1 - letters) * 54} 83.66)`}>
          <path fill={color} d={LETTERS_PATH} />
        </g>
      </g>
      {dot > 0.001 ? (
        <g transform="translate(134.1 83.66)">
          <circle cx={I_DOT.cx} cy={I_DOT.cy} r={I_DOT.r * 4.2} fill={C.spot} opacity={0.3 * Math.min(1, dot * 1.6) * (1 - 0.72 * dot)} style={{ filter: "blur(7px)" }} />
          <circle cx={I_DOT.cx} cy={I_DOT.cy} r={I_DOT.r * tween(dot, 0, 0.7, 0.15, 1)} fill={C.spot} />
        </g>
      ) : null}
    </svg>
  );
};

/** Full width of the lockup at a given height. */
export const lockupWidth = (height: number) => (WORDMARK_VIEWBOX.w * height) / WORDMARK_VIEWBOX.h;

/** Centre of the disc inside the lockup, as a share of its height (used so the opening light lands exactly on it). */
export const DISC_CENTER = { x: (29 + 2) * 1.5763, y: (32 - 2) * 1.5763, r: 27 * 1.5763 };
