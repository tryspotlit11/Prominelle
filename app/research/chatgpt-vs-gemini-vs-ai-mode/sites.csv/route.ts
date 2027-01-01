import { engineSitesCsv } from "@/lib/engine-study";

/* Open data. Static. */
export const dynamic = "force-static";

export function GET() {
  return new Response(engineSitesCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-three-ai-apps-sites.csv"',
    },
  });
}
