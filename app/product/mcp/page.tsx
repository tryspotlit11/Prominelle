import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import CopyBlock from "@/components/docs/CopyBlock";
import { FaqBlock, GhostButton, PrimaryButton } from "@/components/site/pages/existing/kit";
import { TOOLS as MCP_TOOLS } from "@/lib/mcp/tools";

const PATH = "/product/mcp";
const TITLE = "AI Visibility MCP Server for ChatGPT, Claude and Cursor";
const DESCRIPTION = "Connect Prominelle to ChatGPT, Claude, Claude Code, Codex, Cursor or VS Code. Ask who AI names, read real ChatGPT answers and get your next fix.";

export const metadata: Metadata = { title: TITLE, description: DESCRIPTION, alternates: { canonical: PATH } };

/* What each tool does, in the reader's words. The list itself comes from the
   server, so a new tool without a line here still shows its own title. */
const PLAIN: Record<string, string> = {
  list_brands: "The websites you track.",
  get_visibility: "How often ChatGPT names you, your rivals and the trend.",
  list_prompts: "Every question you track and who gets named.",
  get_answers: "The full ChatGPT answers to one question, with sources.",
  list_sources: "The sites AI cites, and the ones that leave you out.",
  list_moves: "What to do next, best first.",
  get_move: "One fix in full, with its draft.",
  get_facts: "Your confirmed facts, and what ChatGPT gets wrong.",
  mark_move_live: "Start measuring after you publish. Only when you say so.",
};

const ASK = [
  ["Pick the work", "Use Prominelle: what should I do first this week?"],
  ["Do the work", "Do that move in this repo and show me the diff."],
  ["Know the rivals", "Which questions does ChatGPT answer with my rivals?"],
  ["Fix the facts", "What does ChatGPT get wrong about us?"],
];

export default function McpPage() {
  return (
    <PageShell
      eyebrow="Prominelle MCP"
      title="Your AI visibility, inside the AI you already use"
      subtitle="Connect once. Then ask ChatGPT, Claude or Cursor what to fix next. It reads your real answers and sources from Prominelle."
      actions={
        <>
          <PrimaryButton href="/app/settings/connections#ai">Connect your AI</PrimaryButton>
          <GhostButton href="/docs/connect-ai">Read the steps</GhostButton>
        </>
      }
      visual={
        <div className="mx-auto max-w-2xl rounded-2xl bg-bg text-left">
          <CopyBlock title="Server address" text="https://prominelle.com/mcp" />
        </div>
      }
      closingTitle="No data yet? Start with a free scan."
      closingSub="Enter your website. When the scan is done, your AI can read it."
      closingId="domain-mcp"
      wide
    >
      <BreadcrumbSchema trail={[{ label: "MCP", href: PATH }]} />
      <Section index="01" label="What to ask">
        <SectionHeader title="Ask in normal words." />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {ASK.map(([k, v]) => (
            <li key={k} className="surface-premium rounded-[20px] p-6 sm:p-7">
              <h3 className="text-body-13 text-ink-muted">{k}</h3>
              <p className="mt-2 text-title-20 text-ink">“{v}”</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section index="02" label="Connect">
        <SectionHeader title="Three steps, about a minute." />
        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
          {[
            ["Copy the address", "Use the server address above. Claude Code and Codex get a ready command in your settings."],
            ["Add it to your AI", "Paste it as a new connector or MCP server in ChatGPT, Claude, Cursor or VS Code."],
            ["Press Allow", "Prominelle opens in your browser. Sign in, press Allow, and ask your first question."],
          ].map(([t, b], i) => (
            <li key={t} className="bg-bg p-6 sm:p-7">
              <p className="numeric text-body-13 text-ink-muted">{i + 1}</p>
              <h3 className="mt-2 text-title-20 text-ink">{t}</h3>
              <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section index="03" label="Tools">
        <SectionHeader title={`${MCP_TOOLS.length} tools your AI can use.`} sub="All but one only read. None can publish a page or send an email." />
        <dl className="mt-10 max-w-3xl">
          {MCP_TOOLS.map((t) => (
            <div key={t.name} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[34%_1fr] sm:gap-6">
              <dt className="break-words font-mono text-[14px] leading-6 text-ink">{t.name}</dt>
              <dd className="text-body-15 text-ink-secondary">{PLAIN[t.name] ?? t.title}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section index="04" label="Questions">
        <FaqBlock
          id="mcp-faq"
          title="About the connector"
          schema
          items={[
            { q: "What is an MCP server?", a: "A standard way to connect an AI app to another tool. With it, Claude or ChatGPT can read your Prominelle data when you ask." },
            { q: "Can it change my website?", a: "Prominelle can’t do that through this connection. A coding tool like Claude Code or Cursor can edit your own files with our draft, and you review the change." },
            { q: "What can it see?", a: "Your brands, saved answers, sources, fixes and facts. Nothing from other accounts. You can remove it at any time in Connections." },
            { q: "Do you have a public API?", a: "No. The MCP server is the way to connect today." },
          ]}
        />
        <p className="mt-12 text-body-15 text-ink-secondary">
          Not a customer? Try the <Link href="/tools/claude-seo-skill" className="text-accent underline underline-offset-4">free Claude skill</Link>. It needs no account with us.
        </p>
      </Section>
    </PageShell>
  );
}
