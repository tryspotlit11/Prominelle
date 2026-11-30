import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C } from "./lib/brand";
import { SCENES } from "./timeline";
import { Finish } from "./components/Finish";
import { HookLine, QuestionShot } from "./scenes/QuestionShots";
import { AnswerShot } from "./scenes/AnswerShot";
import { LogoReveal, Named } from "./scenes/Reveal";
import { Ourselves } from "./scenes/Ourselves";
import { Prompts } from "./scenes/Prompts";
import { Ranking } from "./scenes/Ranking";
import { Sources } from "./scenes/Sources";
import { Fix } from "./scenes/Fix";
import { End, Turn } from "./scenes/Close";

const S: React.FC<{ name: keyof typeof SCENES; children: React.ReactNode }> = ({ name, children }) => (
  <Sequence from={SCENES[name].from} durationInFrames={SCENES[name].dur} name={name} layout="none">
    {children}
  </Sequence>
);

/** Hard cuts only. Every shot is one idea. */
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <S name="q1"><QuestionShot name="crm" q="q1" dur={SCENES.q1.dur} /></S>
      <S name="q2"><QuestionShot name="agency" q="q2" dur={SCENES.q2.dur} /></S>
      <S name="q3"><QuestionShot name="shoes" q="q3" dur={SCENES.q3.dur} /></S>
      {f < SCENES.q4.from ? <HookLine /> : null}
      <S name="q4"><AnswerShot dur={SCENES.q4.dur} /></S>
      <S name="named"><Named /></S>
      <S name="logo"><LogoReveal /></S>
      <S name="ourselves"><Ourselves /></S>
      <S name="prompts"><Prompts /></S>
      <S name="ranking"><Ranking /></S>
      <S name="sources"><Sources /></S>
      <S name="fix"><Fix /></S>
      <S name="turn"><Turn /></S>
      <S name="end"><End /></S>
      <Finish />
    </AbsoluteFill>
  );
};
