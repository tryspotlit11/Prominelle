import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";

export const metadata: Metadata = {
  title: "robots.txt Generator for AI Crawlers | ReachRadar",
  description:
    "Free tool: generate the robots.txt rules that let GPTBot, ClaudeBot and PerplexityBot crawl your site. Based on what's actually blocking you today.",
};

export default function Page() {
  return (
    <ToolPage
      eyebrow="free tool"
      title="robots.txt for AI crawlers"
      lede="We read your current robots.txt, find which AI crawlers are excluded, and generate the exact block you need to add. Nothing generic — it's built from what's blocking you right now."
      honesty="This generates rules for the crawlers we found blocked. It does not rewrite your existing robots.txt — review before pasting, especially if you block crawlers deliberately. Allowing a crawler does not mean it will visit, and visiting does not mean you'll be cited."
    >
      <ToolRunner tool="robots-txt" cta="Generate rules" />
    </ToolPage>
  );
}
