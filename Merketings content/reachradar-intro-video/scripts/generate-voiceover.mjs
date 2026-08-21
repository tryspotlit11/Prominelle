import {mkdirSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {ttsSave} from "../node_modules/edge-tts/out/index.js";

const FPS = 30;
const PADDING_FRAMES = [20, 24, 20, 26, 24, 34];

const scenes = [
  {
    id: "market-shift",
    file: "scene-01-market-shift.mp3",
    text: "AI is becoming the new homepage for discovery.",
  },
  {
    id: "buyer-behavior",
    file: "scene-02-buyer-behavior.mp3",
    text: "Before someone visits your website, they ask AI what to trust, what to buy, and who to choose.",
  },
  {
    id: "brand-intro",
    file: "scene-03-brand-intro.mp3",
    text: "ReachRadar is being built for that moment.",
  },
  {
    id: "signal-explainer",
    file: "scene-04-signal-explainer.mp3",
    text: "It helps brands understand where they appear, which competitors get named instead, and what sources shape the answer.",
  },
  {
    id: "vision",
    file: "scene-05-vision.mp3",
    text: "Because winning search will not be enough. Brands will need to earn visibility inside AI.",
  },
  {
    id: "cta",
    file: "scene-06-cta.mp3",
    text: "This is ReachRadar, built in public for teams that want to understand and improve their AI presence early.",
  },
];

const publicDir = join(process.cwd(), "public", "voiceover");
mkdirSync(publicDir, {recursive: true});

const voice = "en-US-EmmaMultilingualNeural";

const getDurationInSeconds = (filePath) => {
  const probe = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    {encoding: "utf8"},
  );

  if (probe.status !== 0) {
    throw new Error(`ffprobe failed for ${filePath}: ${probe.stderr}`);
  }

  return Number(probe.stdout.trim());
};

const manifest = [];

for (const [index, scene] of scenes.entries()) {
  const output = join(publicDir, scene.file);
  await ttsSave(scene.text, output, {
    voice,
    rate: "-4%",
    volume: "+0%",
    pitch: "-8Hz",
  });

  const durationInSeconds = getDurationInSeconds(output);
  const durationInFrames =
    Math.ceil(durationInSeconds * FPS) + PADDING_FRAMES[index];

  manifest.push({
    id: scene.id,
    src: `voiceover/${scene.file}`,
    text: scene.text,
    durationInFrames,
  });
}

const fileContent = `export const VOICEOVER_TRACKS = ${JSON.stringify(
  manifest,
  null,
  2,
)} as const;

export const TOTAL_FRAMES = VOICEOVER_TRACKS.reduce(
  (sum, track) => sum + track.durationInFrames,
  0,
);
`;

writeFileSync(join(process.cwd(), "src", "voiceover-manifest.ts"), fileContent);
console.log("Voiceover generated.");
