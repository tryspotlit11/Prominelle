import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { AnswerFragment, SearchMapFragment, SourcesFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { CitedPagesMini, GapScoreMini, PagesTable, SourceMovesMini, TaggedSitesMini } from "@/components/site/pages/product/minis";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI citation and source tracking — Spotlit",
  description:
    "See every page AI answers cite for your buying questions, which ones mention you or your competitors, and the gaps to close first.",
};

/* Sources — "what AI read, who's on it, where you're missing". Product
   template: components/site/pages/product/ProductTemplate.tsx. */
export default function SourcesPage() {
  return (
    <PageShell
      eyebrow="sources"
      title="Find the pages AI trusts"
      subtitle="Every page each answer cited — sorted by how often AI uses it, and whether you're on it."
      actions={<HeroActions />}
      visual={<HeroStage main={<AnswerFragment q={0} />} side={<SourcesFragment limit={5} />} />}
      wide
      closingTitle="See which pages AI trusts in your category."
    >
      <ProductBody
        current="/product/sources"
        beats="What AI read. Who's on it. Where you're missing."
        beatsSub="AI builds its shortlist from these pages. This is where your work should go."
        bento={[
          {
            title: "See every cited page",
            line: "Each page, how often answers cited it, and for which questions.",
            caption: "Most-cited pages",
            ui: <CitedPagesMini />,
          },
          {
            title: "Know who's on each site",
            line: "Tags mark your site, competitor sites and pages that skip you.",
            caption: "Site tags",
            ui: <TaggedSitesMini />,
          },
          {
            title: "Rank the gaps",
            line: "A gap score puts the most-cited pages that skip you first.",
            caption: "Gaps · ranked",
            ui: <GapScoreMini />,
          },
          {
            title: "Catch sources that move",
            line: "See which pages started or stopped being cited after each re-check.",
            caption: "What moved",
            ui: <SourceMovesMini />,
          },
        ]}
        rowsTitle="Down to the exact page."
        rows={[
          {
            tag: "pages",
            title: "Not just domains. The exact article.",
            text: "Every cited page with its link, the questions it answered, and whether it mentions you.",
            visual: <PagesTable />,
            spec: [
              ["How we check", "The pages our AI model read through live web search, per question."],
              ["You get", "Every page, tagged, with no row limit and CSV export."],
            ],
          },
          {
            tag: "searches",
            title: "See the searches behind each answer",
            text: "Answers start with web searches. See them, and whether a page of yours turns up.",
            visual: <SearchMapFragment />,
            spec: [
              ["How we check", "The searches our model ran. Follow-up searches we predict are labelled Predicted."],
              ["You get", "Which searches have a page of yours, and which don't."],
            ],
          },
        ]}
        faq={[
          {
            q: "Where do the sources come from?",
            a: `From the live web search that ${FACTS.engine} runs for each question. Every page an answer cites is listed with its link. ${FACTS.notMeasured}`,
          },
          {
            q: "What counts as a gap?",
            a: "A cited page that doesn't mention you. The gap score (0–100) ranks gaps by how often AI cited the page and across how many of your questions.",
          },
          {
            q: "Is the source list limited?",
            a: "No. You see every cited site and page, and you can export them to CSV.",
          },
          {
            q: "If I get on these pages, will AI name me?",
            a: "No one can promise that. Cited pages are where AI looks first, and your weekly re-checks show whether the work moved anything.",
            link: { href: "/product/fix", label: "See Fix & Prove" },
          },
        ]}
      />
    </PageShell>
  );
}
