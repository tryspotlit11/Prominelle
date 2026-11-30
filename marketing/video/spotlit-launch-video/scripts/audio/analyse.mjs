// I can't hear the music, so I measure it instead: short-term loudness per bar, full range and through a
// "phone speaker" filter (nothing below 300 Hz), so a mix that only works on big speakers gets caught.
import { execFileSync, spawnSync } from "node:child_process";

const file = process.argv[2] || "public/audio/score-raw.wav";
const BAR = (4 * 60) / 90;

function shortTerm(filter) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${filter}ebur128=framelog=info`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 });
  const rows = [];
  for (const line of r.stderr.split("\n")) {
    const m = line.match(/t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+)\s+S:\s*(-?[\d.]+)\s+I:\s*(-?[\d.]+)/);
    if (m) rows.push({ t: +m[1], M: +m[2], S: +m[3], I: +m[4] });
  }
  const sum = r.stderr.split("Summary:")[1] || "";
  return { rows, I: sum.match(/I:\s*(-?[\d.]+)/)?.[1], LRA: sum.match(/LRA:\s*(-?[\d.]+)/)?.[1], peak: sum.match(/Peak:\s*(-?[\d.]+)/)?.[1] };
}

const full = shortTerm("");
const phone = shortTerm("highpass=f=300,");
console.log(`Integrated ${full.I} LUFS | range ${full.LRA} LU | phone-speaker integrated ${phone.I} LUFS`);
const bars = Math.ceil(44 / BAR);
console.log("bar  time   momentary-max  phone-momentary-max");
for (let b = 0; b < bars; b++) {
  const a = b * BAR;
  const z = a + BAR;
  const pick = (rows) => {
    const inBar = rows.filter((r) => r.t >= a && r.t < z);
    if (!inBar.length) return NaN;
    return Math.max(...inBar.map((r) => r.M));
  };
  console.log(String(b).padStart(3), a.toFixed(1).padStart(6), pick(full.rows).toFixed(1).padStart(10), pick(phone.rows).toFixed(1).padStart(14));
}
