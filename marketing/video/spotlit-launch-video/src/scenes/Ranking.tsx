import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { E, path, spark, tween } from "../lib/anim";
import { Part, Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Lit, Stamp } from "../components/Type";
import screens from "../screens.json";
import { EV, HITS, SCENES } from "../timeline";

const P = (screens as any).ranking;
const SRC = "screens/ranking.png";
export const GOLD_AT = HITS.gold - SCENES.ranking.from;

/** The climax: names arrive fast, a pause, and the only gold thing in the room is us, in last place. */
export const Ranking: React.FC = () => {
  const f = useCurrentFrame();
  const { tall } = useFormat();
  const rows = P.parts.rows as { x: number; y: number; w: number; h: number }[];
  const youY = rows[6].y + 20;
  const s = path(f, [[GOLD_AT + 1, tall ? 2.8 : 2.65], [GOLD_AT + 20, tall ? 3.1 : 3.5]], E.land);
  const lookY = path(f, [[GOLD_AT + 1, 262], [GOLD_AT + 20, youY]], E.land);
  const hit = spark(f, GOLD_AT);
  const lightY = path(f, [[0, 232], [34, 290], [GOLD_AT, youY]], E.move);
  const floor = tween(f, GOLD_AT, GOLD_AT + 6, 0.96, 0.98, E.enter);
  const rx = tween(f, GOLD_AT, GOLD_AT + 10, 420, 300, E.enter);
  const ry = tween(f, GOLD_AT, GOLD_AT + 10, 210, 80, E.enter);
  const beforeOut = GOLD_AT - 3;
  const afterAt = GOLD_AT + 14;
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={P.w}
          h={P.h}
          src="screens/ranking-base.png"
          at={tall ? { x: 540, y: 940 } : { x: 1340, y: 540 }}
          look={{ x: 176, y: lookY }}
          s={s}
          radius={18}
          light={{ x: 176, y: lightY, rx, ry, floor, core: 0.42, glow: 0.02 }}
        >
          {rows.slice(0, 6).map((r, i) => {
            const at = EV.rows.start + i * EV.rows.step;
            const o = tween(f, at, at + 5, 0, 1, E.enter);
            return f >= at ? <Part key={i} src={SRC} w={P.w} rect={r} opacity={o} dy={tween(f, at, at + 8, 4, 0, E.enter)} /> : null;
          })}
          {f >= GOLD_AT ? <Part src={SRC} w={P.w} rect={rows[6]} opacity={Math.min(1, hit * 1.5)} /> : null}
          {f >= GOLD_AT ? (
            <div
              style={{
                position: "absolute",
                left: rows[6].x,
                top: rows[6].y,
                width: rows[6].w,
                height: rows[6].h,
                background: `rgba(236,208,140,${0.09 * Math.min(1, hit)})`,
                mixBlendMode: "screen",
              }}
            />
          ) : null}
        </Plane>
      </Stage>
      {tall ? <Shade side="top" solid={560} fade={80} /> : <Shade side="left" solid={740} fade={60} />}
      <div style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 340 : 436, width: tall ? 780 : 620 }}>
        {f < beforeOut + 5 ? (
          <Lit f={f} at={2} out={beforeOut} size={tall ? 76 : 66}>
            See who it
            <br />
            names instead.
          </Lit>
        ) : null}
        {f >= afterAt ? (
          <>
            <Lit f={f} at={afterAt} size={tall ? 76 : 66}>
              Last place.
              <br />
              For now.
            </Lit>
            <Stamp f={f} at={afterAt + 12} size={tall ? 28 : 24} style={{ marginTop: tall ? 26 : 28 }}>
              #14 of 14 brands · 23 Oct 2026
            </Stamp>
          </>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
