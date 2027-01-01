import { engineToolsCsv } from "@/lib/engine-study";

/* Open data. Static. */
export const dynamic = "force-static";

export function GET() {
  return new Response(engineToolsCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-three-ai-apps-tools.csv"',
    },
  });
}
