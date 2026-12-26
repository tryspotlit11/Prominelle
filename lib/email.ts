import { Resend } from "resend";
import type { ScanDelta } from "./deltas";

/* Created on first send, not at import — a module-level client throws
   during `next build` page-data collection when the key isn't set. */
let resend: Resend | null = null;

export async function sendDiffEmail(
  to: string,
  brandName: string,
  domain: string,
  score: number,
  delta: ScanDelta,
  scanId: string,
): Promise<void> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://prominelle.com";
  const reportUrl = `${siteUrl}/report/${scanId}`;
  const html = buildDiffEmailHtml(brandName, domain, score, delta, reportUrl);

  const scoreLine = delta.scoreDelta >= 0
    ? `+${delta.scoreDelta}`
    : `${delta.scoreDelta}`;

  resend ??= new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: "Prominelle <hello@prominelle.com>",
    to,
    subject: `${brandName}: ${scoreLine} points this week`,
    html,
  });
}

export function buildDiffEmailHtml(
  brandName: string,
  domain: string,
  score: number,
  delta: ScanDelta,
  reportUrl: string,
): string {
  const scoreLine = delta.scoreDelta >= 0
    ? `+${delta.scoreDelta} points`
    : `${delta.scoreDelta} points`;

  const lostSources = delta.sourceDelta
    .filter(s => s.status === "lost")
    .slice(0, 5);

  const newSources = delta.sourceDelta
    .filter(s => s.status === "new")
    .slice(0, 5);

  const lostHtml = lostSources.length > 0
    ? lostSources
        .map(s => `<li style="color:#ef4444;margin:4px 0">${s.domain} (was cited ${s.previousCitationCount}x)</li>`)
        .join("")
    : '<li style="color:#6b7280">None — good news.</li>';

  const newHtml = newSources.length > 0
    ? newSources
        .map(s => `<li style="color:#10b981;margin:4px 0">${s.domain} (${s.citationCount} citations)</li>`)
        .join("")
    : '<li style="color:#6b7280">No new sources this week.</li>';

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a;background:#0a0a0a">
  <div style="background:#111;border:1px solid #222;border-radius:12px;padding:32px">
    <p style="color:#888;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 16px">
      Prominelle Weekly Report
    </p>

    <h1 style="font-size:20px;margin:0 0 4px;color:#fff">${brandName}</h1>
    <p style="color:#666;font-size:13px;margin:0 0 24px">${domain}</p>

    <div style="display:flex;gap:24px;margin-bottom:24px">
      <div>
        <p style="color:#888;font-size:11px;text-transform:uppercase;margin:0">Score</p>
        <p style="font-size:28px;font-weight:700;margin:4px 0 0;color:#fff">${score}</p>
      </div>
      <div>
        <p style="color:#888;font-size:11px;text-transform:uppercase;margin:0">Change</p>
        <p style="font-size:28px;font-weight:700;margin:4px 0 0;color:${delta.scoreDelta >= 0 ? "#10b981" : "#ef4444"}">${scoreLine}</p>
      </div>
    </div>

    <h2 style="font-size:14px;color:#ef4444;margin:24px 0 8px">Lost Sources</h2>
    <ul style="padding-left:20px;margin:0">${lostHtml}</ul>

    <h2 style="font-size:14px;color:#10b981;margin:24px 0 8px">New Sources</h2>
    <ul style="padding-left:20px;margin:0">${newHtml}</ul>

    <div style="margin-top:32px">
      <a href="${reportUrl}" style="display:inline-block;background:#fff;color:#000;text-decoration:none;padding:10px 24px;border-radius:8px;font-size:14px;font-weight:600">Open your dashboard</a>
    </div>

    <p style="color:#444;font-size:12px;margin:24px 0 0">
      ${delta.summary.new + delta.summary.increased + delta.summary.decreased + delta.summary.lost} sources changed this week.
      ${delta.summary.lost} lost — ${delta.summary.lost > 0 ? "check these first." : "nothing dropped."}
    </p>
  </div>

  <p style="color:#444;font-size:11px;text-align:center;margin:16px 0 0">
    Prominelle by ReachFlow · You're receiving this because you have weekly tracking enabled.
  </p>
</body>
</html>`.trim();
}
