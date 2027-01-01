import type { Metadata } from "next";
import FeaturePage from "@/components/site/pages/product/FeaturePage";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI Citation and Source Tracking | Prominelle",
  description:
    "See every page ChatGPT, Google AI Mode and Gemini cite when buyers ask about your category, who each page names, and which gaps to close first.",
  alternates: { canonical: "/product/sources" },
};

/* Sources: what AI read, who is on it, where you are missing.
   Layout: components/site/pages/product/FeaturePage.tsx. */
export default function SourcesPage() {
  return (
    <FeaturePage
      path="/product/sources"
      name="Sources"
      title="See the pages AI trusts"
      subtitle="AI reads other pages before it recommends a brand. Prominelle shows you every one of them, and which ones leave you out."
      hero="sources"
      closingTitle="See which pages AI trusts in your category."
      what={{
        title: "What is an AI citation?",
        text: [
          "An AI citation is a page an AI app shows as a source for its answer. These pages shape which brands it names.",
          "They are often not your own site. In our scan of Tally, a form builder, ChatGPT cited 124 pages on 64 sites. Half of the citations went to rival sites, and 17% to lists and comparisons.",
        ],
        facts: [
          ["Found in", "ChatGPT, Google AI Mode and Gemini answers"],
          ["You see", "Every page, with its link. No row limit"],
          ["Sorted by", "Your site, rivals, lists, reviews, community"],
          ["A gap is", "A cited page that does not mention you"],
        ],
      }}
      featuresTitle="From every source to your next step"
      features={[
        {
          id: "pages",
          nav: "Every page",
          size: "full",
          shot: "card-sources",
          title: "Every site and page AI read",
          text: "How often each one is cited, for which questions, and whether it mentions you.",
          points: ["Open the exact article", "Filter by your site, rivals or gaps", "Export the list as CSV"],
        },
        {
          id: "types",
          nav: "Kinds of sites",
          size: "half",
          shot: "card-reads",
          title: "Know what kind of sites win",
          text: "See if AI trusts lists, reviews or rival sites in your market, and what to do about each.",
        },
        {
          id: "answers",
          nav: "Real answers",
          size: "half",
          shot: "answer",
          title: "See the page inside the answer",
          text: "Open an answer to see which pages it used and who it ranked because of them.",
        },
        {
          id: "gaps",
          nav: "Gaps",
          size: "full",
          shot: "card-listed",
          title: "Turn a gap into an email",
          text: "Pages that name your rivals but not you go straight to your to-do list, with the email ready to write.",
          points: ["The most useful pages come first", "See who the page names today", "You send it from your own inbox"],
          link: { href: "/product/fix#get-listed", label: "See Get listed" },
        },
        {
          id: "searches",
          nav: "AI searches",
          size: "full",
          shot: "card-searches",
          title: "The searches behind an answer",
          text: "AI often searches the web before it answers. We predict those searches and check if one of your pages fits.",
          points: ["Always marked as predicted", "See which ones have no page yet", "Start writing the missing page"],
          link: { href: "/product/content", label: "See Content" },
        },
      ]}
      also={[
        ["Your citation rank", "Your site's place among all the sites AI cites."],
        ["Most-read sites over time", "See which sites AI uses more or less after each check."],
        ["All three AIs", "Each AI reads different pages. Switch with one click."],
      ]}
      faq={[
        {
          q: "Where do the sources come from?",
          a: `From the answers of ${FACTS.engine}. Every page an answer cites is listed with its link. ${FACTS.notMeasured}`,
        },
        {
          q: "What is a gap?",
          a: "A page that AI cites and that does not mention you. Prominelle puts the ones cited most, across the most questions, first.",
        },
        {
          q: "If I get on these pages, will AI name me?",
          a: "No one can promise that. These are the pages AI already reads, so it is a good place to start. Your next checks show if anything changed.",
          link: { href: "/product/fix", label: "See Improve" },
        },
        {
          q: "Are the AI searches real searches?",
          a: "They are predictions, and the app marks them that way. Prominelle works out what an AI would likely search for your question, then checks your pages against it.",
        },
      ]}
    />
  );
}
