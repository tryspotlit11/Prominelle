// One clock for picture and sound. The audio composer imports this file too,
// so every cut, hit and key tick lands on the same frame.
export const FPS = 24;
export const BPM = 90;
export const BEAT = 16; // frames per beat at 90 BPM and 24 fps
export const BAR = 64;

export type SceneName =
  | "q1" | "q2" | "q3" | "q4" | "named" | "logo" | "ourselves" | "prompts"
  | "ranking" | "sources" | "fix" | "turn" | "end";

// Uneven on purpose: bursts against holds. `nudge` moves a cut a few frames off the beat, because a
// film cut exactly on every beat draws attention to itself. Only three cuts land dead on the music:
// "Did it name you?", the gold row and the logo.
const shots: [SceneName, number, number][] = [
  // name, length in beats, nudge in frames for the END of the shot
  ["q1", 2, -2],
  ["q2", 2, -3],
  ["q3", 2, 0],
  ["q4", 6, 0], // "Did it name you?" lands on the beat
  ["named", 4, 0],
  ["logo", 4, -3],
  ["ourselves", 6, -2],
  ["prompts", 6, -3],
  ["ranking", 8, -3],
  ["sources", 5, -2],
  ["fix", 6, -3],
  ["turn", 5, 0], // logo hit lands on the beat
  ["end", 10, 0],
];

export const SCENES = (() => {
  let beats = 0;
  let at = 0;
  const out = {} as Record<SceneName, { from: number; dur: number; to: number }>;
  for (const [name, b, nudge] of shots) {
    beats += b;
    const to = beats * BEAT + nudge;
    out[name] = { from: at, dur: to - at, to };
    at = to;
  }
  return out;
})();

export const TOTAL = SCENES.end.to;

// The three hits the whole edit is built around, in frames.
export const HITS = {
  named: SCENES.named.from,
  gold: 576, // downbeat of bar 10
  logo: SCENES.end.from,
};

// ── Typing: one schedule for the letters on screen and the key ticks ──
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export type Typed = {
  /** already on screen when the shot starts, so the very first frame reads */
  prefix: string;
  /** typed live */
  rest: string;
  keys: number[];
  enter: number;
};

/** A human rhythm: uneven gaps, a small lift after spaces. Finishes by `end`. */
function typing(prefix: string, rest: string, start: number, end: number, enter: number, seed: number): Typed {
  const r = rng(seed);
  const gaps = [...rest].map((ch) => (0.7 + r() * 0.6) * (ch === " " ? 1.3 : 1));
  const total = gaps.reduce((a, b) => a + b, 0);
  const k = (end - start) / total;
  const keys: number[] = [];
  let f = start;
  for (let i = 0; i < rest.length; i++) {
    keys.push(f);
    f += gaps[i] * k;
  }
  return { prefix, rest, keys, enter };
}

/** The text on screen at local frame f. */
export function typedText(t: Typed, f: number): string {
  let n = 0;
  for (const key of t.keys) if (key <= f) n++;
  return t.prefix + t.rest.slice(0, n);
}

// Real questions, asked in the real ChatGPT app.
export const QUESTIONS = {
  q1: typing("What is the best ", "CRM for a small team?", 0, 15, 17, 11),
  q2: typing("What is the best ", "SEO agency for small businesses?", 0, 15, 16, 23),
  q3: typing("What are the best ", "running shoes right now?", 0, 15, 17, 37),
  q4: typing("What is the best ", "AI visibility monitoring software right now?", 0, 30, 34, 41),
} as const;


// Everything that makes a sound and happens on screen, so picture and audio can't drift apart.
export const EV = {
  names: [9, 28, 47], // q4, frames after the cut into the answer: the camera lands on a name
  pills: { start: 6, step: 8, n: 8 }, // prompts: "Missing" arrives on eighth notes
  rows: { start: 6, step: 6, n: 6 }, // ranking: the names above us
  fix: { pan: [26, 42] as [number, number], arrive: 50, press: 58 },
  turn: { typeFrom: 14, step: 1.45, press: 52, domain: "yourbrand.com" },
};

export const turnKeys = () =>
  [...EV.turn.domain].map((_, i) => EV.turn.typeFrom + i * EV.turn.step + (i % 3 === 1 ? 0.5 : 0));

/** Film frames shot with the real shutter (scripts/render.mjs): only where the camera truly travels. */
export const SHUTTER_WINDOWS: [number, number][] = (() => {
  const cut = SCENES.q4.from + QUESTIONS.q4.enter + 1;
  return [
    [cut, cut + EV.names[0]],
    [cut + EV.names[0] + 8, cut + EV.names[1]],
    [cut + EV.names[1] + 8, cut + EV.names[2]],
    [SCENES.prompts.from, SCENES.prompts.to],
    [HITS.gold, HITS.gold + 16],
    [SCENES.fix.from + EV.fix.pan[0], SCENES.fix.from + EV.fix.pan[1] + 1],
  ];
})();
