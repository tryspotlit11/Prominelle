import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import TrafficView from "@/components/app/traffic/TrafficView";
import { BTN_PRIMARY, EmptyState, FOCUS } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { loadAiTraffic } from "@/lib/ga";
import { getAiClicks, getGscConnection, gscEnabled } from "@/lib/gsc";

export const metadata: Metadata = { title: "AI traffic" };
export const maxDuration = 60;

const NOTE: Record<string, string> = {
  cancelled: "Google wasn't connected. Nothing changed.",
  failed: "Google didn't connect this time. Try again.",
  unavailable: "Connecting Google isn't available here yet.",
};

/* Track · AI traffic (23 Dec): does being named bring visitors? */
export default async function TrafficPage({ searchParams }: { searchParams: Promise<{ days?: string; gsc?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/app/traffic");
  const [focus, params] = await Promise.all([getFocusBrand(), searchParams]);
  const client = focus?.client ?? null;
  const days = params.days === "90" ? 90 : 28;
  const available = gscEnabled();
  const conn = available ? await getGscConnection(user.id).catch(() => null) : null;
  const [ga, clicks] = client && conn
    ? await Promise.all([loadAiTraffic(user.id, client, days), getAiClicks(user.id, client.domain, days).catch(() => null)])
    : [{ state: "connect" as const }, null];
  const note = typeof params.gsc === "string" ? NOTE[params.gsc] : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="AI traffic"
        description="How many visitors AI answers send to your website, and what they do there."
        actions={
          conn ? (
            <div role="group" aria-label="Period" className="inline-flex rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-0.5">
              {[28, 90].map((d) => (
                <Link key={d} href={d === 28 ? "/app/traffic" : `/app/traffic?days=${d}`} aria-current={d === days ? "true" : undefined} className={`inline-flex min-h-8 items-center rounded-[8px] px-3 text-[12px] font-[500] ${d === days ? "bg-white/[0.08] text-ink" : "text-ink-muted hover:text-ink"} ${FOCUS}`}>
                  {d} days
                </Link>
              ))}
            </div>
          ) : undefined
        }
      />
      {note && <p role="status" className="rounded-[12px] border border-white/[0.09] bg-white/[0.03] px-4 py-3 text-body-13 text-ink">{note}</p>}
      {client ? (
        <TrafficView domain={client.domain} ga={ga} clicks={clicks} connected={Boolean(conn)} available={available} />
      ) : (
        <EmptyState title="Add your website first" action={<Link href="/scan" className={BTN_PRIMARY}>Scan your site</Link>}>
          AI traffic is shown per website.
        </EmptyState>
      )}
    </div>
  );
}
