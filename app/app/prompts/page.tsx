import Link from "next/link";
import Card from "@/components/ui/Card";
import { getRecentPrompts } from "@/lib/app-dashboard";
import { listDashboardScans } from "@/lib/store";

export default async function PromptsPage() {
  const scans = await listDashboardScans();
  const prompts = getRecentPrompts(scans, 18);

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">intelligence / prompts</p>
        <h1 className="mt-3 text-title-32 text-ink">Tracked buyer prompts</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          This page keeps the question layer first-class, which is one of the
          strongest ideas in competitor tools. The dashboard gives the summary;
          this view lets the team inspect prompt-by-prompt coverage.
        </p>
      </Card>

      <Card variant="plate" className="overflow-hidden">
        <div className="divide-y divide-hairline">
          {prompts.map((prompt, index) => (
            <div key={`${prompt.scanId}-${prompt.question}`} className="px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="label-mono text-ink-faint">
                    prompt {String(index + 1).padStart(2, "0")} · {prompt.type}
                  </p>
                  <p className="mt-2 text-body-15 text-ink">{prompt.question}</p>
                  <p className="mt-2 text-body-13 text-ink-muted">
                    {prompt.businessName} · {prompt.category || "uncategorized"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`label-mono px-2 py-1 ${
                      prompt.mentioned
                        ? "bg-accent-soft text-accent"
                        : "bg-surface-alt text-ink-faint"
                    }`}
                  >
                    {prompt.mentioned ? "mentioned" : "not named"}
                  </span>
                  <Link
                    href={`/report/${prompt.scanId}`}
                    className="btn-ghost rounded-field px-3 py-2 text-body-13 font-[510]"
                  >
                    Report
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
