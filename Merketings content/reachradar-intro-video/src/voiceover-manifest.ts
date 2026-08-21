export const VOICEOVER_TRACKS = [
  {
    id: "market-shift",
    src: "voiceover/scene-01-market-shift.mp3",
    text: "AI answers are becoming the first impression.",
    durationInFrames: 118,
  },
  {
    id: "buyer-behavior",
    src: "voiceover/scene-02-buyer-behavior.mp3",
    text: "Before people click your website, they ask AI what to use, who to trust, and who to choose.",
    durationInFrames: 232,
  },
  {
    id: "brand-intro",
    src: "voiceover/scene-03-brand-intro.mp3",
    text: "ReachRadar is built for that moment.",
    durationInFrames: 108,
  },
  {
    id: "signal-explainer",
    src: "voiceover/scene-04-signal-explainer.mp3",
    text: "It shows where your brand appears, who gets named instead, and what sources shape the answer.",
    durationInFrames: 214,
  },
  {
    id: "vision",
    src: "voiceover/scene-05-vision.mp3",
    text: "Soon, winning search alone will not be enough.",
    durationInFrames: 120,
  },
  {
    id: "cta",
    src: "voiceover/scene-06-cta.mp3",
    text: "This is ReachRadar. Built in public for brands that want to understand AI visibility early.",
    durationInFrames: 224,
  },
] as const;

export const TOTAL_FRAMES = VOICEOVER_TRACKS.reduce(
  (sum, track) => sum + track.durationInFrames,
  0,
);
