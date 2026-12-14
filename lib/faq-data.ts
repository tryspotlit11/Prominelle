/* Shared by the homepage FAQ and its JSON-LD schema. Kept out of the
   component files so both can import it without a client-module hop.

   Rewritten 30 Nov 2026 (homepage redesign): six questions, each answer two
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
    a: "Spotlit tracks ChatGPT. Each report includes the saved answers and source links for your buyer questions.",
  },
  {
    q: "Who is Spotlit for?",
    a: "Founders and in-house marketers at SaaS companies, B2B product businesses, web apps, and online businesses. We track the questions their buyers ask and draft fixes based on the answers.",
  },
  {
    q: "My product is new. Will I show up?",
    a: "If ChatGPT leaves you out, the report shows who it names and which sources it cites. That gives you specific gaps to work on.",
  },
  {
    q: "What do I do after the scan?",
    a: "Open This week for prioritized fixes and drafts. When you ship a fix, Spotlit compares answers to the same questions and records what changed. Pro gets up to three picks each week.",
  },
];
