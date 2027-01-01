/* Real pictures of the signed-in app (2 Jan 2027). Every one is a capture of
   our own screens with real scans of Tally, a well-known public form builder:
   real questions, real AI answers, real logos. Tally is not a customer, and
   every page that shows these says so (<ShotNote />).

   Make them again: scripts/make-app-shots.cjs. */

export interface ShotInfo {
  w: number;
  h: number;
  alt: string;
}

const shots = {
  /* whole screens */
  overview: { w: 2000, h: 1250, alt: "Prominelle Overview for Tally: number 1 of 16 form builders, named in 35 of 46 ChatGPT answers, visibility rate 76%, with a chart against Jotform, Fillout, Google Forms and Typeform" },
  prompts: { w: 2000, h: 1250, alt: "Prominelle Prompts: 26 buyer questions tracked for Tally, 19 of 25 buying questions name it, 6 blind spots" },
  competitors: { w: 2000, h: 1250, alt: "Prominelle Competitors: Tally compared with Jotform, Fillout, Google Forms and Typeform on visibility, share of voice, position and sentiment" },
  sources: { w: 2000, h: 1250, alt: "Prominelle Sources: AI read 124 pages on 64 sites for form builder questions. Biggest gap: zapier.com" },
  improve: { w: 2000, h: 1250, alt: "Prominelle Recommendations for Tally: a finished comparison page waiting for approval, then a list of pages to write, best first" },
  content: { w: 2000, h: 1250, alt: "Prominelle Content: a content plan built from the questions where AI does not name Tally" },
  editor: { w: 2000, h: 1250, alt: "Prominelle article editor: a Tally vs Typeform comparison page written by AI, with verified facts and their sources beside it" },
  answer: { w: 2000, h: 1270, alt: "A real ChatGPT answer opened in Prominelle: Fillout ranked 1, Tally 2, Jotform 3, with the six pages it cited" },
  setup: { w: 1224, h: 1420, alt: "Prominelle setup screen: brand name, what you sell, market, competitors and 25 questions, already filled in from the website" },

  /* parts of a screen */
  "card-ranking": { w: 760, h: 888, alt: "Brand ranking by visibility: Tally 76%, Jotform 72%, Fillout 61%, Google Forms 50%, Typeform 41%" },
  "card-next": { w: 760, h: 754, alt: "Do this next: three recommendations, each with the time it takes" },
  "card-trend": { w: 1928, h: 946, alt: "Visibility over time for Tally and five rival form builders, from two real scans" },
  "card-radar": { w: 976, h: 1244, alt: "AI Radar: how close each form builder sits to the AI answer, Tally closest" },
  "card-table": { w: 1772, h: 1068, alt: "Competitor table: visibility, share of voice, average position, sentiment and citation share for six form builders, with the change since the last scan" },
  "card-sentiment": { w: 1928, h: 1040, alt: "What AI says about Tally, grouped into themes: pricing, ease of use, features and design" },
  "card-reads": { w: 1128, h: 1104, alt: "What AI reads: 51% competitor sites, 23% your site, 17% lists and comparisons, then reviews and community sites" },
  "card-sources": { w: 1928, h: 1120, alt: "Every source AI cited, with its type, how often it was cited and whether it mentions the brand. Zapier is marked as a gap" },
  "card-searches": { w: 1928, h: 960, alt: "Predicted AI searches behind one buyer question, with the ones that have no page yet" },
  "card-prompts": { w: 1928, h: 1200, alt: "Tracked buyer questions for Tally by topic, each with its place in the latest answer, visibility, position and the brands AI ranked" },
  "card-question": { w: 1128, h: 524, alt: "Who one question favours: Fillout first, Tally second, Jotform third, Typeform fourth" },
  "card-site": { w: 1928, h: 1400, alt: "Site check: 8 of 8 AI tools can read tally.so, and how ready each page is" },
  "card-connect": { w: 1432, h: 1064, alt: "Publishing connections: WordPress, Webflow, Framer, Wix, Ghost, Shopify, Next.js, GitHub, Notion and webhooks" },
  "card-ask": { w: 1928, h: 690, alt: "Ask AI answering: why does AI pick Fillout over Tally, and what would change that" },
  "card-listed": { w: 1928, h: 744, alt: "Get listed: pages AI reads that name rivals, with an email ready to write for each" },
  "card-waiting": { w: 1928, h: 340, alt: "Waiting for you: a finished page that goes nowhere until you approve it" },
  "card-moves": { w: 1928, h: 1052, alt: "Recommendations, best first: a Tally vs Jotform page, a Jotform alternatives article, each with the reason and a button that writes it" },
  "card-plan": { w: 1928, h: 672, alt: "Content plan: the groups of questions where AI does not name the brand" },
  "card-score": { w: 856, h: 1120, alt: "Content score 69: above the average 44 and the top 58 of the pages it learned from" },
  "card-facts": { w: 856, h: 1220, alt: "Facts verified on the pages ChatGPT cites, each with a button that adds it to the page" },
  "card-publish": { w: 856, h: 924, alt: "Publish panel: send the page to your site as a draft, then start tracking it" },
} satisfies Record<string, ShotInfo>;

export type ShotName = keyof typeof shots;
export const SHOTS: Record<ShotName, ShotInfo> = shots;

/* The same screens as they look on a phone. A wide picture is unreadable
   there, so <Shot> swaps in the matching one below 640px. */
const PHONE: Partial<Record<ShotName, { file: string; w: number; h: number }>> = {
  overview: { file: "p-ranking", w: 780, h: 868 },
  prompts: { file: "p-prompts", w: 780, h: 1344 },
  competitors: { file: "p-compete", w: 780, h: 1100 },
  sources: { file: "p-reads", w: 780, h: 1324 },
  improve: { file: "p-moves", w: 780, h: 1520 },
  content: { file: "p-plan", w: 780, h: 1520 },
  editor: { file: "p-editor", w: 780, h: 1440 },
  answer: { file: "p-answer", w: 780, h: 1520 },
  "card-prompts": { file: "p-prompts", w: 780, h: 1344 },
  "card-trend": { file: "p-trend", w: 780, h: 1100 },
  "card-table": { file: "p-compete", w: 780, h: 1100 },
  "card-sentiment": { file: "p-sentiment", w: 780, h: 1240 },
  "card-reads": { file: "p-reads", w: 780, h: 1324 },
  "card-sources": { file: "p-reads", w: 780, h: 1324 },
  "card-searches": { file: "p-searches", w: 780, h: 1120 },
  "card-question": { file: "p-question", w: 780, h: 504 },
  "card-site": { file: "p-site", w: 780, h: 1320 },
  "card-connect": { file: "p-connect", w: 780, h: 1100 },
  "card-ask": { file: "p-ask", w: 780, h: 960 },
  "card-listed": { file: "p-listed", w: 780, h: 1452 },
  "card-waiting": { file: "p-waiting", w: 780, h: 528 },
  "card-moves": { file: "p-moves", w: 780, h: 1520 },
  "card-plan": { file: "p-plan", w: 780, h: 1520 },
};
export const phoneShot = (name: ShotName) => PHONE[name];
