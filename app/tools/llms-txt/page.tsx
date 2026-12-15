import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";
import { SCAN_CTA_BODY } from "@/components/resources/copy";

export const metadata: Metadata = {
  title: "llms.txt checker and generator (free) — Spotlit",
  description:
    "Free llms.txt checker: see if your site has an llms.txt, whether it has a title, summary and page links, and get a draft to publish. No signup.",
};

export default function Page() {
  return (
    <ToolPage
      tool="llms-txt"
      title="llms.txt checker and generator"
      lede="Check whether your site has an llms.txt and whether it follows the format: a title, a one-line summary and links to your key pages. Then get a draft from your homepage to edit and publish at /llms.txt."
      steps={[
        {
          title: "Your current file",
          body: "We open yourdomain.com/llms.txt and check for a # title, a > summary and page links.",
        },
        {
          title: "Your brand name",
          body: "Taken from your homepage title.",
        },
        {
          title: "Your one-line summary",
          body: "Taken from your meta description, so it matches what you already say about yourself.",
        },
        {
          title: "A starter page list",
          body: "Homepage, about, blog and pricing links, to edit down to the pages that matter.",
        },
      ]}
      whyTitle="A clean summary, in a format models read easily."
      why="Instead of leaving an AI system to piece your brand together from menus and footers, llms.txt gives it one short description and a list of your best pages. It takes minutes to publish."
      honesty="llms.txt is a proposed standard, not a ratified one, and adoption by AI providers is uneven — publishing it is cheap but not guaranteed to be read. We draft this from your homepage title and meta description, so check the wording before you publish it."
      copyStep={{
        title: "Edit it, then publish",
        body: "Save it as a plain-text file at yourdomain.com/llms.txt. Remove pages you don't have and add the ones that matter most.",
      }}
      faq={[
        {
          q: "What is llms.txt?",
          a: "A proposed plain-text file at the root of your site that says what the site is and lists its most useful pages, in a format AI models can read easily.",
        },
        {
          q: "Do AI tools actually read it?",
          a: "Some may, but it is a proposed standard, not a ratified one, and adoption is uneven. Publishing it is cheap, but it is not guaranteed to be read or to change any answer.",
        },
        {
          q: "Where does the text come from?",
          a: "From your homepage title and meta description. If we can't read a description, we say so, and you should write the summary yourself.",
        },
        {
          q: "How does the llms.txt checker work?",
          a: "It opens yourdomain.com/llms.txt and checks three things from the llmstxt.org proposal: a # line with your name, a > line with a one-sentence summary, and markdown links to your key pages. A file that returns your HTML page instead of plain text counts as missing.",
        },
        {
          q: "Does llms.txt help me show up in ChatGPT?",
          a: "There is no public evidence that it does yet. 2026 studies found no link between having llms.txt and being cited. It is cheap to publish, but the bigger levers are being named on the pages AI already cites and keeping your facts the same everywhere. The free scan shows which pages those are for your buyers’ questions.",
        },
        {
          q: "Do I need an account?",
          a: "No. The checker and generator are free and need no signup.",
        },
      ]}
      cta={{
        title: "See which pages AI trusts in your category.",
        body: SCAN_CTA_BODY,
      }}
    >
      <ToolRunner tool="llms-txt" cta="Check llms.txt" />
    </ToolPage>
  );
}
