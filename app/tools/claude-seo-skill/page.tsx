import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import CalcPage from "@/components/calc/CalcPage";
import CopyBlock from "@/components/docs/CopyBlock";

/* The skill lives in public/skills/ai-visibility-audit/SKILL.md. After an
   edit, make public/skills/ai-visibility-audit.zip again from the folder. */
const PATH = "/tools/claude-seo-skill";
const FILE = "/skills/ai-visibility-audit/SKILL.md";
const ZIP = "/skills/ai-visibility-audit.zip";
const DESCRIPTION = "A free Claude skill that audits your site for AI search: buyer questions, crawler access, missing pages and pages to get listed on. Works in Claude and Claude Code.";

export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "Free Claude SEO Skill: AI Visibility Audit",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
};

const STEPS = [
  ["In the Claude app", "Turn on code execution and file creation in Settings. Then open Plugins, press Add, choose Upload plugin and pick the ZIP. In older layouts it is Customize, Skills, Upload a skill."],
  ["In Claude Code", "Unzip it into .claude/skills in your project, so the file is .claude/skills/ai-visibility-audit/SKILL.md."],
  ["Then ask", "“Run an AI visibility audit for yourproduct.com.”"],
];

export default function Page() {
  const text = readFileSync(join(process.cwd(), "public", FILE), "utf8");
  return (
    <CalcPage
      tool="claude-skill"
      path={PATH}
      title="Free Claude skill for AI visibility"
      lede="One small file that teaches Claude to audit your site for AI search and give you a short fix list. No account with us."
      description={DESCRIPTION}
      checked="Version 1, December 31, 2026"
      heading="What it does"
      method={[
        ["What it checks", "What your pages say, 10 buyer questions, crawler access, missing pages and the lists that name your rivals."],
        ["What you get", "Up to 5 fixes in order, with links as proof, and an offer to draft the first one."],
        ["What it may not do", "Make up numbers, promise rankings, or publish anything without your yes. These rules are in the file."],
      ]}
      limits={[
        "Real ChatGPT answers. Claude searches the web itself, and that is not what ChatGPT would say. Paste real answers, or connect Prominelle.",
        "Tracking over time. It is a one-time look.",
        "A perfect result. Claude can make mistakes, so check the links before you act.",
      ]}
      faq={[
        { q: "What is a Claude skill?", a: "A folder with a text file that tells Claude how to do one job. Claude opens it when your request matches. You can read every word of ours on this page." },
        { q: "Do I need a paid Claude plan?", a: "No. Anthropic’s help page says skills work on Free, Pro, Max, Team and Enterprise plans, with code execution turned on." },
        { q: "Is it safe to install?", a: "It is one text file with no code. Still, read any skill before you add it, ours too." },
        { q: "Does it need Prominelle?", a: "No. It works alone. If you connect Prominelle, Claude can also read your saved ChatGPT answers.", link: { href: "/product/mcp", label: "See the Prominelle connector" } },
      ]}
      reading={[
        ["Use Prominelle inside Claude and ChatGPT", "/product/mcp"],
        ["How to connect your AI, step by step", "/docs/connect-ai"],
        ["Buyer question finder", "/tools/buyer-question-finder"],
        ["Get on the pages AI cites", "/blog/get-on-the-pages-ai-cites"],
        ["Why ChatGPT is not recommending your software", "/blog/why-chatgpt-is-not-recommending-your-software"],
      ]}
      closing={{ title: "Want the real ChatGPT answers too?", sub: "The free scan asks your buyer questions and shows every answer and source." }}
    >
      <div className="grid gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="surface-premium rounded-[20px] p-6 sm:p-8 lg:self-start">
          <h2 className="text-title-24 text-ink">Add it in two minutes</h2>
          <a href={ZIP} download className="btn-primary mt-6 inline-flex min-h-12 items-center rounded-[10px] px-6 text-body-15 font-[500]">Download the skill (ZIP)</a>
          <dl className="mt-8">
            {STEPS.map(([k, v]) => (
              <div key={k} className="border-t border-white/[0.07] py-4">
                <dt className="text-body-15 font-[500] text-ink">{k}</dt>
                <dd className="mt-1 break-words text-body-15 text-ink-secondary">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="max-h-[640px] min-w-0 overflow-y-auto rounded-2xl" tabIndex={0} role="region" aria-label="The skill file">
          <CopyBlock title="SKILL.md" text={text} />
        </div>
      </div>
    </CalcPage>
  );
}
