# Spotlit launch film

A 44-second launch ad. Real Spotlit screens with real data, built in Remotion, with an original score written in code. It has no voice and no fully AI-generated visuals.

## The idea

A dark room. A pool of light moves across the real product. The only colour is gold, and gold always means "you", exactly as it does in the app. The logo is the same idea: a disc of light, cut in two.

1. Real buyer questions, typed. Hard cuts into the real ChatGPT answers.
2. "Did it name you?"
3. Logo: "Spotlit shows you."
4. "We scanned ourselves first." Real scan of tryspotlit.com, 23 Oct 2026. "Spotlit is missing from this answer."
5. "Named in 1 of 24 answers." Then: "See who it names instead." The gold row: "Last place. For now."
6. "See which pages it trusts." "See what to fix first."
7. "Your turn." The real scan box.
8. Logo. "See why AI recommends your competitors." tryspotlit.com.

## What is real

- Every screen comes from the real app components with real data. Nothing is mocked up.
- Spotlit scan: `scans` row of tryspotlit.com, 23 Oct 2026 (the founder's Spotlit account).
- The CRM, SEO agency and running shoes answers: asked in the real ChatGPT app through Bright Data on 5 Nov 2026 (3 credits). The raw records are in `scripts/fresh/`.
- If the scan is re-run, change the dates and numbers in the scenes before re-rendering.

## Craft rules (from the research note `marketing/research/2026-11-05-launch-film/`)

- 24 fps with a real 180-degree shutter, only while the camera travels.
- Hard cuts, no fades. Rhythm is uneven: bursts against holds, and many frames are truly still.
- One curve per kind of motion (`src/lib/anim.ts`). No default springs or template curves.
- Inter with optical sizes, one line at a time, at most 6 words a line where possible.
- Three cuts land dead on the music: "Did it name you?", the gold row, the logo. The others sit a few frames off.
- `src/timeline.ts` is the one clock for picture and sound.

## Rebuild

```bash
npm install
node --experimental-strip-types --no-warnings scripts/audio/compose.mjs
node scripts/audio/master.mjs
CONC=6 node --experimental-strip-types --no-warnings scripts/render.mjs 16x9 2
CONC=6 node --experimental-strip-types --no-warnings scripts/render.mjs 9x16 2
```

Files land in `out/`. To see single frames quickly: `node scripts/stills.mjs 16x9 <folder> 0.5 100 200 300`.

## Change the music

Put a track at `public/audio/score.wav` (48 kHz stereo, 44 s) and render again, or swap only the audio of a finished file:

```bash
ffmpeg -i out/spotlit-launch-16x9-1080p.mp4 -i new-track.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest out/new.mp4
```

The score is original. It has no samples and no loops, so there is nothing for Content ID to match. Tune it in `scripts/audio/compose.mjs`, and check it with `scripts/audio/analyse.mjs`.

## Re-capturing screens

`scripts/capture*.mjs` read from a throwaway copy of the app on `localhost:3111`, with the read-only database client and no engine keys, so it cannot change data or spend credits. That copy lived outside the repo (`H:\Hafiz\Reachflow\.capture-app`) and was deleted after capture. To rebuild it: export the app with `git archive`, point `getCurrentUser` at the account, and wrap `createAdminClient` so writes throw. Only use that account's own scans.
