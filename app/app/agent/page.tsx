import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import AgentChat from "@/components/app/agent/AgentChat";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { agentMeta } from "@/lib/moves/brand-agent";

export const metadata: Metadata = { title: "Ask AI" };

/* Improve · Ask AI — the brand agent. Knows the tracking data, answers
   "what do I do?", writes the post, email or page, links to the move. */
export default async function AgentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/app/agent");
  const meta = await agentMeta(user.id).catch(() => null);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Ask AI" description="Your AI for getting named in ChatGPT. It knows your answers, rivals, cited pages, moves and facts, and writes the post, email or page for you." />
      {!meta?.ready ? (
        <EmptyState title="Run your first scan" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
          The AI works from your real ChatGPT answers, so it needs one scan of your brand first.
        </EmptyState>
      ) : (
        <AgentChat brand={meta.brand} domain={meta.domain} starters={meta.starters} />
      )}
    </div>
  );
}
