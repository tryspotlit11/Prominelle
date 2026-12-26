import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";
import { SCAN_CTA_BODY } from "@/components/resources/copy";

export const metadata: Metadata = {
  title: "robots.txt generator for AI crawlers — Prominelle",
  description:
    "Free tool: find which AI crawlers your robots.txt blocks, such as GPTBot, ClaudeBot and PerplexityBot, and get the exact Allow rules to add. Built from your live file. No signup.",
};

export default function Page() {
  return (
    <ToolPage
      tool="robots-txt"
      title="robots.txt rules for AI crawlers"
      lede="We read your live robots.txt, find the AI crawlers it shuts out, and write the exact lines to add. Built from what's blocking you today, not a generic template."
      steps={[
        {
          title: "Read your live file",
          body: "We fetch robots.txt from your domain and look for rules that disallow each AI crawler.",
        },
        {
          title: "Test each crawler",
          body: "We request your homepage as each bot, to catch blocks that happen at your server instead.",
        },
        {
          title: "Write the Allow lines",
          body: "You get one small group per blocked crawler, ready to paste.",
        },
      ]}
      whyTitle="One old line can hide your whole site."
      why="robots.txt is the first file a crawler reads. A single Disallow rule, sometimes added years ago by a plugin or a host, can keep AI search crawlers away from every page you publish."
      honesty="This generates rules for the crawlers we found blocked. It does not rewrite your existing robots.txt — review before pasting, especially if you block crawlers deliberately. Allowing a crawler does not mean it will visit, and visiting does not mean you'll be cited."
      copyStep={{
        title: "Paste the Allow lines",
        body: "One small group per blocked crawler, ready to add to your robots.txt. Review it first if you block bots on purpose.",
      }}
      faq={[
        {
          q: "Will this replace my robots.txt?",
          a: "No. It writes only the lines to add for the crawlers we found blocked. Your existing rules stay as they are.",
        },
        {
          q: "My file already has a group for one of these crawlers.",
          a: "Then change that group's Disallow line instead of adding a second group for the same crawler. Run the check again afterwards.",
        },
        {
          q: "What if I block some AI crawlers on purpose?",
          a: "Keep those rules. Only add the lines for crawlers you want to let in.",
        },
        {
          q: "If I allow a crawler, will it visit?",
          a: "Not necessarily. Allowing a crawler does not mean it will visit, and a visit does not mean you will be cited.",
        },
      ]}
      cta={{
        title: "Rules fixed? See what AI says about you.",
        body: SCAN_CTA_BODY,
      }}
    >
      <ToolRunner tool="robots-txt" cta="Generate rules" />
    </ToolPage>
  );
}
