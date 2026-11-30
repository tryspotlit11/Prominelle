import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { E, path } from "../lib/anim";
import { Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Lit, Stamp } from "../components/Type";
import screens from "../screens.json";

const P = (screens as any).sources_table;

/** Why: the real pages ChatGPT read. The camera holds; the light goes down the list of sites. */
export const Sources: React.FC = () => {
  const f = useCurrentFrame();
  const { tall } = useFormat();
  const rows = P.parts.rows as { y: number; h: number }[];
  const rowY = (i: number) => rows[i].y + rows[i].h / 2;
  const s = tall ? 2.7 : 2.3;
  const ly = path(f, [[0, rowY(1)], [46, rowY(4)]], E.move);
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={P.w}
          h={P.h}
          src="screens/sources_table.png"
          at={tall ? { x: 540, y: 960 } : { x: 960, y: 730 }}
          look={tall ? { x: 208, y: rowY(3) } : { x: 420, y: rowY(3) }}
          s={s}
          radius={0}
          light={{ x: tall ? 208 : 420, y: ly, rx: tall ? 460 : 1000, ry: tall ? 300 : 280, floor: 0.985, core: 0.4, glow: 0.02 }}
        />
      </Stage>
      <Shade side="top" solid={tall ? 600 : 290} fade={tall ? 70 : 60} />
      <div style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 340 : 118, width: tall ? 780 : 1500 }}>
        <Lit f={f} at={2} size={tall ? 76 : 66}>
          See which pages {tall ? <br /> : null}it trusts.
        </Lit>
        <Stamp f={f} at={14} size={tall ? 28 : 24} style={{ marginTop: tall ? 26 : 20 }}>
          47 pages on 34 sites. 10 of the top 10 don't mention us.
        </Stamp>
      </div>
    </AbsoluteFill>
  );
};
