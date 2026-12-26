/* Share of the pack's answers that name the brand, one point per scan.
   One scan draws a flat line (founder rule: always a graph). */
export default function TrendLine({ trend, width = 132, height = 36 }: { trend: { date: string; share: number }[]; width?: number; height?: number }) {
  const points = trend.length > 1 ? trend : [trend[0] ?? { date: "", share: 0 }, trend[0] ?? { date: "", share: 0 }];
  const x = (i: number) => 4 + (i * (width - 8)) / (points.length - 1);
  const y = (v: number) => height - 5 - (v / 100) * (height - 10);
  const line = points.map((p, i) => `${x(i)},${y(p.share)}`).join(" ");
  const last = points[points.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Named in ${last.share}% of answers in the latest scan`} className="shrink-0 text-spot">
      <polyline points={`4,${height - 1} ${line} ${width - 4},${height - 1}`} fill="currentColor" opacity="0.08" />
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(points.length - 1)} cy={y(last.share)} r="2.5" fill="currentColor" />
    </svg>
  );
}
