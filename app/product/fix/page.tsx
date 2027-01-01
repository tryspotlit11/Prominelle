import type { Metadata } from "next";
import FeaturePage from "@/components/site/pages/product/FeaturePage";

export const metadata: Metadata = {
  title: "Improve Your AI Visibility: What to Do Next, With Drafts",
  description:
    "Get one list of what to do next to be named by ChatGPT, Google AI Mode and Gemini. AI writes the page, email or reply. You approve it, then see if it worked.",
  alternates: { canonical: "/product/fix" },
};

/* Improve: what to do, the draft, did it work. Everything in the app's
   Improve menu is here (founder, 2 Jan 2027: the page missed most of it).
   Layout: components/site/pages/product/FeaturePage.tsx. */
export default function ImprovePage() {
  return (
    <FeaturePage
      path="/product/fix"
      name="Improve"
      title="Know what to do next. Get it written."
      subtitle="One list, best first. AI writes the page, the email or the reply. You approve it, and we check if it worked."
      hero="improve"
      closingTitle="Get your first fixes free."
      what={{
        title: "How do you get recommended by AI?",
        text: [
          "AI names brands it can find, understand and trust. Three things help: clear pages on your own site, a place on the pages AI already reads, and correct facts about you.",
          "Prominelle finds which of the three is missing for each question, and drafts the work. No one can promise a mention, so we measure the result.",
        ],
        facts: [
          ["Write content", "New pages, and better versions of yours"],
          ["Get listed", "Lists and articles that skip you"],
          ["Join conversations", "Reddit and LinkedIn threads AI reads"],
          ["Fix AI's mistakes", "Wrong facts about you, corrected"],
        ],
      }}
      featuresTitle="From a missed answer to finished work"
      features={[
        {
          id: "recommendations",
          nav: "Recommendations",
          size: "full",
          shot: "card-moves",
          title: "One list, best first",
          text: "No charts to study. Start at the top: each step says why it matters, how long it takes and has a button that does the work.",
          points: ["Ranked by the answers you are losing", "Time needed, shown before you start", "Skip what does not fit"],
        },
        {
          id: "approve",
          nav: "You approve",
          size: "half",
          shot: "improve",
          title: "Nothing goes out without you",
          text: "Finished pages, emails and replies wait in one place. Read, change a word, approve.",
          points: ["Pages go to your site as drafts", "You send every email and reply yourself", "On WordPress you can publish with one click, if you turn it on"],
        },
        {
          id: "content",
          nav: "Write content",
          size: "half",
          shot: "card-score",
          title: "Pages written for the question",
          text: "Comparisons, alternatives and guides, built on real facts and scored against the pages AI already cites.",
          link: { href: "/product/content", label: "See Content" },
        },
        {
          id: "get-listed",
          nav: "Get listed",
          size: "full",
          shot: "card-listed",
          title: "Get on the pages AI trusts",
          text: "See the lists and articles that name your rivals and skip you. AI writes a short, honest email to the author.",
          points: ["Shows which AI read the page", "Shows which rivals are on it", "Reminds you to follow up"],
        },
        {
          id: "conversations",
          nav: "Join conversations",
          size: "half",
          title: "Join conversations",
          text: "AI reads Reddit and LinkedIn threads too. See the ones behind your answers and reply with something useful.",
          points: ["The thread, and why it matters", "A helpful reply, drafted for you", "You post it from your own account and say who you are"],
        },
        {
          id: "mistakes",
          nav: "Fix AI's mistakes",
          size: "half",
          title: "Fix what AI gets wrong",
          text: "Confirm your facts once: price, plans, features. We compare them with what AI says and flag what is wrong.",
          points: ["The wrong claim, in AI's words", "The page it likely came from", "The correction to publish or send"],
        },
        {
          id: "site-check",
          nav: "Site check",
          size: "full",
          shot: "card-site",
          title: "Can AI read your site?",
          text: "We check every week if the main AI crawlers can open your website, and how ready your key pages are.",
          points: ["Blocked crawlers, with the fix", "A readiness score for each page", "What to change, in plain words"],
        },
        {
          id: "ask-ai",
          nav: "Ask AI",
          size: "full",
          shot: "card-ask",
          title: "Just ask",
          text: "“Why do they pick Fillout?” Ask AI knows your answers, rivals and sources. It can also start the work, and asks you first.",
          link: { href: "/product/mcp", label: "Or use it inside ChatGPT and Claude" },
        },
        {
          id: "results",
          nav: "Results",
          size: "full",
          shot: "card-trend",
          title: "See if it worked",
          text: "When a fix is live, we save how often AI named you before. Then we ask the same questions again and compare.",
          points: ["Each fix gets a clear result: Earned, No change, Dropped or Couldn't measure", "One lucky answer never counts as a win", "Other things can also change an answer, and we say so"],
        },
      ]}
      also={[
        ["Claim your profiles", "ChatGPT Business Hub and review sites, step by step."],
        ["Prompts for your code", "Site in Cursor or Claude Code? Copy the fix as a prompt."],
        ["Send to your site", "WordPress, Webflow, Framer, Wix, Shopify, Ghost, Next.js, GitHub, Notion or a webhook."],
      ]}
      faq={[
        {
          q: "What kind of fixes does Prominelle suggest?",
          a: "A page to write, a page to improve, a list to get on, a thread to answer, a wrong fact to correct, or a technical problem that stops AI from reading your site. Each one comes from your own answers.",
        },
        {
          q: "Does Prominelle do the work for me?",
          a: "AI writes the drafts: pages, emails, replies and corrections. You check them, then send or publish. Nothing goes out on its own.",
        },
        {
          q: "How do you know a fix worked?",
          a: "We compare how often AI named you before and after, on the same questions. A fix counts as Earned only when the rise is clear and shows in more than one scan. It shows you were named more, not that the fix alone caused it.",
        },
        {
          q: "How long until AI changes its answer?",
          a: "It differs. We watch fact and access fixes for 14 days, your own pages for 28 days, and other sites for 42 days.",
        },
        {
          q: "Do I need an SEO person?",
          a: "No. The list is written for a busy founder or marketer. If you have an SEO team, they get the sources and page details too.",
        },
      ]}
    />
  );
}
