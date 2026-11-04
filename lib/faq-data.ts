/* Shared by the homepage FAQ and its JSON-LD schema. Kept out of the
   component files so both can import it without a client-module hop.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6): every scan answer comes from
   the real ChatGPT app. Never claim Perplexity, Gemini or Google AI until
   they are built. */
export const FAQ_DATA = [
  {
    q: "Is the scan free?",
    a: "Your first scan is free, with no card. You run it from a free account, so the report is saved for you. Paste your domain and you get the full source list in a few minutes. Weekly tracking is on Pro.",
  },
  {
    q: "Does this show what ChatGPT says about my brand?",
    a: "Yes. Spotlit asks the buying questions in your category in the real ChatGPT app, logged out, as a new visitor. Your own signed-in ChatGPT can differ, because it uses memory and past chats. Today we track ChatGPT only; Perplexity, Gemini and Google AI come next.",
  },
  {
    q: "How accurate is it?",
    a: "Every answer in your report is what ChatGPT really said, and you can open each page it cited. What varies is the answer itself: AI responses aren't fixed, so a re-scan next week may surface a slightly different mix of sources. The report records the questions and date so you can compare fairly.",
  },
  {
    q: "Who is Spotlit for?",
    a: "SEO and content agencies that need to explain AI visibility to clients, and marketing teams who want to know why a competitor keeps getting recommended instead of them.",
  },
  {
    q: "Why does the report lead with other people's websites?",
    a: "Because that is where the answer comes from. AI builds category answers mostly from review sites, roundups and forums, and far less from vendor sites. Your own domain is often the least influential page in your own category.",
  },
  {
    q: "My brand is new — will I show up at all?",
    a: "Probably not yet, and that is still useful. A list of the pages AI reads for your category is a concrete list of places to get onto, which beats a score you can't act on.",
  },
  {
    q: "What do I do with a low score?",
    a: "Work the worklist from the top. It is ranked by how often AI cites each page, so the first entry — a review profile, a roundup, a directory — is where one placement is most likely to help. Then re-scan and compare.",
  },
];
