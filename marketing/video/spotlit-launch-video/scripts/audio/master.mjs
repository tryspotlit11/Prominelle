// Finish the score: -14 LUFS, at most -1 dB true peak, without squashing the music.
// A limiter catches only the three big hits, then one plain gain sets the level. The quiet opening
// stays quiet and the build stays a build; ffmpeg's dynamic loudness mode would flatten all of that.
import { spawnSync } from "node:child_process";

const IN = "public/audio/score-raw.wav";
const OUT = "public/audio/score.wav";
const TARGET = -14;
const LIMIT = 0.64; // about -3.9 dBFS before the gain

function measure(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 24 });
  const s = r.stderr.split("Summary:").pop();
  return { I: +s.match(/I:\s*(-?[\d.]+)/)[1], LRA: +s.match(/LRA:\s*(-?[\d.]+)/)[1], peak: +s.match(/Peak:\s*(-?[\d.]+)/)[1] };
}

const TMP = "public/audio/score-tmp.wav";
const lim = spawnSync("ffmpeg", ["-hide_banner", "-y", "-v", "error", "-i", IN, "-af", `alimiter=limit=${LIMIT}:attack=4:release=90:level=false`, "-c:a", "pcm_f32le", TMP], { encoding: "utf8" });
if (lim.status !== 0) throw new Error(lim.stderr);
const m = measure(TMP);
const gain = TARGET - m.I;
const fin = spawnSync("ffmpeg", ["-hide_banner", "-y", "-v", "error", "-i", TMP, "-af", `volume=${gain.toFixed(2)}dB`, "-ar", "48000", "-c:a", "pcm_s24le", OUT], { encoding: "utf8" });
if (fin.status !== 0) throw new Error(fin.stderr);
const done = measure(OUT);
console.log(`before ${m.I} LUFS, gain ${gain.toFixed(2)} dB -> ${done.I} LUFS, range ${done.LRA} LU, true peak ${done.peak} dBFS`);
