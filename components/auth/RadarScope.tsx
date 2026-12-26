import Favicon from "@/components/home/Favicon";
import ProminelleMark from "@/components/chrome/ProminelleMark";

/* The auth page's one visual: a radar scope doing the product's job.
   The visitor's own site sits at the centre; a beam sweeps round, and the
   real sites AI answers are built from light up as the beam crosses them.

   Pure CSS (.scope-* in globals.css): the beam turns once every SWEEP
   seconds and each blip's pulse is delayed by its angle, so a blip lights
   exactly when the beam's edge passes it. No JS, no canvas, and under
   prefers-reduced-motion it becomes a still, fully lit scope. */

const SWEEP = 6;

/* Real, commonly cited review/editorial/community sites — the kind of
   pages the report lists. Angle in degrees clockwise from 12 o'clock;
   radius as a fraction of the scope's radius. */
const BLIPS = [
  { domain: "g2.com", angle: 28, r: 0.62 },
  { domain: "reddit.com", angle: 96, r: 0.8 },
  { domain: "capterra.com", angle: 148, r: 0.5 },
  { domain: "pcmag.com", angle: 212, r: 0.76 },
  { domain: "trustpilot.com", angle: 268, r: 0.56 },
  { domain: "techradar.com", angle: 322, r: 0.84 },
];

export default function RadarScope({ domain }: { domain?: string | null }) {
  return (
    <div
      aria-hidden
      className="scope relative aspect-square w-full"
      style={{ ["--sweep" as string]: `${SWEEP}s` }}
    >
      {/* rings + crosshair */}
      <div className="absolute inset-0 rounded-full border border-white/[0.08]" />
      <div className="absolute inset-[18%] rounded-full border border-white/[0.06]" />
      <div className="absolute inset-[36%] rounded-full border border-white/[0.05]" />
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/[0.05]" />
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/[0.05]" />

      {/* the beam */}
      <div className="scope-beam absolute inset-0 rounded-full" />

      {/* sources AI reads */}
      {BLIPS.map((b) => {
        const rad = (b.angle * Math.PI) / 180;
        const x = 50 + Math.sin(rad) * b.r * 50;
        const y = 50 - Math.cos(rad) * b.r * 50;
        return (
          <div
            key={b.domain}
            className="scope-blip absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animationDelay: `${(b.angle / 360) * SWEEP}s`,
            }}
          >
            <Favicon domain={b.domain} size={22} className="shadow-[0_0_0_4px_rgb(11_11_11/0.9)]" />
          </div>
        );
      })}

      {/* you */}
      <div className="absolute left-1/2 top-1/2 flex h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent/40 bg-[#111111] shadow-[0_0_60px_-10px_rgb(255_255_255/0.55)]">
        <span className="scope-core absolute inset-0 rounded-full" />
        {domain ? (
          <Favicon domain={domain} size={30} />
        ) : (
          <ProminelleMark className="h-7 w-7 text-ink" />
        )}
      </div>
    </div>
  );
}
