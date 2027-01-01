import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "Read January 2, 2027";
const GA4 = "https://support.google.com/analytics/answer/9756891?hl=en";
const REPORT = "https://support.google.com/webmasters/answer/16984139?hl=en";

export const guide: Guide = {
  slug: "measure-customers-from-chatgpt",
  title: "How to see which customers came from ChatGPT and other AI apps",
  seoTitle: "How to Track Customers From ChatGPT in GA4 (Free Setup)",
  description: "Google Analytics now has an AI Assistant channel. See where it is, what it misses, and the one sign-up question that catches the rest. Free, about 30 minutes.",
  excerpt: "Use two free counts. Google Analytics has an “AI Assistant” channel for people who click from ChatGPT or Gemini. One question at sign-up catches people who read your name in an AI app and came later by another way.",
  category: "How-to",
  cover: "prove",
  published: "2027-01-02",
  author: AUTHOR,
  basis: "Google's own help pages for Analytics and Search Console, read on January 2, 2027. We use the sign-up question on our own form.",
  verdict: [
    { label: "Clicks from AI apps", text: "Google Analytics, in the channel called “AI Assistant”." },
    { label: "Clicks from Google's AI", text: "Search Console, in the generative AI performance report." },
    { label: "People who did not click", text: "Ask at sign-up: “How did you first hear about us?”" },
    { label: "Time", text: "About 30 minutes, once. Then ten minutes a month." },
  ],
  sections: [
    {
      id: "why-two",
      title: "Why do you need two counts?",
      blocks: [
        { t: "p", text: "Think of a buyer who asks ChatGPT for a tool. They read your name. They do not click. An hour later they type your name into Google and sign up. Analytics says “Google”. The real reason was ChatGPT." },
        shot("measure-two-ways", "Two ways to count AI customers: analytics for people who clicked, and a sign-up question for people who remember", "Each count misses someone. Together they give a fair picture."),
      ],
    },
    {
      id: "ga4",
      title: "1. Find AI visitors in Google Analytics",
      blocks: [
        { t: "p", text: `Google Analytics puts visitors from AI apps in [a channel named “AI Assistant”](${GA4}). Google lists ChatGPT, Gemini, Deepseek, Copilot and Grok as examples. You do not need to set anything up.` },
        shot("ga4-ai-assistant", "Google Analytics help table with the AI Assistant channel described", "The channel in Google's own help page, January 2, 2027."),
        { t: "steps", items: [
          { title: "Open the traffic report", body: "In Google Analytics, go to Reports, then Acquisition, then Traffic acquisition." },
          { title: "Find “AI Assistant”", body: "The table groups visitors by channel. If the row is missing, nobody was counted there in those dates." },
          { title: "See which app", body: "Add “Session source” as a second column. You will see names such as chatgpt.com." },
          { title: "Look at sign-ups, not visits", body: "Mark your sign-up or purchase as a key event. Then compare this channel with your others." },
        ] },
        { t: "callout", tone: "warn", title: "What is not in this channel", text: "Google AI Mode and AI Overviews. Google counts those under “Organic Search”. Visits without a referrer usually land in “Direct”." },
      ],
    },
    {
      id: "search-console",
      title: "2. See clicks from Google's own AI",
      blocks: [
        { t: "p", text: `Search Console has [a generative AI report](${REPORT}). Since August 31, 2026 it is open to all sites. It shows clicks and views from AI Overviews and AI Mode, for each page, country and device.` },
        { t: "p", text: "If you do not see the report, your site may not have enough views there yet. The report does not include the Gemini app." },
      ],
    },
    {
      id: "ask",
      title: "3. Ask one question at sign-up",
      blocks: [
        { t: "p", text: "Put it on the form, or on the first screen after sign-up. Keep it optional. You can copy this:" },
        { t: "copy", title: "Sign-up question", text: "How did you first hear about us? (optional)\n\n- ChatGPT\n- Claude, Gemini or another AI app\n- Google or Bing search\n- LinkedIn or X\n- Reddit or a community\n- A friend or colleague\n- Other" },
        { t: "list", items: [
          "Say **“first hear”**, not “how did you find us”. You want the beginning.",
          "Name ChatGPT as its own choice. “Internet” tells you nothing.",
          "Change the order for each person if you can. People often pick the first choice.",
          "Save the answer next to the customer, so you can see later who paid.",
        ] },
      ],
    },
    {
      id: "read",
      title: "How do you read the two numbers?",
      blocks: [
        { t: "table", head: ["What you see", "What it often means"], rows: [
          ["Few clicks, many people say “ChatGPT”", "AI names you, but people come later by another way"],
          ["Many clicks, few sign-ups", "AI sends the wrong people, or describes you wrongly. [Check your facts](/blog/fix-wrong-chatgpt-facts)."],
          ["Both are zero", "AI may not name you. Ask it your buyers' questions first."],
          ["Both grow", "Look at which page or mention is behind it, and do more of that"],
        ] },
        { t: "p", text: "Small numbers jump around. With fewer than 20 sign-ups a month, compare three months, not three weeks." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does ChatGPT show up in Google Analytics?", a: "Yes, when the person clicks a link and the browser passes on where they came from. It counts as “AI Assistant”." },
          { q: "Can I see what people asked ChatGPT?", a: "No. Neither Analytics nor ChatGPT shows you the question. You can only ask likely questions yourself and see the answers." },
          { q: "Is traffic from AI large?", a: "For most sites it is still a small part of all visits. Look at how many of them sign up, not only at how many come." },
          { q: "Do I need a paid tool for this?", a: "Not for clicks and sign-ups. A tracker answers another question: how often you are named, and who is named instead." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Google Analytics: default channel group", href: GA4, note: READ },
    { label: "Google Search Console: generative AI performance report", href: REPORT, note: READ },
  ],
  related: ["how-often-to-check-ai-visibility", "mentions-vs-citations", "how-to-show-up-in-google-ai-mode"],
};
