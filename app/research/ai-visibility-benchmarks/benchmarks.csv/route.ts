import { benchmarksCsv } from "@/lib/shortlists/benchmarks";

/* Open data. Static. */
export const dynamic = "force-static";

export function GET() {
  return new Response(benchmarksCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-ai-visibility-benchmarks.csv"',
    },
  });
}
