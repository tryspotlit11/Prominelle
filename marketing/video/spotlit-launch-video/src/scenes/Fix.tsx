import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../lib/brand";
import { E, path, tween } from "../lib/anim";
import { Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Cursor } from "../components/Cursor";
import { Lit } from "../components/Type";
import screens from "../screens.json";
import { EV } from "../timeline";

const P = (screens as any).write_first;

const FIX_PAN = EV.fix.pan;
const ARRIVE = EV.fix.arrive;
const PRESS = EV.fix.press;

/** The way out: the page to write next, from the real answers. One press. */
export const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const { W, tall } = useFormat();
  const b = P.parts.write[0] as { x: number; y: number; w: number; h: number };
  const q = P.parts.questions[0] as { x: number; y: number };
  const s = tall ? 2.4 : 2.5;
  // First the question and what ChatGPT said, then a fast move across to the button.
  const lookStart = q.x + (W / 2 - (tall ? 120 : 150)) / s;
  const lookEnd = b.x + b.w - (W / 2 - (tall ? 120 : 150)) / s + 4;
  const lookX = path(f, [[FIX_PAN[0], lookStart], [FIX_PAN[1], lookEnd]], E.travel);
  const lookY = 122;
  const lx = path(f, [[FIX_PAN[0], lookStart], [FIX_PAN[1], lookEnd]], E.travel);
  const curX = path(f, [[FIX_PAN[1] - 4, b.x + b.w + 60], [ARRIVE, b.x + b.w * 0.62]], E.move);
  const curY = path(f, [[FIX_PAN[1] - 4, b.y + 120], [ARRIVE, b.y + b.h * 0.56]], E.move);
  const press = tween(f, PRESS, PRESS + 3, 0, 1, E.enter) * tween(f, PRESS + 5, PRESS + 10, 1, 0, E.enter);
  const fill = tween(f, PRESS, PRESS + 2, 0, 1, E.enter);
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={P.w}
          h={P.h}
          src="screens/write_first.png"
          at={tall ? { x: 540, y: 860 } : { x: W / 2, y: 620 }}
          look={{ x: lookX, y: lookY }}
          s={s}
          light={{ x: lx, y: q.y + 26, rx: tall ? 440 : 760, ry: tall ? 120 : 110, floor: 0.985, core: 0.5, glow: 0.02 }}
          over={
            <>
              {f >= PRESS ? (
                <div
                  style={{
                    position: "absolute",
                    left: b.x,
                    top: b.y,
                    width: b.w,
                    height: b.h,
                    borderRadius: 10,
                    background: C.ink,
                    color: "#0a0a0a",
                    fontFamily: FONT,
                    fontSize: 13,
                    fontWeight: 550,
                    letterSpacing: "-0.01em",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: fill,
                    transform: `scale(${1 - press * 0.03})`,
                  }}
                >
                  Write
                </div>
              ) : null}
              {f >= FIX_PAN[1] - 4 ? <Cursor x={curX} y={curY} size={11} press={press} /> : null}
            </>
          }
        />
      </Stage>
      <Shade side="top" solid={tall ? 560 : 300} fade={60} />
      <div style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 340 : 170, width: tall ? 780 : 1500 }}>
        <Lit f={f} at={2} size={tall ? 76 : 66}>
          See what to {tall ? <br /> : null}fix first.
        </Lit>
      </div>
    </AbsoluteFill>
  );
};
