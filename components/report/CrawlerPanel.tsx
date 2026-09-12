"use client";

import type { BotCrawlResult, DiagnosticsResult } from "@/lib/diagnostics";

interface Props {
  diagnostics: DiagnosticsResult;
}

function StatusDot({ allowed }: { allowed: boolean }) {
  return (
    <span
      className={[
        "inline-block h-2 w-2 rounded-full",
        allowed ? "bg-emerald-500" : "bg-red-500",
      ].join(" ")}
      aria-hidden
    />
  );
}

function statusText(bot: BotCrawlResult): string {
  if (bot.robotsBlocked) return "blocked by robots.txt";
  if (bot.httpBlocked) return `blocked (HTTP ${bot.httpStatus})`;
  if (bot.httpStatus === 0) return "unreachable";
  return "allowed";
}

export default function CrawlerPanel({ diagnostics }: Props) {
  const bots = diagnostics.botCrawlResults;
  const gap = diagnostics.jsRenderGap;

  if (!bots || bots.length === 0) return null;

  const allowed = bots.filter(b => !b.httpBlocked && !b.robotsBlocked).length;
  const blocked = bots.length - allowed;

  return (
    <div className="divide-y divide-hairline">
      {/* Per-bot table */}
      <div className="px-5 py-4">
        <div className="flex flex-col gap-2">
          {bots.map((bot) => {
            const isAllowed = !bot.httpBlocked && !bot.robotsBlocked;
            return (
              <div key={bot.name} className="flex items-center gap-3 text-body-13">
                <StatusDot allowed={isAllowed} />
                <span className="w-32 shrink-0 font-mono text-ink">
                  {bot.name}
                </span>
                <span className="label-mono text-ink-faint">
                  {bot.httpStatus > 0 ? bot.httpStatus : "—"}
                </span>
                <span className={isAllowed ? "text-ink-muted" : "text-red-500"}>
                  {statusText(bot)}
                </span>
              </div>
            );
          })}
        </div>
        {blocked > 0 && (
          <p className="mt-3 text-body-13 font-[590] text-red-500">
            {blocked} of {bots.length} AI crawlers cannot reach your site.
          </p>
        )}
      </div>

      {/* JavaScript render gap */}
      {gap && gap.gapPercent > 20 && (
        <div className="px-5 py-4">
          <div className="flex items-center gap-2">
            <span
              className={[
                "inline-block h-2 w-2 rounded-full",
                gap.severity === "fail"
                  ? "bg-red-500"
                  : gap.severity === "warn"
                    ? "bg-amber-500"
                    : "bg-emerald-500",
              ].join(" ")}
              aria-hidden
            />
            <p className="text-body-13 font-[590] text-ink">JavaScript gap</p>
          </div>
          <div className="mt-2 pl-4">
            <p className="text-body-13 text-ink-secondary">
              Raw HTML: {gap.rawTextLength.toLocaleString()} chars ·
              after JS: {gap.visibleTextLength.toLocaleString()} chars
            </p>
            <p className="mt-1 text-body-13 text-ink">
              {gap.gapPercent}% of your page only exists after JavaScript runs.
              Most AI crawlers do not run JavaScript.
            </p>
          </div>
        </div>
      )}

      <div className="px-5 py-3">
        <p className="text-body-13 text-ink-faint">
          Direct HTTP checks — no AI involved. These results are deterministic and provable.
        </p>
      </div>
    </div>
  );
}
