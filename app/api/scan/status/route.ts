import { NextRequest, NextResponse, after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { advanceScanJob, openScanJob } from "@/lib/scan-jobs";
import { ensureClient } from "@/lib/clients";
import { refreshSiteCheck } from "@/lib/audit";
import { setActiveClientId } from "@/lib/active-client";

/* The scan page calls this every few seconds while a scan runs. Each call
   looks at the open ChatGPT answers once (it never waits on them), and the
   call that finds them all in scores and saves the scan — up to a minute
   for the site checks and the save. */
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Sign in to see your scan.", signIn: true }, { status: 401 });
  }

  /* no id: the newest unfinished scan, so a reloaded page can pick it up */
  const id = req.nextUrl.searchParams.get("id");
  const target = id ?? (await openScanJob(user.id))?.id;
  if (!target) return NextResponse.json({ job: null });

  const job = await advanceScanJob(target, user.id);
  if (!job) return NextResponse.json({ error: "Scan not found." }, { status: 404 });

  if (job.finishedNow && job.scanId) {
    /* land on the brand that was just scanned: the dashboard filters by
       the remembered brand, so without this a second brand's scan would
       look missing */
    const client = await ensureClient(user.id, job.domain, job.brandName);
    if (client) {
      await setActiveClientId(client.id);
      /* can AI crawlers read this site? Runs after the response and skips
         itself when a fresh check exists. */
      const owner = user.id;
      after(() => refreshSiteCheck(client.id, owner, job.domain));
    }
  }

  return NextResponse.json({ job });
}
