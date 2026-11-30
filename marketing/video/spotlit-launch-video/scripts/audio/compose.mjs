// The Spotlit launch score. Original, synthesised note by note here, no samples and no loops,
// so there is nothing for any platform's copyright matching to claim.
// It reads the film's own timeline, so every hit lands on the frame it belongs to.
//
//   node --experimental-strip-types scripts/audio/compose.mjs
//
// Story of the music: a question nobody has answered (D minor, almost empty) -> a hit and real silence ->
// light arrives (the first warm chord) -> it builds while the proof stacks up -> a dominant that promises an
// answer and resolves the wrong way as we land in last place -> a dip -> it builds again and this time
// resolves home, in F major, on the logo. Then it rings out.
import fs from "node:fs";
import path from "node:path";
import { FPS, BPM, BEAT, SCENES, TOTAL, HITS, QUESTIONS, EV, turnKeys } from "../../src/timeline.ts";

const SR = 48000;
const LEN = TOTAL / FPS;
const N = Math.ceil(LEN * SR);
const TAU = Math.PI * 2;

const T = (frame) => frame / FPS; // seconds at a film frame
const beatT = (b) => (b * 60) / BPM; // seconds at a beat number
const barT = (bar, beat = 0) => beatT(bar * 4 + beat);
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Small deterministic random source: same score on every run.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry(20261105);

const bus = () => [new Float32Array(N), new Float32Array(N)];
const keys = bus();
const pad = bus();
const arp = bus();
const bass = bus();
const kickBus = bus();
const perc = bus();
const fx = bus();
const duck = new Float32Array(N).fill(1);

const panGains = (p) => {
  const a = ((clamp(p, -1, 1) + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
};

// ── Felt piano: soft hammer, slightly stretched partials, two strings per note ──────────────
function piano(t, midi, vel = 0.5, ring = 3.4) {
  const f0 = mtof(midi);
  const [gL, gR] = panGains(clamp((midi - 62) / 40, -0.4, 0.4));
  const start = Math.floor(t * SR);
  const bright = 0.34 + 0.5 * vel;
  const parts = f0 > 1000 ? 5 : f0 > 500 ? 7 : 10;
  const maxLen = Math.floor(ring * 1.6 * SR);
  const L = keys[0];
  const R = keys[1];
  for (let k = 1; k <= parts; k++) {
    const fk = k * f0 * Math.sqrt(1 + 0.00032 * k * k);
    if (fk > 6500) break;
    const amp = (vel * Math.pow(bright, k - 1)) / Math.pow(k, 1.05);
    const tau = (ring * 0.46) / (1 + 0.45 * (k - 1));
    for (const det of [-0.28, 0.28]) {
      const w = (TAU * (fk + det * k * 0.6)) / SR;
      let ph = rand() * 0.2;
      const stop = Math.min(N - start, maxLen);
      for (let i = 0; i < stop; i++) {
        const env = (1 - Math.exp(-i / (0.0045 * SR))) * Math.exp(-i / (tau * SR));
        const v = 0.5 * amp * env * Math.sin(ph);
        L[start + i] += v * gL;
        R[start + i] += v * gR;
        ph += w;
      }
    }
  }
  // the felt: a tiny low thump, not a click
  const thump = Math.floor(0.03 * SR);
  for (let i = 0; i < thump && start + i < N; i++) {
    const e = Math.exp(-i / (0.006 * SR));
    const v = vel * 0.12 * e * Math.sin((TAU * 170 * i) / SR);
    L[start + i] += v * gL;
    R[start + i] += v * gR;
  }
}

// ── Pad: detuned, band-limited saws through a moving low-pass filter ────────────────────────
function polyblep(t, dt) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}

function padChord(t0, t1, notes, level, cut0, cut1, { atk = 0.9, rel = 1.4 } = {}) {
  const start = Math.floor(t0 * SR);
  const len = Math.min(N - start, Math.floor((t1 - t0 + rel) * SR));
  if (len <= 0) return;
  const holdEnd = Math.floor((t1 - t0) * SR);
  const tL = new Float64Array(len);
  const tR = new Float64Array(len);
  const detunes = [-11, -4.5, 4.5, 11];
  const pans = [-0.7, 0.35, -0.35, 0.7];
  const norm = level / Math.sqrt(notes.length * detunes.length);
  for (const m of notes) {
    const base = mtof(m);
    detunes.forEach((c, v) => {
      const f = base * Math.pow(2, c / 1200);
      const dt = f / SR;
      let ph = rand();
      const [gL, gR] = panGains(pans[v]);
      for (let i = 0; i < len; i++) {
        let s = 2 * ph - 1;
        s -= polyblep(ph, dt);
        const out = s * norm;
        tL[i] += out * gL;
        tR[i] += out * gR;
        ph += dt;
        if (ph >= 1) ph -= 1;
      }
    });
  }
  // Two-pole state-variable low-pass, cutoff sweeping exponentially.
  for (const ch of [tL, tR]) {
    let low = 0;
    let band = 0;
    for (let i = 0; i < len; i++) {
      const p = i / Math.max(1, holdEnd);
      const fc = 1.3 * cut0 * Math.pow(cut1 / cut0, Math.min(1, p));
      const g = 2 * Math.sin((Math.PI * Math.min(fc, 12000)) / SR);
      low += g * band;
      const high = ch[i] - low - 0.9 * band;
      band += g * high;
      ch[i] = low;
    }
  }
  for (let i = 0; i < len; i++) {
    const a = 1 - Math.exp(-i / (atk * 0.42 * SR));
    const r = i > holdEnd ? Math.exp(-(i - holdEnd) / (rel * 0.36 * SR)) : 1;
    pad[0][start + i] += tL[i] * a * r;
    pad[1][start + i] += tR[i] * a * r;
  }
}

// ── Pluck for the pulse ─────────────────────────────────────────────────────────────────────
function pluck(t, midi, vel, bright, pan) {
  const f0 = mtof(midi);
  const start = Math.floor(t * SR);
  const [gL, gR] = panGains(pan);
  const len = Math.min(N - start, Math.floor(0.62 * SR));
  for (let k = 1; k <= 7; k++) {
    const fk = k * f0;
    if (fk > 7000) break;
    const amp = (vel * Math.pow(bright, k - 1)) / k;
    const tau = 0.22 / (1 + 0.55 * (k - 1));
    const w = (TAU * fk) / SR;
    for (let i = 0; i < len; i++) {
      const e = (1 - Math.exp(-i / (0.0018 * SR))) * Math.exp(-i / (tau * SR));
      const v = amp * e * Math.sin(w * i);
      arp[0][start + i] += v * gL;
      arp[1][start + i] += v * gR;
    }
  }
}

// ── Sub ─────────────────────────────────────────────────────────────────────────────────────
function sub(t0, t1, midi, level) {
  const f = mtof(midi);
  const start = Math.floor(t0 * SR);
  const hold = Math.floor((t1 - t0) * SR);
  const rel = Math.floor(0.16 * SR);
  const len = Math.min(N - start, hold + rel);
  const w = (TAU * f) / SR;
  for (let i = 0; i < len; i++) {
    const a = Math.min(1, i / (0.03 * SR));
    const r = i > hold ? 1 - (i - hold) / rel : 1;
    const v = level * a * r * (Math.sin(w * i) + 0.22 * Math.sin(2 * w * i));
    bass[0][start + i] += v;
    bass[1][start + i] += v;
  }
}

// ── Soft kick, which also pushes the pad and pulse out of the way ───────────────────────────
function kick(t, vel) {
  const start = Math.floor(t * SR);
  const len = Math.min(N - start, Math.floor(0.42 * SR));
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const s = i / SR;
    const f = 44 + 62 * Math.exp(-s / 0.028);
    ph += (TAU * f) / SR;
    const v = vel * Math.exp(-s / 0.15) * Math.sin(ph);
    kickBus[0][start + i] += v;
    kickBus[1][start + i] += v;
  }
  const rel = Math.floor(0.3 * SR);
  for (let i = 0; i < rel && start + i < N; i++) {
    const d = 1 - 0.34 * vel * Math.exp(-i / (0.1 * SR));
    duck[start + i] = Math.min(duck[start + i], d);
  }
}

// ── Small sounds: every one is tied to something you see happen ─────────────────────────────
function click(target, t, vel, tone, { pan = 0, noiseMs = 5, bodyMs = 10, hp = 1800 } = {}) {
  const start = Math.floor(t * SR);
  const [gL, gR] = panGains(pan);
  const len = Math.min(N - start, Math.floor(0.09 * SR));
  let lp = 0;
  const alpha = Math.exp((-TAU * hp) / SR);
  const w = (TAU * tone) / SR;
  for (let i = 0; i < len; i++) {
    const n = rand() * 2 - 1;
    lp = alpha * lp + (1 - alpha) * n;
    const hi = n - lp;
    const v = vel * (0.55 * hi * Math.exp(-i / ((noiseMs / 1000) * SR)) + 0.8 * Math.sin(w * i) * Math.exp(-i / ((bodyMs / 1000) * SR)));
    target[0][start + i] += v * gL;
    target[1][start + i] += v * gR;
  }
}

function bell(t, midi, vel) {
  const f = mtof(midi);
  const start = Math.floor(t * SR);
  const ratios = [1, 2.003, 2.76, 5.41, 8.93];
  const amps = [1, 0.52, 0.32, 0.14, 0.06];
  const taus = [1.5, 1.1, 0.7, 0.32, 0.16];
  const len = Math.min(N - start, Math.floor(4.2 * SR));
  ratios.forEach((r, j) => {
    for (const det of [-0.5, 0.5]) {
      const w = (TAU * (f * r + det)) / SR;
      const [gL, gR] = panGains(det * 0.5);
      if (f * r > 15000) return;
      for (let i = 0; i < len; i++) {
        const e = (1 - Math.exp(-i / (0.0012 * SR))) * Math.exp(-i / (taus[j] * SR));
        const v = 0.5 * vel * amps[j] * e * Math.sin(w * i);
        fx[0][start + i] += v * gL;
        fx[1][start + i] += v * gR;
      }
    }
  });
}

function boom(t, vel, { from = 96, to = 33, decay = 0.95 } = {}) {
  const start = Math.floor(t * SR);
  const len = Math.min(N - start, Math.floor(decay * 3.4 * SR));
  let ph = 0;
  let lpn = 0;
  for (let i = 0; i < len; i++) {
    const s = i / SR;
    const f = to + (from - to) * Math.exp(-s / 0.075);
    ph += (TAU * f) / SR;
    lpn = 0.985 * lpn + 0.015 * (rand() * 2 - 1);
    const body = Math.tanh(1.5 * Math.sin(ph)) * Math.exp(-s / decay);
    const skin = lpn * 3.2 * Math.exp(-s / 0.07);
    const v = vel * (body + skin);
    fx[0][start + i] += v;
    fx[1][start + i] += v;
  }
}

/** Air: filtered noise that opens up, like a light coming on or a room breathing in. */
function air(t0, t1, vel, { f0 = 500, f1 = 7000, shape = 2.2, tail = 0.25 } = {}) {
  const start = Math.floor(t0 * SR);
  const hold = Math.floor((t1 - t0) * SR);
  const len = Math.min(N - start, hold + Math.floor(tail * SR));
  const st = [0, 0, 0, 0];
  const rL = mulberry(11);
  const rR = mulberry(29);
  for (let i = 0; i < len; i++) {
    const p = Math.min(1, i / hold);
    const fc = f0 * Math.pow(f1 / f0, p);
    const a = 1 - Math.exp((-TAU * fc) / SR);
    const hpA = 1 - Math.exp((-TAU * 260) / SR);
    const env = i < hold ? Math.pow(p, shape) : Math.exp(-(i - hold) / (tail * 0.3 * SR));
    const nL = rL() * 2 - 1;
    const nR = rR() * 2 - 1;
    st[0] += a * (nL - st[0]);
    st[1] += a * (nR - st[1]);
    st[2] += hpA * (st[0] - st[2]);
    st[3] += hpA * (st[1] - st[3]);
    fx[0][start + i] += vel * env * (st[0] - st[2]);
    fx[1][start + i] += vel * env * (st[1] - st[3]);
  }
}

/** A bland, short swish for the two fast camera moves. It peaks at the fastest moment. */
function whoosh(t0, t1, vel) {
  const start = Math.floor(t0 * SR);
  const len = Math.min(N - start, Math.floor((t1 - t0) * SR));
  const st = [0, 0];
  const r = mulberry(77);
  for (let i = 0; i < len; i++) {
    const p = i / len;
    const env = Math.sin(Math.PI * p) ** 2;
    const fc = 500 + 2600 * env;
    const a = 1 - Math.exp((-TAU * fc) / SR);
    const n = r() * 2 - 1;
    st[0] += a * (n - st[0]);
    st[1] += a * (st[0] - st[1]);
    const v = vel * env * (st[0] - st[1]);
    fx[0][start + i] += v * (1 - 0.5 * p);
    fx[1][start + i] += v * (0.5 + 0.5 * p);
  }
}

// ── The harmony ─────────────────────────────────────────────────────────────────────────────
const CH = {
  Dm: { root: 38, pad: [53, 57, 60, 64] }, // Dm9
  Bb: { root: 34, pad: [53, 57, 60, 62] }, // Bbmaj9
  F: { root: 41, pad: [53, 57, 60, 67] }, // Fadd9
  FA: { root: 45, pad: [53, 57, 60, 67] }, // F/A
  Gm: { root: 43, pad: [53, 57, 58, 62] }, // Gm9
  C: { root: 36, pad: [53, 55, 58, 62] }, // C7sus4
  Fh: { root: 29, pad: [53, 57, 60, 67, 69] }, // home
};

// The pulse: 16 steps with the accents in 3+3+3+3+4, so it leans forward without a drum kit.
const STEPS = [0, 2, 3, 1, 2, 3, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3];
const ACCENT = [1, 0.5, 0.62, 1, 0.5, 0.62, 1, 0.5, 0.62, 1, 0.5, 0.62, 1, 0.5, 0.6, 0.7];

function pulseBar(bar, chord, vel, bright0, every = 1, fromStep = 0, toStep = 16) {
  const bright = Math.min(0.85, bright0 + 0.1);
  const tones = chord.pad.slice(-4).map((m) => m + 12);
  for (let s = fromStep; s < toStep; s += every) {
    const humanT = (rand() - 0.5) * 0.004;
    const t = barT(bar, s / 4) + humanT;
    const v = vel * ACCENT[s] * (0.92 + rand() * 0.16);
    pluck(t, tones[STEPS[s]], v, bright, s % 2 === 0 ? -0.28 : 0.28);
  }
}

// Bars: 0-2 the question | 3 the hit | 4 light | 5-8 proof | 9 last place | 10 dip | 11-13 the climb | 14+ home
// A very quiet held chord under the typing, so the opening never sits on digital silence.
padChord(0, barT(2), CH.Dm.pad, 0.1, 280, 520, { atk: 0.5, rel: 0.6 });
padChord(barT(2), barT(2, 2), CH.Bb.pad, 0.15, 520, 760, { atk: 0.2, rel: 0.5 });
padChord(barT(2, 2), T(HITS.named) - 0.02, CH.Gm.pad, 0.2, 760, 1200, { atk: 0.15, rel: 0.04 });

padChord(barT(4) - 0.12, barT(5), CH.F.pad, 0.28, 320, 1400, { atk: 0.75, rel: 1 });
padChord(barT(5), barT(6), CH.Bb.pad, 0.27, 800, 1100);
padChord(barT(6), barT(7), CH.FA.pad, 0.31, 950, 1400);
padChord(barT(7), barT(8), CH.Gm.pad, 0.36, 1200, 1700);
padChord(barT(8), barT(8, 2), CH.Gm.pad, 0.42, 1500, 1900, { atk: 0.3, rel: 0.4 });
padChord(barT(8, 2), T(HITS.gold) - 0.01, CH.C.pad, 0.46, 1800, 2600, { atk: 0.2, rel: 0.05 });

padChord(T(HITS.gold), barT(10), CH.Dm.pad, 0.5, 2200, 620, { atk: 0.015, rel: 1.2 });
padChord(barT(10), barT(11), CH.Bb.pad, 0.2, 620, 820);
padChord(barT(11), barT(12), CH.Gm.pad, 0.29, 820, 1200);
padChord(barT(12), barT(13), CH.FA.pad, 0.4, 1150, 1800);
padChord(barT(13), T(HITS.logo - 6) - 0.01, CH.C.pad, 0.48, 1700, 3400, { atk: 0.35, rel: 0.03 });

padChord(T(HITS.logo), T(HITS.logo) + 3.6, CH.Fh.pad, 0.62, 3000, 620, { atk: 0.012, rel: 3.2 });

// Sub, following the roots once the light has come on.
sub(0, barT(2), CH.Dm.root, 0.1);
sub(barT(4), barT(5), CH.F.root, 0.22);
sub(barT(5), barT(6), CH.Bb.root + 12, 0.26);
sub(barT(6), barT(7), CH.FA.root, 0.26);
sub(barT(7), barT(8), CH.Gm.root, 0.28);
sub(barT(8), barT(8, 2), CH.Gm.root, 0.3);
sub(barT(8, 2), T(HITS.gold) - 0.01, CH.C.root, 0.32);
sub(T(HITS.gold), barT(10), CH.Dm.root, 0.34);
sub(barT(10), barT(11), CH.Bb.root + 12, 0.14);
sub(barT(11), barT(12), CH.Gm.root, 0.24);
sub(barT(12), barT(13), CH.FA.root, 0.28);
sub(barT(13), T(HITS.logo - 6) - 0.01, CH.C.root, 0.32);
sub(T(HITS.logo), T(HITS.logo) + 3.2, CH.Fh.root + 12, 0.36);

// The pulse enters when the proof starts, thins for the joke, returns for the climb.
pulseBar(5, CH.Bb, 0.08, 0.4, 2);
pulseBar(6, CH.FA, 0.13, 0.46);
pulseBar(7, CH.Gm, 0.16, 0.5);
pulseBar(8, CH.Gm, 0.2, 0.55, 1, 0, 8);
pulseBar(8, CH.C, 0.24, 0.6, 1, 8, 16);
pulseBar(10, CH.Bb, 0.07, 0.38, 2);
pulseBar(11, CH.Gm, 0.15, 0.48);
pulseBar(12, CH.FA, 0.2, 0.56);
const lastStep = Math.floor(((HITS.logo - 6) / BEAT - 13 * 4) * 4);
pulseBar(13, CH.C, 0.26, 0.64, 1, 0, Math.min(16, lastStep));

// Soft kick
for (const b of [6, 7]) for (const beat of [0, 2]) kick(barT(b, beat), 0.42);
for (const beat of [0, 1, 2, 3]) kick(barT(8, beat), 0.5);
for (const beat of [0, 2]) kick(barT(11, beat), 0.4);
for (const beat of [0, 1, 2, 3]) kick(barT(12, beat), 0.48);
for (const beat of [0, 1, 2]) kick(barT(13, beat), 0.54);

// Off-beat ticks in the two climbs
for (const b of [7, 8, 12, 13]) {
  for (let s = 2; s < 16; s += 4) {
    const t = barT(b, s / 4);
    if (t < T(HITS.logo - 6) - 0.03) click(perc, t, b === 8 || b === 13 ? 0.2 : 0.14, 5200, { pan: 0.18, noiseMs: 10, bodyMs: 1, hp: 6000 });
  }
}

// The question motif: four notes that climb and don't finish.
const MOTIF = [69, 74, 76, 77]; // A D E F
piano(T(0.5), MOTIF[0], 0.2, 3.6);
piano(barT(0, 2), MOTIF[1], 0.2, 3.6);
piano(barT(1, 0), MOTIF[2], 0.22, 3.6);
piano(barT(1, 2), MOTIF[3], 0.24, 3.8);
// In the answer: each name lands with a note.
const answerCut = SCENES.q4.from + QUESTIONS.q4.enter + 1;
EV.names.forEach((g, i) => piano(T(answerCut + g), MOTIF[i], 0.27, 2.4));

// THE HIT: "Did it name you?"
boom(T(HITS.named), 0.42, { from: 104, to: 36, decay: 0.72 });
piano(T(HITS.named), 38, 0.62, 4.2);
piano(T(HITS.named), 50, 0.42, 4.2);
piano(T(HITS.named), 77, 0.36, 4.6); // the F that never got an answer, left ringing

// The light. Air first, then the cut of the disc, then the gold spark.
const logoAt = SCENES.logo.from;
air(T(logoAt) - 0.34, T(logoAt + 16), 0.2, { f0: 500, f1: 8000, shape: 1.5, tail: 0.5 });
click(fx, T(logoAt + 16), 0.5, 210, { noiseMs: 3, bodyMs: 26, hp: 2600 });
piano(T(logoAt + 16), 53, 0.34, 3.2);
piano(T(logoAt + 16) + 0.02, 60, 0.3, 3.2);
piano(T(logoAt + 16) + 0.04, 69, 0.3, 3.4);
bell(T(logoAt + 32), 84, 0.17);

// Proof begins: the motif again, now warm.
MOTIF.forEach((m, i) => piano(barT(5, i), m, 0.26, 3));
piano(barT(6, 0), 72, 0.24, 3);
piano(barT(6, 2), 69, 0.22, 3);
piano(barT(7, 0), 74, 0.3, 3);
piano(barT(7, 2), 77, 0.32, 3);

// "Missing" x 8: a dry knock each time, a little lower as it goes.
for (let i = 0; i < EV.pills.n; i++) {
  const f = SCENES.prompts.from + EV.pills.start + i * EV.pills.step;
  click(perc, T(f), 0.3, 640 - i * 14, { pan: 0.1, noiseMs: 3, bodyMs: 22, hp: 2400 });
}
// The names above us, climbing.
const ROW_NOTES = [74, 76, 77, 79, 81, 82];
for (let i = 0; i < EV.rows.n; i++) {
  const f = SCENES.ranking.from + EV.rows.start + i * EV.rows.step;
  pluck(T(f), ROW_NOTES[i], 0.3, 0.5, i % 2 === 0 ? -0.2 : 0.2);
}

// THE CLIMAX: gold. The chord that promised an answer resolves the wrong way: D minor, not F.
boom(T(HITS.gold), 0.3, { from: 88, to: 38, decay: 0.55 });
piano(T(HITS.gold), 38, 0.62, 4);
piano(T(HITS.gold), 57, 0.46, 4);
piano(T(HITS.gold), 65, 0.46, 4);
piano(T(HITS.gold), 74, 0.5, 4);
bell(T(HITS.gold), 86, 0.2);
// "Last place. For now." A small rising figure: not sad, already planning.
piano(barT(9, 2), 69, 0.32, 3.2);
piano(barT(9, 3), 74, 0.34, 3.2);

// The climb.
MOTIF.forEach((m, i) => piano(barT(11, i), m, 0.26, 3));
piano(barT(12, 0), 72, 0.34, 3);
piano(barT(12, 1), 77, 0.36, 3);
piano(barT(12, 2), 79, 0.38, 3);
piano(barT(12, 3), 81, 0.4, 3);
piano(barT(13, 0), 79, 0.4, 2.6);
piano(barT(13, 2), 82, 0.42, 2.2);

// Two fast camera moves get a swish. Only these two.
whoosh(T(answerCut + EV.names[0] + 8) - 0.02, T(answerCut + EV.names[1]) + 0.04, 0.09);
whoosh(T(SCENES.fix.from + EV.fix.pan[0]) - 0.02, T(SCENES.fix.from + EV.fix.pan[1]) + 0.04, 0.11);

// Key presses: quiet, uneven, and only when letters really appear.
function typedTicks(from, q, vel) {
  for (const k of q.keys) click(perc, T(from + k), vel * (0.85 + rand() * 0.3), 300 + rand() * 90, { pan: (rand() - 0.5) * 0.25, noiseMs: 2.2, bodyMs: 5, hp: 3000 });
  click(perc, T(from + q.enter), vel * 1.9, 190, { noiseMs: 3, bodyMs: 14, hp: 2400 });
}
typedTicks(SCENES.q1.from, QUESTIONS.q1, 0.11);
typedTicks(SCENES.q2.from, QUESTIONS.q2, 0.11);
typedTicks(SCENES.q3.from, QUESTIONS.q3, 0.11);
typedTicks(SCENES.q4.from, QUESTIONS.q4, 0.12);
for (const k of turnKeys()) click(perc, T(SCENES.turn.from + k), 0.14 * (0.85 + rand() * 0.3), 300 + rand() * 90, { noiseMs: 2.2, bodyMs: 5, hp: 3000 });

// Two real presses.
click(perc, T(SCENES.fix.from + EV.fix.press), 0.34, 430, { noiseMs: 3, bodyMs: 12, hp: 2600 });
click(perc, T(SCENES.turn.from + EV.turn.press), 0.36, 430, { noiseMs: 3, bodyMs: 12, hp: 2600 });

// After the press: the light gathers. Then a breath. Then home.
air(T(SCENES.turn.from + EV.turn.press + 8), T(HITS.logo - 6), 0.26, { f0: 400, f1: 9000, shape: 2.6, tail: 0.01 });

// HOME: the logo. F major at last, and the motif finishes the sentence it started.
boom(T(HITS.logo), 0.36, { from: 96, to: 36, decay: 0.8 });
click(fx, T(HITS.logo), 0.46, 210, { noiseMs: 3, bodyMs: 26, hp: 2600 });
for (const [m, v] of [[29, 0.62], [41, 0.6], [48, 0.48], [53, 0.46], [57, 0.44], [60, 0.42], [67, 0.34]]) piano(T(HITS.logo), m, v, 5);
const endAt = HITS.logo;
piano(T(endAt + 8), 72, 0.36, 4.2); // C
piano(T(endAt + 16), 77, 0.4, 4.4); // F
bell(T(endAt + 16), 89, 0.14); // the gold spark
piano(T(endAt + 24), 79, 0.42, 4.6); // G
piano(T(endAt + 32), 81, 0.46, 5.2); // A: the answer

// ── Space: a hall built from filtered noise, and a dotted-eighth echo for the pulse ─────────
function fft(re, im, inverse) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 1 : -1) * TAU) / len;
    const wlr = Math.cos(ang);
    const wli = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wr = 1;
      let wi = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const a = i + j;
        const b = a + half;
        const xr = re[b] * wr - im[b] * wi;
        const xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const nwr = wr * wlr - wi * wli;
        wi = wr * wli + wi * wlr;
        wr = nwr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

function makeIR(seed, seconds) {
  const r = mulberry(seed);
  const len = Math.floor(seconds * SR);
  const ir = new Float64Array(len);
  const pre = Math.floor(0.021 * SR);
  let lo = 0;
  let mid = 0;
  for (let i = pre; i < len; i++) {
    const n = r() * 2 - 1;
    lo += 0.018 * (n - lo);
    mid += 0.16 * (n - mid);
    const s = (i - pre) / SR;
    const a = 1 - Math.exp(-s / 0.012);
    ir[i] = a * (lo * 3.4 * Math.exp(-s / 0.95) + (mid - lo) * 1.15 * Math.exp(-s / 0.62) + (n - mid) * 0.42 * Math.exp(-s / 0.3));
  }
  let e = 0;
  for (let i = 0; i < len; i++) e += ir[i] * ir[i];
  const g = 1 / Math.sqrt(e);
  for (let i = 0; i < len; i++) ir[i] *= g;
  return ir;
}

function convolve(input, ir) {
  let size = 1;
  while (size < input.length + ir.length) size <<= 1;
  const ar = new Float64Array(size);
  const ai = new Float64Array(size);
  const br = new Float64Array(size);
  const bi = new Float64Array(size);
  ar.set(input);
  br.set(ir);
  fft(ar, ai, false);
  fft(br, bi, false);
  for (let i = 0; i < size; i++) {
    const r = ar[i] * br[i] - ai[i] * bi[i];
    ai[i] = ar[i] * bi[i] + ai[i] * br[i];
    ar[i] = r;
  }
  fft(ar, ai, true);
  return ar.subarray(0, input.length);
}

// Sidechain and the felt low-pass
function onePoleLP(ch, fc) {
  const a = 1 - Math.exp((-TAU * fc) / SR);
  let z = 0;
  for (let i = 0; i < ch.length; i++) {
    z += a * (ch[i] - z);
    ch[i] = z;
  }
}
for (const ch of keys) {
  onePoleLP(ch, 7600);
  onePoleLP(ch, 11000);
}
for (const b of [pad, arp, bass]) for (const ch of b) for (let i = 0; i < N; i++) ch[i] *= duck[i];

// The echo: 3/16 of a bar (a dotted eighth), crossing sides.
const delayed = bus();
{
  const d = Math.round(0.75 * (60 / BPM) * SR);
  const bufL = new Float64Array(d);
  const bufR = new Float64Array(d);
  let zL = 0;
  let zR = 0;
  const a = 1 - Math.exp((-TAU * 3000) / SR);
  for (let i = 0; i < N; i++) {
    const p = i % d;
    const outL = bufL[p];
    const outR = bufR[p];
    delayed[0][i] = outL;
    delayed[1][i] = outR;
    zL += a * (outR - zL);
    zR += a * (outL - zR);
    bufL[p] = arp[0][i] * 0.6 + keys[0][i] * 0.08 + zL * 0.42;
    bufR[p] = arp[1][i] * 0.6 + keys[1][i] * 0.08 + zR * 0.42;
  }
}

const SEND = { keys: 0.46, pad: 0.26, arp: 0.2, fx: 0.48, perc: 0.16, delayed: 0.32 };
const wetIn = [new Float64Array(N), new Float64Array(N)];
for (let c = 0; c < 2; c++) {
  for (let i = 0; i < N; i++) {
    wetIn[c][i] =
      keys[c][i] * SEND.keys +
      pad[c][i] * SEND.pad +
      arp[c][i] * SEND.arp +
      fx[c][i] * SEND.fx +
      perc[c][i] * SEND.perc +
      delayed[c][i] * SEND.delayed;
  }
}
console.log("reverb...");
const wetL = convolve(wetIn[0], makeIR(101, 3.8));
const wetR = convolve(wetIn[1], makeIR(202, 3.8));

// ── The mix ─────────────────────────────────────────────────────────────────────────────────
const GAIN = { keys: 1.0, pad: 1.25, arp: 1.7, bass: 0.42, kick: 0.5, perc: 1.25, fx: 0.8, delayed: 0.55, wet: 0.42 };
const out = [new Float64Array(N), new Float64Array(N)];
for (let c = 0; c < 2; c++) {
  const wet = c === 0 ? wetL : wetR;
  for (let i = 0; i < N; i++) {
    out[c][i] =
      keys[c][i] * GAIN.keys +
      pad[c][i] * GAIN.pad +
      arp[c][i] * GAIN.arp +
      bass[c][i] * GAIN.bass +
      kickBus[c][i] * GAIN.kick +
      perc[c][i] * GAIN.perc +
      fx[c][i] * GAIN.fx +
      delayed[c][i] * GAIN.delayed +
      wet[i] * GAIN.wet;
  }
}

// Report: is every instrument really there, and how loud?
const rms = (b) => {
  let e = 0;
  for (let i = 0; i < N; i++) e += b[0][i] * b[0][i] + b[1][i] * b[1][i];
  return (10 * Math.log10(e / (2 * N) + 1e-12)).toFixed(1);
};
console.log('bus rms dB:', JSON.stringify({ keys: rms(keys), pad: rms(pad), arp: rms(arp), bass: rms(bass), kick: rms(kickBus), perc: rms(perc), fx: rms(fx), delayed: rms(delayed), wet: rms([wetL, wetR]) }));

// Two held breaths: real silence right before the first hit and before the logo.
function gate(f0, f1, depth = 0.03) {
  const a = Math.floor(T(f0) * SR);
  const b = Math.floor(T(f1) * SR);
  const ramp = Math.floor(0.012 * SR);
  for (let c = 0; c < 2; c++) {
    for (let i = a; i < b && i < N; i++) {
      const inA = Math.min(1, (i - a) / ramp);
      const inB = Math.min(1, (b - i) / (ramp * 0.5));
      const g = 1 - (1 - depth) * Math.min(inA, inB);
      out[c][i] *= g;
    }
  }
}
gate(HITS.named - 4, HITS.named);
gate(HITS.logo - 6, HITS.logo);

// Ring out to nothing: an ending that fades on purpose, never one that gets cut off.
{
  const fadeFrom = Math.floor((LEN - 1.7) * SR);
  for (let c = 0; c < 2; c++) {
    for (let i = fadeFrom; i < N; i++) {
      const p = (i - fadeFrom) / (N - fadeFrom);
      out[c][i] *= Math.pow(1 - p, 1.6);
    }
  }
}

// A little air on top: felt piano and filtered pads are dark by nature, and phones need the top end.
for (const ch of out) {
  const a = 1 - Math.exp((-TAU * 3600) / SR);
  let z = 0;
  for (let i = 0; i < N; i++) {
    z += a * (ch[i] - z);
    ch[i] += 0.85 * (ch[i] - z);
  }
}

// Glue: a slow, gentle compressor so the music stays present between the hits, on phones too.
{
  const thr = Math.pow(10, -12 / 20);
  const ratio = 1.6;
  const atk = Math.exp(-1 / (0.012 * SR));
  const relc = Math.exp(-1 / (0.22 * SR));
  let env = 0;
  for (let i = 0; i < N; i++) {
    const x = Math.max(Math.abs(out[0][i]), Math.abs(out[1][i]));
    env = x > env ? atk * env + (1 - atk) * x : relc * env + (1 - relc) * x;
    const over = env > thr ? env / thr : 1;
    const g = Math.pow(over, 1 / ratio - 1);
    out[0][i] *= g;
    out[1][i] *= g;
  }
}

// High-pass out the rumble, gentle saturation, peak-normalise. Loudness is finished in ffmpeg.
for (const ch of out) {
  let z = 0;
  const a = 1 - Math.exp((-TAU * 26) / SR);
  for (let i = 0; i < N; i++) {
    z += a * (ch[i] - z);
    ch[i] -= z;
  }
}
let peak = 0;
for (const ch of out) for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(ch[i]));
const pre = 1.15 / peak;
for (const ch of out) for (let i = 0; i < N; i++) ch[i] = Math.tanh(ch[i] * pre);
peak = 0;
for (const ch of out) for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(ch[i]));
const norm = 0.82 / peak;

// 32-bit float WAV
const file = path.resolve("public/audio/score-raw.wav");
fs.mkdirSync(path.dirname(file), { recursive: true });
const dataBytes = N * 2 * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(3, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 8, 28);
buf.writeUInt16LE(8, 32);
buf.writeUInt16LE(32, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataBytes, 40);
let o = 44;
for (let i = 0; i < N; i++) {
  buf.writeFloatLE(out[0][i] * norm, o);
  buf.writeFloatLE(out[1][i] * norm, o + 4);
  o += 8;
}
fs.writeFileSync(file, buf);
console.log("wrote", file, LEN.toFixed(2), "s");
