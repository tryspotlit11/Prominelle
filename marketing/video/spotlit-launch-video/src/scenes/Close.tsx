import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, MONO } from "../lib/brand";
import { E, path, spark, tween } from "../lib/anim";
import { useFormat } from "../components/Stage";
import { Cursor } from "../components/Cursor";
import { Gold, Lit, Stamp } from "../components/Type";
import { DISC_CENTER, Lockup, lockupWidth } from "../components/Logo";
import { WORDMARK_VIEWBOX } from "../lib/logo";
import { EV, SCENES, turnKeys } from "../timeline";

const DOMAIN = EV.turn.domain;
const PRESS = EV.turn.press;
const TURN_KEYS = turnKeys();

function endLayout(W: number, H: number, tall: boolean) {
  const h = tall ? 110 : 112;
  const k = h / WORDMARK_VIEWBOX.h;
  const lw = lockupWidth(h);
  const left = (W - lw) / 2;
  const top = tall ? 470 : 268;
  return { h, k, lw, left, top, discX: left + DISC_CENTER.x * k, discY: top + DISC_CENTER.y * k, discR: DISC_CENTER.r * k };
}

/** "Your turn." The real scan box, gold ring on, a real press. Then the light gathers. */
export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, tall } = useFormat();
  const dur = SCENES.turn.dur;
  const typed = TURN_KEYS.filter((k) => k <= f).length;
  const focus = tween(f, 10, 14, 0, 1, E.enter);
  const press = tween(f, PRESS, PRESS + 3, 0, 1, E.enter) * tween(f, PRESS + 4, PRESS + 9, 1, 0, E.enter);
  const fieldW = tall ? 780 : 860;
  const fieldH = tall ? 112 : 100;
  const fs = tall ? 40 : 36;
  const fieldX = (W - fieldW) / 2;
  const fieldY = tall ? 820 : 548;
  const btnW = tall ? 214 : 196;
  const btnX = fieldX + fieldW - btnW - 10;
  const btnY = fieldY + 10;
  const curX = path(f, [[28, fieldX + fieldW + 60], [48, btnX + btnW * 0.6]], E.move);
  const curY = path(f, [[28, fieldY + 170], [48, btnY + (fieldH - 20) * 0.55]], E.move);

  // After the press: cut to the dark, and a disc of light gathers exactly where the mark will be.
  const gatherAt = PRESS + 11;
  const L = endLayout(W, H, tall);
  const gather = tween(f, gatherAt, dur - 4, 0, 1, E.enter);

  if (f >= gatherAt) {
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: L.discX - L.discR,
            top: L.discY - L.discR,
            width: L.discR * 2,
            height: L.discR * 2,
            borderRadius: "50%",
            background: C.ink,
            transform: `scale(${0.1 + 0.9 * gather})`,
            filter: `blur(${(1 - gather) * 24}px)`,
            opacity: Math.min(1, gather * 2),
          }}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: tall ? 600 : 356, display: "flex", justifyContent: "center" }}>
        <Lit f={f} at={1} dur={10} size={tall ? 92 : 84} align="center">
          <Gold>Your</Gold> turn.
        </Lit>
      </div>
      <div
        style={{
          position: "absolute",
          left: fieldX,
          top: fieldY,
          width: fieldW,
          height: fieldH,
          borderRadius: 24,
          background: `rgba(255,255,255,${0.035 + focus * 0.015})`,
          boxShadow: focus > 0.01
            ? `inset 0 0 0 2px rgba(236,208,140,${0.6 * focus}), 0 0 0 6px rgba(236,208,140,${0.1 * focus})`
            : "inset 0 0 0 2px rgba(255,255,255,0.1)",
          fontFamily: FONT,
          fontSize: fs,
          letterSpacing: "-0.02em",
          display: "flex",
          alignItems: "center",
          paddingLeft: tall ? 40 : 36,
          color: C.ink,
        }}
      >
        {DOMAIN.slice(0, typed)}
        <span style={{ display: "inline-block", width: 2.5, height: fs * 1.05, marginLeft: 3, background: C.ink, opacity: focus }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: btnX,
          top: btnY,
          width: btnW,
          height: fieldH - 20,
          borderRadius: 16,
          background: C.ink,
          color: "#0a0a0a",
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: tall ? 34 : 30,
          letterSpacing: "-0.02em",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${1 - press * 0.03})`,
        }}
      >
        Scan free
      </div>
      {f >= 28 ? <Cursor x={curX} y={curY} size={tall ? 30 : 28} press={press} /> : null}
    </AbsoluteFill>
  );
};

/** The last hit: the disc is cut, the words arrive, the gold spark comes last. Then the film stands still and lets you read. */
export const End: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, tall } = useFormat();
  const L = endLayout(W, H, tall);
  const cut = tween(f, 0, 9, 0, 1, E.enter);
  const letters = tween(f, 1, 15, 0, 1, E.enter);
  const dot = spark(f, 16);
  const centerY = L.top + L.h;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: L.left, top: L.top }}>
        <Lockup height={L.h} cut={cut} letters={letters} dot={dot} id="lt2" />
      </div>
      <div style={{ position: "absolute", left: tall ? 120 : 0, right: tall ? 120 : 0, top: centerY + (tall ? 70 : 52) }}>
        <Lit f={f} at={30} dur={12} size={tall ? 66 : 58} align="center" lineHeight={1.14} tracking="-0.03em">
          See why AI recommends {tall ? <br /> : null}your competitors.
        </Lit>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: tall ? 980 : 630,
          textAlign: "center",
          fontFamily: FONT,
          opacity: tween(f, 46, 54, 0, 1, E.enter),
        }}
      >
        <div style={{ fontSize: tall ? 62 : 56, fontWeight: 500, letterSpacing: "-0.028em", color: C.ink }}>tryspotlit.com</div>
        <div style={{ marginTop: tall ? 14 : 12, fontSize: tall ? 40 : 36, fontWeight: 400, letterSpacing: "-0.018em", color: C.inkSoft }}>
          First scan free. No card.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: tall ? 120 : 0,
          right: tall ? 120 : 0,
          top: tall ? 1150 : 890,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: tall ? 24 : 20,
          lineHeight: 1.5,
          letterSpacing: "-0.015em",
          color: C.inkFaint,
          opacity: tween(f, 58, 66, 0, 1, E.enter),
        }}
      >
        Founding price: $19 a month for the first 100 customers.
        <br />
        Real answers from the ChatGPT app. Not affiliated with OpenAI.
      </div>
    </AbsoluteFill>
  );
};
