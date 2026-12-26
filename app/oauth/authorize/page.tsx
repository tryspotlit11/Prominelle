import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import Wordmark from "@/components/chrome/Wordmark";
import { CheckIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET } from "@/components/app/features/ui";
import { requireUser } from "@/lib/auth";
import { destination, readAuthorize } from "@/lib/mcp/oauth";
import { requestOrigin } from "@/lib/request-origin";

export const metadata: Metadata = { title: "Connect your AI", robots: { index: false } };
export const dynamic = "force-dynamic";

const PROBLEM: Record<string, string> = {
  full: "You have 20 connections already. Remove one in Settings → Connections, then try again.",
  failed: "That didn't work. Try again.",
};

/* One question, one button: may this AI read my Prominelle? Opened by the AI
   app itself. Signed-out people sign in first and come straight back. */
export default async function AuthorizePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : null);
  const ask = readAuthorize(one, requestOrigin(await headers()));
  if (!ask.ok) {
    if (ask.back) redirect(ask.back);
    return (
      <Frame>
        <h1 className="text-title-24 text-ink">Couldn&apos;t connect</h1>
        <p className="mt-2 text-body-15 text-ink-secondary">{ask.message}</p>
        <Link href="/app/settings/connections#ai" className={`${BTN_PRIMARY} mt-6 w-full`}>
          See the steps
        </Link>
      </Frame>
    );
  }
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (typeof v === "string" && k !== "problem") q.set(k, v);
  const user = await requireUser(`/oauth/authorize?${q}`);
  const problem = PROBLEM[one("problem") ?? ""];

  return (
    <Frame>
      <h1 className="text-title-24 text-ink [overflow-wrap:anywhere]">Connect {ask.client.name} to Prominelle?</h1>
      <p className="mt-2 text-body-13 text-ink-muted [overflow-wrap:anywhere]">Signed in as {user.email}</p>
      <ul className="mt-6 flex flex-col gap-3 text-body-15 text-ink-secondary">
        {["Read your brands, ChatGPT answers, sources, moves and facts", "Mark a move as live when you ask it to"].map((x) => (
          <li key={x} className="flex gap-3">
            <span className="mt-1 text-[#4fd1a5]">
              <CheckIcon size={14} />
            </span>
            {x}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-body-13 text-ink-muted">It can&apos;t email, publish, or change your plan. Remove it any time in Settings.</p>
      {problem && (
        <p role="alert" className="mt-5 text-body-13 text-danger">
          {problem}
        </p>
      )}
      <form method="post" action="/oauth/decide" className="mt-7 flex flex-col gap-2">
        {[...q].map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <button name="choice" value="allow" className={`${BTN_PRIMARY} min-h-11 w-full`}>
          Allow
        </button>
        <button name="choice" value="cancel" className={`${BTN_QUIET} w-full`}>
          Cancel
        </button>
      </form>
      <p className="mt-4 text-center text-[12px] text-ink-muted [overflow-wrap:anywhere]">
        Goes back to {destination(ask.redirect)}. Only allow it if you started this.
      </p>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <Wordmark />
      <div className="surface-premium mt-8 w-full max-w-[420px] rounded-[22px] p-6 sm:p-8">{children}</div>
    </main>
  );
}
