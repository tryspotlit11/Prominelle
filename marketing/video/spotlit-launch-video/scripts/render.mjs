// Renders the finished film.
//   node --experimental-strip-types scripts/render.mjs <16x9|9x16> <scale> [--preview]
// Every frame is a lossless PNG. Frames where the camera travels are shot with the real shutter: 16 moments in
// time, averaged in ffmpeg (src/Shutter.tsx). Then ffmpeg encodes the upload files with the score.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import { SHUTTER_WINDOWS, TOTAL, FPS } from "../src/timeline.ts";

const [, , fmt = "16x9", scaleArg = "1", ...rest] = process.argv;
const scale = Number(scaleArg);
const preview = rest.includes("--preview");
const SAMPLES = 16;
const CONCURRENCY = Number(process.env.CONC || 6);
const root = path.resolve("out", `${fmt}-${scale}x`);
const framesDir = path.join(root, "frames");
const subDir = path.join(root, "sub");
fs.mkdirSync(framesDir, { recursive: true });

const log = (...a) => console.log(`[${new Date().toISOString().slice(11, 19)}]`, ...a);
const run = (bin, args) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`${bin} failed: ${r.stderr.slice(-800)}`);
  return r;
};

log("bundling");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), onProgress: () => {} });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });

async function frames(id, outputDir, frameRange) {
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, chromiumOptions });
  fs.mkdirSync(outputDir, { recursive: true });
  const t0 = Date.now();
  await renderFrames({
    composition,
    serveUrl,
    outputDir,
    inputProps: {},
    imageFormat: "png",
    scale,
    frameRange,
    concurrency: CONCURRENCY,
    puppeteerInstance: browser,
    chromiumOptions,
    logLevel: "error",
    onStart: () => {},
    onFrameUpdate: () => {},
    // one file per film frame, named by its frame number
    imageSequencePattern: "f[frame].[ext]",
  });
  log(`${id} ${JSON.stringify(frameRange)} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

// 1. Every frame, straight. (ONLY=a-b re-renders just those frames into an existing folder, for small fixes.)
const only = process.env.ONLY ? process.env.ONLY.split("-").map(Number) : null;
if (only) {
  const tmp = path.join(root, "only");
  await frames(`Film-${fmt}`, tmp, only);
  const pad0 = String(TOTAL - 1).length;
  for (const n of fs.readdirSync(tmp).filter((x) => /^f\d+\.png$/.test(x))) {
    const frame = Number(n.match(/\d+/)[0]);
    fs.copyFileSync(path.join(tmp, n), path.join(framesDir, `f${String(frame).padStart(pad0, "0")}.png`));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
} else if (!process.env.ENCODE_ONLY) {
  await frames(`Film-${fmt}`, framesDir, [0, TOTAL - 1]);
}

// 2. The moving frames again, through the shutter, averaged, replacing the straight ones.
for (const [a, b] of SHUTTER_WINDOWS) {
  if (process.env.ENCODE_ONLY) break;
  if (only && (b <= only[0] || a > only[1])) continue;
  const dir = path.join(subDir, String(a));
  await frames(`Shutter-${fmt}`, dir, [a * SAMPLES, b * SAMPLES - 1]);
  const names = fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort((x, y) => Number(x.match(/\d+/)[0]) - Number(y.match(/\d+/)[0]));
  const list = path.join(dir, "list.txt");
  fs.writeFileSync(list, names.map((n) => `file '${path.join(dir, n).replace(/\\/g, "/")}'\nduration ${1 / (FPS * SAMPLES)}`).join("\n"));
  const blended = path.join(dir, "out");
  fs.mkdirSync(blended, { recursive: true });
  run("ffmpeg", [
    "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list,
    "-vf", `tmix=frames=${SAMPLES}:weights='${new Array(SAMPLES).fill(1).join(" ")}',select='not(mod(n+1\\,${SAMPLES}))'`,
    "-fps_mode", "passthrough", path.join(blended, "b%05d.png"),
  ]);
  const outs = fs.readdirSync(blended).sort();
  outs.forEach((n, i) => {
    const frame = a + i;
    if (frame < b) fs.copyFileSync(path.join(blended, n), path.join(framesDir, `f${String(frame).padStart(String(TOTAL - 1).length, "0")}.png`));
  });
  log(`window ${a}-${b}: ${outs.length} frames blended`);
  fs.rmSync(dir, { recursive: true, force: true });
}
await browser.close({ silent: true });

// 3. Encode.
const pad = String(TOTAL - 1).length;
const input = ["-framerate", String(FPS), "-i", path.join(framesDir, `f%0${pad}d.png`), "-i", path.resolve("public/audio/score.wav")];
const common = [
  "-c:v", "libx264", "-preset", preview ? "medium" : "slow", "-profile:v", "high", "-pix_fmt", "yuv420p",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
  "-g", String(FPS * 2), "-flags", "+cgop", "-movflags", "+faststart",
  "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-ac", "2", "-shortest",
];
const colour = "scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int";
const outDir = path.resolve("out");
const base = fmt === "16x9" ? { w: 1920, h: 1080 } : { w: 1080, h: 1920 };

function encode(name, w, h, crf, maxrate) {
  const file = path.join(outDir, name);
  run("ffmpeg", ["-y", "-v", "error", ...input, "-vf", `scale=${w}:${h}:flags=lanczos,${colour}`, ...common, "-crf", String(crf), "-maxrate", maxrate, "-bufsize", `${parseInt(maxrate) * 2}M`, file]);
  log("wrote", name, `${(fs.statSync(file).size / 1048576).toFixed(1)} MB`);
}

if (process.env.NO_ENCODE) {
  log("frames only");
} else if (preview) {
  encode(`preview-${fmt}.mp4`, base.w, base.h, 20, "12M");
} else {
  encode(`spotlit-launch-${fmt === "16x9" ? "16x9" : "9x16"}-1080p.mp4`, base.w, base.h, 16, "12M");
  if (fmt === "16x9" && scale >= 2) encode("spotlit-launch-16x9-4k.mp4", 3840, 2160, 15, "45M");
}
log("done");
process.exit(0);
