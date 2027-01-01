/* Shared by the homepage FAQ and its JSON-LD schema. Kept out of the
   component files so both can import it without a client-module hop.

   Rewritten 30 Nov 2026 (homepage redesign): seven questions, each answer two
   short sentences, plain words. Competitor FAQs (Peec, Trakkr, Otterly) are
   5-8 items of one or two lines.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6): scan answers come from the
   real ChatGPT, Google AI Mode and Gemini apps. Never claim Perplexity,
   Claude or Copilot until they are built. */
import { PLAN_PRICING, PRICING } from "./plans";

export const FAQ_DATA = [
  {
    q: "Is the scan free?",
    a: `Yes. Your first full scan is free, with no card. Pro, $${PRICING.monthly} a month, checks your questions every week. Growth, $${PLAN_PRICING.growth.monthly}, checks every day.`,
  },
  {
    q: "Are these real AI answers?",
    a: "Yes. We ask your questions in the real ChatGPT, Google AI Mode and Gemini apps, as a new visitor, and save every answer and every page it cited. Your own signed-in account can differ a little, because it remembers your chats.",
  },
  {
    q: "Which AI do you track?",
    a: "Prominelle tracks ChatGPT, Google AI Mode and Gemini. All three are in every plan. Perplexity, Claude and Copilot are not tracked yet.",
  },
  {
    q: "What is Prominelle?",
    a: "Prominelle is an AI visibility tool made for SaaS, online businesses and online brands. It shows who ChatGPT, Google AI Mode and Gemini recommend, drafts the fixes, and checks if they worked.",
  },
  {
    q: "Who is Prominelle for?",
    a: "SaaS companies, online businesses and online brands. Founders, entrepreneurs, marketers, marketing teams and SEO teams use it for their own brand. It is not built for agencies that manage client accounts.",
  },
  {
    q: "My product is new. Will I show up?",
    a: "If AI leaves you out, the report shows who it names and which sources it cites. That gives you specific gaps to work on.",
  },
  {
    q: "What do I do after the scan?",
    a: "Open Recommendations and start at the top. Each one has a draft ready. When you ship it, Prominelle compares answers to the same questions and records what changed.",
  },
];
