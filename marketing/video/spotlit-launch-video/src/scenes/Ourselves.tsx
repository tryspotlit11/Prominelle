import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { E, path } from "../lib/anim";
import { Plane, Shade, Stage, useFormat } from "../components/Stage";
import { Lit, Stamp } from "../components/Type";
import answers from "../answers.json";

const A = (answers as any).a_spotlit;

/** The twist. The same answer, now inside Spotlit: the light walks down the ranked brands and stops on our own name. */
export const Ourselves: React.FC = () => {
  const f = useCurrentFrame();
  const { tall } = useFormat();
  const s = tall ? 2.72 : 2.95;
  const look = { x: 927, y: tall ? 300 : 278 };
  const at = tall ? { x: 540, y: 880 } : { x: 1400, y: 540 };
  const rows = A.panelRows as { y: number }[];
  const noticeY = A.missing.y + A.missing.h / 2;
  // The camera holds still. Only the light moves.
  const ly = path(
    f,
    [
      [2, rows[0].y + 30],
      [36, rows[6].y],
      [48, noticeY],
    ],
    E.move,
  );
  const ry = path(f, [[2, 170], [36, 190], [48, 130]], E.land);
  return (
    <AbsoluteFill>
      <Stage>
        <Plane
          w={A.w}
          h={2300}
          src="screens/a_spotlit.png"
          at={at}
          look={look}
          s={s}
          radius={20}
          light={{ x: 927, y: ly, rx: tall ? 310 : 250, ry, floor: 0.985, core: 0.5, glow: 0.02 }}
        />
      </Stage>
      {tall ? (
        <>
          <Shade side="top" solid={560} fade={70} />
          <Shade side="left" solid={96} fade={40} />
        </>
      ) : (
        <Shade side="left" solid={900} fade={70} />
      )}
      <div style={{ position: "absolute", left: tall ? 120 : 150, top: tall ? 340 : 436, width: tall ? 780 : 760 }}>
        <Lit f={f} at={3} size={tall ? 76 : 66}>
          We scanned
          <br />
          ourselves first.
        </Lit>
        <Stamp f={f} at={16} size={tall ? 28 : 24} style={{ marginTop: tall ? 26 : 28 }}>
          Real scan of tryspotlit.com · {A.date}
        </Stamp>
      </div>
    </AbsoluteFill>
  );
};
