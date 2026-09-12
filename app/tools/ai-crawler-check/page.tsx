import type { Metadata } from "next";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";

export const metadata: Metadata = {
  title: "AI Crawler Check — Is your site invisible to ChatGPT? | ReachRadar",
  description:
    "Free check: see whether GPTBot, ClaudeBot, PerplexityBot and Google-Extended can actually reach your site. Instant result, no signup.",
};

export default function Page() {
  return (
    <ToolPage
      eyebrow="free tool"
      title="Is your site invisible to ChatGPT?"
      lede="We request your homepage as each AI crawler and read your robots.txt. If they're blocked, you cannot be cited — no amount of content fixes that."
      honesty="This checks whether AI crawlers are excluded, not whether you're cited. Being allowed is a precondition for being cited, not a cause of it. A HEAD request can also differ from how a bot actually crawls, and some sites block by IP rather than user-agent — we can't see that from here."
    >
      <ToolRunner tool="ai-crawler-check" cta="Check my site" />
    </ToolPage>
  );
}
