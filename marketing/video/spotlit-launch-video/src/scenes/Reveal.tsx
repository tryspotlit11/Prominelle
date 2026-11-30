import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../lib/brand";
import { E, spark, tween } from "../lib/anim";
import { useFormat } from "../components/Stage";
import { Gold, Lit } from "../components/Type";
import { DISC_CENTER, Lockup, lockupWidth } from "../components/Logo";
import { WORDMARK_VIEWBOX } from "../lib/logo";

/** "Did it name you?" Black, one line, one word in gold. Then silence does the work. */
export const Named: React.FC = () => {
  const f = useCurrentFrame();
  const { tall } = useFormat();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Lit f={f} at={1} dur={13} size={tall ? 96 : 84} align="center" tracking="-0.03em">
        Did it name <Gold>you</Gold>?
      </Lit>
    </AbsoluteFill>
  );
};

/**
 * A disc of light opens in the dark, then is cut in two and shifted: that is the Spotlit mark.
 * `phrase`: the words that finish the sentence after the wordmark.
 */
export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, tall } = useFormat();
  const h = tall ? 92 : 108;
  const k = h / WORDMARK_VIEWBOX.h;
  const lw = lockupWidth(h);
  const phraseSize = h / 1.047;
  const phraseW = phraseSize * 4.72;
  const gap = phraseSize * 0.27;
  const total = lw + gap + phraseW;

  // The disc grows at the centre of the frame, then the lockup opens around it.
  const open = tween(f, 0, 16, 0, 1, E.enter);
  const hitCut = 16; // on the beat
  const cut = tween(f, hitCut, hitCut + 10, 0, 1, E.enter);
  const letters = tween(f, hitCut + 2, hitCut + 16, 0, 1, E.enter);
  const dot = spark(f, 32);
  const phrase = 36;

  const finalLeft = (W - total) / 2;
  const discFinalX = finalLeft + DISC_CENTER.x * k;
  // Before the cut the disc sits dead centre; it slides left into its place as the words arrive.
  const slide = tween(f, hitCut, hitCut + 16, W / 2 - discFinalX, 0, E.enter);
  const top = H / 2 - DISC_CENTER.y * k;
  const discR = DISC_CENTER.r * k;

  return (
    <AbsoluteFill>
      {f < hitCut ? (
        <div
          style={{
            position: "absolute",
            left: W / 2 - discR,
            top: H / 2 - discR,
            width: discR * 2,
            height: discR * 2,
            borderRadius: "50%",
            background: C.ink,
            transform: `scale(${0.12 + 0.88 * open})`,
            filter: `blur(${(1 - open) * 26}px)`,
            opacity: Math.min(1, open * 2.2),
          }}
        />
      ) : (
        <div style={{ position: "absolute", left: finalLeft + slide, top }}>
          <Lockup height={h} cut={cut} letters={letters} dot={dot} id="lt1" />
          <div style={{ position: "absolute", left: lw + gap, top: -0.0256 * h, whiteSpace: "nowrap" }}>
            <Lit f={f} at={phrase} dur={11} size={phraseSize} weight={500} tracking="-0.04em" lineHeight={1} color={C.inkSoft}>
              shows you.
            </Lit>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
