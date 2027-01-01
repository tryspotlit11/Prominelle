import type { Metadata } from "next";
import Link from "next/link";
import ToolPage from "@/components/tools/ToolPage";
import ToolRunner from "@/components/tools/ToolRunner";
import { SCAN_CTA_BODY } from "@/components/resources/copy";

export const metadata: Metadata = {
  title: "AI crawler check: can AI bots reach your site? — Prominelle",
  description:
    "Free check: see whether GPTBot, ClaudeBot, PerplexityBot and other AI crawlers can reach your site, and get the robots.txt fix if they can't. No signup.",
};

export default function Page() {
  return (
    <ToolPage
      tool="ai-crawler-check"
      title="Can AI crawlers reach your site?"
      lede="We read your robots.txt and request your homepage as GPTBot, ClaudeBot, PerplexityBot and other AI crawlers. If they're shut out, the AI tools that rely on them can't read your pages."
      steps={[
        {
          title: "Your robots.txt rules",
          body: "We look for rules that shut each crawler out by name.",
        },
        {
          title: "Your server's answer",
          body: "We request your homepage as each bot. A 401, 403 or 451 means something at your server is turning it away.",
        },
        {
          title: "The fix, if you need one",
          body: "Anything blocked comes with the robots.txt lines to add, ready to copy.",
        },
      ]}
      whyTitle="Access comes before everything else."
      why={<>AI answers built from live web search can only use pages their crawlers can fetch. A blocked crawler quietly cancels out your content, PR and link work, and it takes seconds to rule out. Inside a Prominelle account, <Link href="/docs/site-checks" className="text-accent underline underline-offset-4">site checks</Link> run on their own.</>}
      honesty="This checks whether AI crawlers are excluded, not whether you're cited. Being allowed is a precondition for being cited, not a cause of it. Some sites block by IP rather than user-agent — we can't see that from here."
      copyStep={{
        title: "Copy the fix, if you need one",
        body: "Any crawler that is blocked comes with the robots.txt lines to add. Then run the check again.",
      }}
      faq={[
        {
          q: "Which AI crawlers do you check?",
          a: "Six: GPTBot, ChatGPT-User and OAI-SearchBot (OpenAI), ClaudeBot (Anthropic), PerplexityBot and Googlebot. For each one we read your robots.txt rules and request your homepage as that bot.",
        },
        {
          q: "Do I need an account?",
          a: "No. The check is free, needs no signup and only reads public files on your site.",
        },
        {
          q: "If every crawler is allowed, will AI cite me?",
          a: "Not by itself. Being allowed is a precondition for being cited, not a cause of it. The pages AI cites about your category matter more, and that is what the full scan shows.",
        },
        {
          q: "My server refused a bot. Will robots.txt fix it?",
          a: "Usually not. A 401, 403 or 451 tends to come from a firewall, CDN or hosting setting, so the block has to be lifted there.",
        },
      ]}
      cta={{
        title: "Next: see whether AI actually names you.",
        body: SCAN_CTA_BODY,
      }}
    >
      <ToolRunner tool="ai-crawler-check" cta="Check my site" />
    </ToolPage>
  );
}
