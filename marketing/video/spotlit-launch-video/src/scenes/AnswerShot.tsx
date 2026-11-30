import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../lib/brand";
import { E, path } from "../lib/anim";
import { Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Stamp } from "../components/Type";
import { EV, QUESTIONS, typedText } from "../timeline";
import answers from "../answers.json";
import { HookLine } from "./QuestionShots";

const A = (answers as any).a_spotlit;
const T = QUESTIONS.q4;

const headY = (i: number) => A.heads[i + 1].y + 16; // "1. Profound", "2. Peec AI", "3. Otterly.AI"

// Name, hold, name, hold, name. The one long tilted move in the film, on the one answer that matters.
const lookY = (g: number) =>
  path(
    g,
    [
      [0, headY(0) - 90],
      [EV.names[0], headY(0) + 60],
      [EV.names[0] + 8, headY(0) + 60],
      [EV.names[1], headY(1) + 60],
      [EV.names[1] + 8, headY(1) + 60],
      [EV.names[2], headY(2) + 60],
    ],
    E.travel,
  );

/** The fourth question is the real one. Typed on black, then a hard cut into the answer, down the names. */
export const AnswerShot: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  const { W, H, tall } = useFormat();
  const enter = T.enter;
  const size = tall ? 66 : 58;
  if (f <= enter) {
    return (
      <AbsoluteFill>
        <HookLine />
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
          {typedText(T, f)}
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
        </div>
      </AbsoluteFill>
    );
  }
  const g = f - (enter + 1);
  const y = lookY(g);
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={A.w}
          h={2300}
          src="screens/a_spotlit_clean.png"
          at={tall ? { x: 540, y: 760 } : { x: W / 2, y: H / 2 - 40 }}
          look={{ x: tall ? 345 : 440, y }}
          s={tall ? 2.6 : 2.35}
          rx={tall ? 9 : 13}
          ry={tall ? -5 : -9}
          rz={tall ? 0 : 1.2}
          radius={20}
          light={{ x: tall ? 345 : 440, y: y - 30, rx: tall ? 520 : 760, ry: tall ? 290 : 270, floor: 0.985, core: 0.36, glow: 0.02 }}
        />
      </Stage>
      <Shade side="bottom" solid={tall ? 760 : 134} fade={tall ? 80 : 60} />
      <Stamp f={0} at={0} size={tall ? 28 : 24} style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 1208 : 986 }}>
        Real ChatGPT answer · {A.date}
      </Stamp>
    </AbsoluteFill>
  );
};
