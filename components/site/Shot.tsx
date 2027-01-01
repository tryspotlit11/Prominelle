import Image from "next/image";
import { SHOTS, phoneShot, type ShotName } from "@/lib/shots";

/* A real picture of the app (lib/shots.ts). Two looks:
     window  a whole screen in a thin frame, like the homepage's dashboard
     card    part of a screen, sitting in a feature card

   Below 640px the phone version of the same screen shows instead. The one
   that is hidden is never downloaded (lazy + display:none), except under
   `priority`, which is only for the first screen of a page. */
export default function Shot({
  name,
  look = "window",
  fade = false,
  priority = false,
  compact = false,
  sizes,
  className = "",
}: {
  name: ShotName;
  look?: "window" | "card";
  /** let the picture run out at the bottom instead of ending on an edge */
  fade?: boolean;
  priority?: boolean;
  /** the phone version at every width: for half-width cards, where a wide
      screen would shrink until nobody can read it */
  compact?: boolean;
  sizes?: string;
  className?: string;
}) {
  const s = SHOTS[name];
  const phone = phoneShot(name);
  const frame =
    look === "window"
      ? "overflow-hidden rounded-[14px] border border-white/[0.1] bg-bg shadow-[0_0_0_1px_rgb(0_0_0/0.6),0_40px_120px_-40px_rgb(0_0_0/0.95)]"
      : "overflow-hidden rounded-[14px] border border-white/[0.06] bg-bg";
  return (
    <div className={`relative ${frame} ${fade ? "shot-fade" : ""} ${className}`}>
      {!(compact && phone) && <Image
        src={`/images/app/${name}.webp`}
        alt={s.alt}
        width={s.w}
        height={s.h}
        sizes={sizes ?? (look === "window" ? "(min-width: 1200px) 1120px, 100vw" : "(min-width: 1024px) 560px, 100vw")}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={`h-auto w-full ${phone ? "hidden sm:block" : ""}`}
      />}
      {phone && (
        <Image
          src={`/images/app/${phone.file}.webp`}
          alt={s.alt}
          width={phone.w}
          height={phone.h}
          sizes={compact ? "(min-width: 768px) 480px, 100vw" : "100vw"}
          className={`h-auto w-full ${compact ? "" : "sm:hidden"}`}
        />
      )}
    </div>
  );
}

/** Half-width slot: the readable phone-size screen, running out at the bottom. */
export function ShotCard({ name, className = "" }: { name: ShotName; className?: string }) {
  return (
    <div className={`shot-fade mx-auto h-[440px] w-full max-w-[430px] overflow-hidden rounded-t-[16px] border border-b-0 border-white/[0.1] ${className}`}>
      <Shot name={name} compact look="card" className="!rounded-none !border-0" />
    </div>
  );
}

/** Said once on every page that shows the app. */
export function ShotNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-body-13 text-ink-faint ${className}`}>
      Real screens, real AI answers. We scanned Tally, a public brand, in January 2027. Tally is not our customer.
    </p>
  );
}
