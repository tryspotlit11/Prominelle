# Website design study: why the top competitors look premium (30 Nov 2026)

_Founder asked for a deep design review of Profound, Peec, Otterly, Trakkr, RadarKit and Outrank, then a homepage rebuild by extreme 80/20. Method: each homepage opened in the built-in browser at 1440×900, every section screenshotted, computed styles measured with a script (fonts, sizes, weights, buttons, animation libraries, CSS keyframes). Competitor copy is paraphrased. Earlier study: [2026-10-01 website teardown](../2026-10-01-website-teardown/00-synthesis.md)._

## 1. Measured facts (30 Nov)

| | Profound | Peec | Trakkr | Otterly | RadarKit | Outrank |
|---|---|---|---|---|---|---|
| Theme | Black | Light grey, dark footer | White + green grain | White + pink bands | Warm white + lilac | White + purple |
| H1 | 48px / 500, Inter | 64px / 550, Geist | 64px / 500, Inter | 64px / 700, Bricolage | 52px / 600, Inter Tight | 68px / 700 |
| Section titles | 48px / 500 | 40px / 500 | 44–52px / 500 | 32px / 600 | 32–36px | 56px / 700 |
| Main button | 32px tall, white, 14px | 44px, near-black, 6px radius | Domain box + button | 44px pink | 40px coral | Pill, purple |
| Page height | 13,355px | 10,483px | 13,079px | 8,254px | 4,446px | 23,355px |
| Animation | CSS keyframes only (no GSAP): word-by-word scroll reveal, number reveal, chart shimmer, stagger fade, cursor float | CSS keyframes only: cursor moves between tabs, typewriter, two-way prompt ticker | CSS: ticker of real questions, halftone grain | GSAP (Webflow) | Light CSS | Floating chips, video |
| Proof | Fortune 100 logos in a hairline grid, case-study photos with one big number, research cards | 4000+ brands, split Brands / Agencies logo wall, testimonials grid | Huge real counters (111.4M answers), real traffic chart, case study 2.7× | 40,000+, G2, Gartner, before/after quote | Product + method only | Search Console data from named customers |

## 2. What makes them look premium and trustworthy

1. **The product is the proof.** A large, readable product view sits right under the hero, with real brand logos (Peec: Attio vs Monday, Salesforce; Trakkr: Nike vs Adidas, PUMA; Otterly: Adidas vs Nike, Hoka). Trakkr labels its demo "Example data".
2. **A one-line verdict inside the UI.** Trakkr: "You're #3, 4.2 behind PUMA." / "1,510 citations this week." Peec's footer card: "You're #4 in AI visibility". One sentence tells the whole story; the chart is the evidence.
3. **Very short section titles.** Trakkr: "See your share of AI search." "Find the gap. Ship the fix. Watch it work." "Numbers you can defend." "Simple pricing." "Questions, answered." Subtitles are one or two lines.
4. **Two-tone headlines.** Peec and Profound set the second half of a title in grey. The eye reads the white part first.
5. **Real logos everywhere**: engine icons in headlines (RadarKit, Profound rotate the engine name), favicons of cited sites, brand logos in rankings. Profound's best moment is a network of real source icons (Reddit, YouTube, Wikipedia, LinkedIn) behind a sentence that lights up word by word as you scroll.
6. **Restraint.** One font, small buttons, hairline grid lines that frame each section, colour only for data. Premium = fewer things, each crisp.
7. **Motion explains, never decorates.** All of Peec's and Profound's motion is CSS keyframes. A cursor clicks a tab, a number counts up, a line draws, a ticker of real buyer questions runs both ways.
8. **The closing band sells the output.** Trakkr's last block shows "your first report" (score, rank, first fixes) next to the domain box.

## 3. What we copied, what we did better, what we skipped

| Learned from | Built on Spotlit (homepage v3) | Our honest twist |
|---|---|---|
| Peec / Profound two-tone H1 | "Get recommended by ChatGPT. / Not your competitors." | Names the one engine we really track |
| Profound logo grid | "Where ChatGPT looks before it recommends anyone": 8–12 real platforms with counts | Live data from our own scans, third-party sites only (no customer logos we don't have) |
| Profound scroll reveal + source network | "Buyers now ask ChatGPT what to buy…" lit word by word, real source icons floating | Pure CSS scroll-driven animation, no JS; full sentence shows where unsupported |
| Peec / Trakkr question ticker | Two-way ticker of buyer questions with the ChatGPT mark | Labelled as example questions, not answers |
| Peec bento + Trakkr verdict lines | "See it. Fix it. Prove it." four cards, product views rise out of the card floor | Verdicts computed from the same sample data; every window says "Sample · fictional brand" |
| Trakkr "Numbers you can defend" | "Real answers. Nothing guessed." three checkable facts + the limit said out loud | No inflated counters (our 75 scans / 1,037 answers are too small to boast) |
| Trakkr / RadarKit price on home | "Simple pricing." Free scan vs Pro $19 founding | Profound and Peec hide price; we show it |
| Trakkr closing report | "Does ChatGPT recommend you?" + "your first report" card | Same sample brand as every other visual |

**Skipped on purpose:** logo walls, testimonials, case-study photos, "4000+" counters (we have none; inventing them breaks the founder's trust rule), multi-engine logos (we track ChatGPT only), Outrank-style floating "Cited by Claude" chips (implies results we can't show), GSAP or video in the hero (speed rule).

## 4. Data note

Raw citation counts across our 75 scans put AI-visibility tools on top (tryprofound.com 150×, peec.ai 67×, otterly.ai 67×), because most early scans were in our own category. The homepage wall therefore shows only third-party platforms (review sites, forums, social, reference; `classifySource` in `lib/verdict.ts`). Revisit once scans cover more categories.

## 5. Open (founder decides)

- Real customer proof is the biggest gap against every competitor. First case study (before/after from one real brand) would replace the sample in the closing card.
- A real brand in the hero demo (Trakkr uses Nike with "Example data") would look more authentic than "Acme Email". Needs a real scan of a public brand and a founder OK.
- Conversion effect of the new headline is **unknown**; compare free scans per visitor before/after (GA4 key events exist).
