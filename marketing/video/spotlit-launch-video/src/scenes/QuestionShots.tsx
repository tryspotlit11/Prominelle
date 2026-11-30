import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../lib/brand";
import { E, path } from "../lib/anim";
import { Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Stamp } from "../components/Type";
import { QUESTIONS, typedText } from "../timeline";
import fresh from "../fresh.json";

/** The hook line. It stays on screen across the first cuts, so the first frame already says everything. */
export const HookLine: React.FC = () => {
  const { tall } = useFormat();
  return (
    <div
      style={{
        position: "absolute",
        left: tall ? 120 : 150,
        top: tall ? 360 : 150,
        width: tall ? 780 : 1500,
        fontFamily: FONT,
        fontSize: tall ? 62 : 50,
        fontWeight: 500,
        letterSpacing: "-0.028em",
        lineHeight: 1.14,
        color: C.ink,
      }}
    >
      Your next customer just asked ChatGPT.
    </div>
  );
};

const Caret: React.FC<{ size: number }> = ({ size }) => (
  <span
    style={{
      display: "inline-block",
      width: Math.max(2, size * 0.05),
      height: size * 1.02,
      marginLeft: size * 0.05,
      verticalAlign: `-${size * 0.14}px`,
      background: C.ink,
    }}
  />
);

/**
 * One buyer question in two shots: typed big on black, then a hard cut to the real answer, tight on the names.
 */
export const QuestionShot: React.FC<{
  name: "crm" | "agency" | "shoes";
  q: "q1" | "q2" | "q3";
  dur: number;
}> = ({ name, q, dur }) => {
  const f = useCurrentFrame();
  const { W, H, tall } = useFormat();
  const t = QUESTIONS[q];
  const text = typedText(t, f);
  const enter = t.enter;
  const info = (fresh as any)[name];
  const size = tall ? 66 : 58;

  if (f < enter + 1) {
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: tall ? 120 : 150,
            top: tall ? 640 : 480,
            width: tall ? 780 : 1640,
            fontFamily: FONT,
            fontSize: size,
            fontWeight: 400,
            letterSpacing: "-0.024em",
            lineHeight: 1.2,
            color: C.inkSoft,
          }}
        >
          {text}
          <Caret size={size} />
        </div>
      </AbsoluteFill>
    );
  }

  // The answer: a tight crop of the real view, already moving when we cut to it.
  const local = f - (enter + 1);
  const len = dur - (enter + 1);
  const s = tall ? 2.85 : 2.6;
  const focus = info.focus as { x: number; y: number };
  const lookY = path(local, [[0, focus.y + 22], [len, focus.y + 34]], E.linear);
  const screen = tall ? { x: 120, y: 820 } : { x: 150, y: 620 };
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={info.w}
          h={info.h}
          src={`screens/${info.file}`}
          at={screen}
          look={{ x: focus.x, y: lookY }}
          s={s}
          radius={0}
          light={{ x: focus.x + (tall ? 170 : 330), y: focus.y + 24, rx: tall ? 460 : 860, ry: info.ry ?? 150, floor: 0.985, core: 0.42, glow: 0.02 }}
        />
      </Stage>
      <Shade side="top" solid={tall ? 490 : 226} fade={50} />
      <Shade side="bottom" solid={tall ? 760 : 134} fade={tall ? 80 : 60} />
      <Stamp f={0} at={0} size={tall ? 28 : 24} style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 1208 : 986 }}>
        Real ChatGPT answer · {fresh.date}
      </Stamp>
    </AbsoluteFill>
  );
};
