import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";
import { SCAN_CTA_BODY } from "@/components/resources/copy";

export const metadata: Metadata = {
  title: "Organization Schema Generator: Free JSON-LD, No Signup",
  description:
    "Free tool: generate valid Organization JSON-LD from your homepage, so search engines and AI systems can read who you are. Copy it into your <head>. No signup.",
};

export default function Page() {
  return (
    <ToolPage
      tool="schema-generator"
      title="Organization schema generator"
      lede={
        <>
          Structured data tells machines what your business is without
          guessing. We read your homepage and generate valid Organization
          JSON-LD, ready to paste into your{" "}
          <span className="font-mono text-[0.9em] text-ink">&lt;head&gt;</span>.
        </>
      }
      steps={[
        {
          title: "Your name and URL",
          body: "Taken from your homepage title and domain.",
        },
        {
          title: "Your description",
          body: "Taken from your meta description.",
        },
        {
          title: "A sameAs list to fill in",
          body: "Add your LinkedIn, Crunchbase or review-site profiles so machines can connect them to you.",
        },
      ]}
      whyTitle="Say who you are in a format machines trust."
      why="Organization schema states your name, website and description in a standard format and links your official profiles. That makes it easier for search engines and AI systems to tie mentions of your brand back to you."
      honesty="This generates valid Organization schema from your title and meta description. Schema helps machines parse your site; it is not a ranking or citation guarantee. If you already have JSON-LD on the page, merge rather than duplicate — two Organization blocks is worse than one."
      copyStep={{
        title: "Paste it into your homepage",
        body: "Put it inside the <head> of your homepage, add your profile URLs to sameAs, then check it with a schema validator.",
      }}
      faq={[
        {
          q: "Where does the JSON-LD go?",
          a: "Inside the <head> of your homepage, as one script block. Once is enough; it describes the whole organisation.",
        },
        {
          q: "I already have JSON-LD on my site.",
          a: "Merge rather than duplicate. Two Organization blocks on one page is worse than one complete block.",
        },
        {
          q: "What should go in sameAs?",
          a: "The URLs of your official profiles, such as LinkedIn, Crunchbase or review sites, so machines can connect them to you.",
        },
        {
          q: "Will schema get me cited by AI?",
          a: "There is no guarantee. Schema helps machines read who you are; it is not a ranking or citation lever on its own.",
        },
      ]}
      cta={{
        title: "Now see where AI gets its answers.",
        body: SCAN_CTA_BODY,
      }}
    >
      <ToolRunner tool="schema-generator" cta="Generate schema" />
    </ToolPage>
  );
}
