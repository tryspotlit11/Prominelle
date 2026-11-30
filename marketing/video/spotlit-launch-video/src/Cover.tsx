import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "./lib/brand";
import { useFormat } from "./components/Stage";
import { Lockup, lockupWidth } from "./components/Logo";

/** The custom thumbnail for YouTube and LinkedIn: the film's one question, and who is asking. */
export const Cover: React.FC = () => {
  const { W, tall } = useFormat();
  const h = tall ? 62 : 54;
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: tall ? 112 : 112,
          fontWeight: 500,
          letterSpacing: "-0.034em",
          lineHeight: 1.08,
          color: C.ink,
          textAlign: "center",
        }}
      >
        Did ChatGPT
        <br />
        name <span style={{ color: C.spot }}>you</span>?
      </div>
      <div style={{ position: "absolute", bottom: tall ? 700 : 96, left: (W - lockupWidth(h)) / 2 }}>
        <Lockup height={h} cut={1} letters={1} dot={1} id="ltc" />
      </div>
    </AbsoluteFill>
  );
};
