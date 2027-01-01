import { siteOrigin } from "@/lib/site-url";
import { statsCsv } from "@/lib/visibility-stats";

/* Every number on the statistics page, with its source. Static. */
export const dynamic = "force-static";

export function GET() {
  return new Response(statsCsv(siteOrigin()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-ai-visibility-statistics.csv"',
    },
  });
}
