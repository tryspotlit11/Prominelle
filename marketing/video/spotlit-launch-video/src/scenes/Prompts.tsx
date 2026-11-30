import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { E, path, tween } from "../lib/anim";
import { Part, Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Lit } from "../components/Type";
import screens from "../screens.json";
import { EV } from "../timeline";

const P = (screens as any).prompts_table;
const SRC = "screens/prompts_table.png";

/** Question after question, the same word arrives: Missing. */
export const Prompts: React.FC = () => {
  const f = useCurrentFrame();
  const { tall } = useFormat();
  const pills = P.parts.pills as { x: number; y: number; w: number; h: number }[];
  const rows = P.parts.rows as { y: number; h: number }[];
  const first = 1; // row 0 is the one question that names the brand; the shot starts below it
  const visible = EV.pills.n;
  const step = EV.pills.step; // an eighth note
  const start = EV.pills.start;
  const t = (i: number) => start + i * step;
  const last = t(visible - 1);
  const s = tall ? 2.45 : 2.2;
  const lookX = tall ? 200 : 268;
  const lookY = path(f, [[0, rows[first + 1].y], [last + 8, rows[first + 4].y]], E.linear);
  const lightY = path(f, [[0, rows[first].y + 47], [last + 4, rows[first + visible - 1].y + 47]], E.linear);
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={P.w}
          h={P.h}
          src="screens/prompts_table-base.png"
          at={tall ? { x: 540, y: 940 } : { x: 1240, y: 560 }}
          look={{ x: lookX, y: lookY }}
          s={s}
          rx={tall ? 0 : 12}
          ry={tall ? 0 : -9}
          rz={tall ? 0 : 1}
          light={{ x: tall ? 215 : 300, y: lightY, rx: tall ? 480 : 700, ry: tall ? 420 : 380, floor: 0.985, core: 0.36, glow: 0.02 }}
        >
          {pills.slice(first, first + visible).map((p, i) => {
            const at = t(i);
            const o = tween(f, at, at + 3, 0, 1, E.enter);
            const sc = tween(f, at, at + 7, 1.1, 1, E.enter);
            return f >= at ? <Part key={i} src={SRC} w={P.w} rect={p} pad={3} opacity={o} scale={sc} /> : null;
          })}
        </Plane>
      </Stage>
      {tall ? <Shade side="top" solid={560} fade={80} /> : null}
      <div style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 340 : 436, width: tall ? 780 : 640 }}>
        <Lit f={f} at={2} size={tall ? 76 : 66}>
          Named in
          <br />1 of 24 answers.
        </Lit>
      </div>
    </AbsoluteFill>
  );
};
