# Launch film: research and decisions (5 Nov 2026)

Working note behind `marketing/video/spotlit-launch-video/`. The founder got the film and a short summary in chat. **E** = a source says it. **M** = measured by us from public films (YouTube metadata, 1 fps storyboards, frame differences). **I** = our inference. Most vendor sources are weak; flagged with †.

## What the best films actually do (M)

| Film | Length | fps | Shots | Avg shot | Notes |
|---|---|---|---|---|---|
| Raycast (2025-12) | 39 s | 30 | 15 | 2.6 s | UI cropped past the frame, monochrome, tiny mono type at the end |
| Linear Agent (2026-03) | 55 s | 60 | 10 | 5.5 s | Real UI on one tilted plane, light dying into black, almost no words |
| Attio (2026-02) | 47 s | 30 | 9 | 5.2 s | Two-word lines, rhythm of "Every ___", logo holds about 5 s |
| Cursor 2.0 (2025-10) | 64 s | 60 | 34 | 1.9 s | Flat real UI and plain sentences on a light ground |
| Claude Opus 5.5 (2026) | 20 s | 24 | | 1 s | One shape repeated in every shot, real textures, few words |
| Framer (2025-04) | 38 s | 24 | 8 | 4.7 s | One strong 3D object, then real UI |
| Mercury (2025-10) | 30 s | 24 | 32 | 0.9 s | Fast live-action rhythm |

- 18 scans: median average shot 2.6 s, median longest shot 8.6 s, about 26% of frames truly still. Rhythm is bursts of 0.3–0.9 s against holds of 5–13 s.
- 34 films: 24 fps is the most common (16), then 30 (9), then 60 (6).
- Loudness: YouTube's estimate has a median of −16.2. Premium films don't slam.

## What reads as cheap or AI-made (E, mostly practitioners, some †)

- Centred white line on a purple gradient, 20 px fade-up, even pacing, one constant curve, only fades and slide-ups, crossfades. Source: [snapcn†](https://snapcn.dev/why-ai-motion-graphics-look-the-same), [AutoAE†](https://autoae.online/blog/claude-remotion-videos-look-flat).
- Remotion's skill defaults (`bezier(0.16,1,0.3,1)`, `damping: 200`) and popular tips (grain, vignette, constant drift) are now a fingerprint (I).
- Six professional editors on generated ads: wipes and dissolves feel cheap, flat music, music cut off, tiny captions. Praised: climax, close-up on a bass drop, intentional silence. [Law et al., Aug 2026](https://arxiv.org/html/2608.24329).
- Static dashboards. Show the interaction, not its result. [Holen, Feb 2026](https://holenventures.substack.com/p/coaching-claude).

## Hook, length, format (E)

- Launch data (vendor†, correlational): strong hook median 32k views vs weak 196; dynamic pacing 6.7k vs flat 141; 16:9 beats 9:16 on X. [Infinite†, Aug 2026](https://hub.infinite.fast/research/launch-videos).
- LinkedIn: 31–60 s brand films got +61% engagement over 6 s; horizontal +59% dwell vs 1:1. [LinkedIn, Jul 2025](https://ppc.land/content/files/2025/07/the-art-and-science-of-video.pdf).
- About 45 s fits X, LinkedIn and the Shorts rule. Two exports are enough: 16:9 and 9:16 (I).
- 9:16 safe area for Reels, TikTok and Shorts: x 120–888, y 288–1248; below y=840 stay left of x=780. No official organic numbers; these come from ad guidance.
- All platforms: H.264 High, 4:2:0, AAC 48 kHz stereo, constant frame rate, moov at front.

## What gets a brand named (for the story)

See `marketing/research/2026-10-26-marketing-system/research-and-plan.md`.

## Decisions made for this film

1. **Concept:** a dark room, a pool of light on real screens, gold only for "you". The logo is a disc of light, cut in two. One visual device, like Linear's falloff or Claude's horizon.
2. **Story:** real questions → "Did it name you?" → logo → "We scanned ourselves first." → last place, for now → why → what to fix → your turn. The honest twist is the thing an AI-generated ad would never do. It is also the first episode of the public proof series.
3. **Real data only:** Spotlit's own scan (23 Oct) and three fresh ChatGPT answers (5 Nov, 3 Bright Data credits). Real components, captured at 3x.
4. **Craft:** 24 fps, real 180° shutter only while the camera travels, hard cuts, truly still frames, no vignette, dither at 1.6% only, one curve per motion type.
5. **Music:** an original score written in code (no samples, nothing for Content ID to match). D minor → F major. Deceptive cadence on the gold row, true resolution on the logo. −14 LUFS, −1 dB true peak. **Not heard by Claude:** checked only by measurement, so the founder's ear decides. Fallback: Mixkit.
6. **Accounts:** only the Spotlit account's scans are used. An attempt to read other accounts' scans was blocked by a safety check and dropped.

## Unknown

Effect on sign-ups, replies or paid: unknown. A video on small accounts won't bring customers by itself; outreach stays first.
