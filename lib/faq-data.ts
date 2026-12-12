/* Shared by the homepage FAQ and its JSON-LD schema. Kept out of the
   component files so both can import it without a client-module hop.

   Rewritten 30 Nov 2026 (homepage redesign); SaaS-only wording 12 Dec 2026: six questions, each answer two
   short sentences, plain words. Competitor FAQs (Peec, Trakkr, Otterly) are
   5-8 items of one or two lines.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6): every scan answer comes from
   the real ChatGPT app. Never claim Perplexity, Gemini or Google AI until
   they are built. */
import { PRICING } from "./plans";

export const FAQ_DATA = [
  {
    q: "Is the scan free?",
    a: `Yes. Your first full scan is free, with no card. Weekly tracking is on Pro, $${PRICING.founding.monthly} a month at the founding price.`,
  },
  {
    q: "Is this what ChatGPT really says?",
    a: "Yes. We ask your questions in the real ChatGPT app, as a new visitor, and save every answer and every page it cited. Your own signed-in ChatGPT can differ a little, because it remembers your chats.",
  },
  {
    q: "Which AI do you track?",
    a: "ChatGPT today, the one most buyers use. Perplexity, Gemini and Google AI come next.",
  },
  {
    q: "Who is Spotlit for?",
    a: "B2B SaaS, web app and mobile app teams: the founder or marketer who owns growth. Everything, from the questions we ask to the fixes we draft, is built for software buyers.",
  },
  {
    q: "My product is new. Will I show up?",
    a: "Maybe not yet, and that is still useful. You get the exact roundups, review pages and threads ChatGPT reads in your category: a clear list of places to get onto.",
  },
  {
    q: "What do I do after the scan?",
    a: "Open This week. You get 3 fixes ranked by impact, each one drafted: a pitch email, a page, or a prompt for Cursor or Claude Code. Ship them, and the weekly re-check shows if ChatGPT changed.",
  },
];
