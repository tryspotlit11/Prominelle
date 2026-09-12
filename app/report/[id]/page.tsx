import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReportView from "@/components/report/ReportView";
import {
  claimScanForUserById,
  getCurrentClaims,
  getCurrentProfile,
} from "@/lib/auth";
import { getScan, getScanOwnerId } from "@/lib/store";
import { getWhitelabelForUser } from "@/lib/whitelabel";

type Params = { params: Promise<{ id: string }> };

/* Server-rendered: the old client fetch meant a spinner on every visit and
   a bare title on every shared link. getScan already returns exactly the
   shape ReportView needs, so /api/report/[id] is no longer on this path
   (it stays available for any external consumer). */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const data = await getScan(id);
  if (!data) return { title: "Report not found — ReachRadar" };

  /* No rank claim in the share preview: a single scan can't support an
     ordering, and this string is what gets pasted into Slack. */
  const named = data.questions.filter((q) => q.mentioned).length;

  return {
    title: `${data.brandName} — AI Visibility Report`,
    description: `${data.brandName} was named in ${named} of ${data.questions.length} AI answers about ${data.category}, built from ${data.sourceList.length} sources.`,
  };
}

export default async function ReportPage({ params }: Params) {
  const { id } = await params;
  const claims = await getCurrentClaims();
  const viewer = claims?.sub ? await getCurrentProfile() : null;

  if (viewer?.user.id) {
    await claimScanForUserById(id, viewer.user.id);
  }

  const data = await getScan(id);
  if (!data) notFound();

  const ownerId = await getScanOwnerId(id);
  const whitelabel = ownerId ? await getWhitelabelForUser(ownerId) : null;

  return (
    <ReportView
      data={data}
      isAuthenticated={Boolean(claims?.sub)}
      profileName={viewer?.profile?.full_name ?? null}
      email={viewer?.user.email ?? null}
      whitelabel={whitelabel}
    />
  );
}
