/* Small stroke icons shared by the pricing, about and contact pages. All are
   decorative (aria-hidden) — the text next to them carries the meaning. */

type P = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function CheckIcon({ size = 10, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="3.2" className={className}>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/* the accent check-in-a-disc used for every "included / live" line */
export function CheckDot({ className = "" }: { className?: string }) {
  return (
    <span
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent ${className}`}
    >
      <CheckIcon size={10} />
    </span>
  );
}

/* the hollow marker used for every "planned / not live" line */
export function PlannedDot({ className = "" }: { className?: string }) {
  return (
    <span
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-dashed border-white/25 ${className}`}
    >
      <span className="h-1 w-1 rounded-full bg-white/40" />
    </span>
  );
}

export function ArrowIcon({ size = 14, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="2.2" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function MailIcon({ size = 18, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.7" className={className}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7.5l8 5.5 8-5.5" />
    </svg>
  );
}

export function CopyIcon({ size = 15, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.8" className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
    </svg>
  );
}

export function LifebuoyIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9" />
    </svg>
  );
}

export function ShieldIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6L12 3z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </svg>
  );
}

export function SparkIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </svg>
  );
}

export function LinkIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </svg>
  );
}

export function ClockIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function EyeIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function LayersIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5" />
    </svg>
  );
}

export function BadgeIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5" />
    </svg>
  );
}

export function UsersIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" />
      <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.5 5.2" />
    </svg>
  );
}

export function TargetIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function RocketIcon({ size = 20, className = "" }: P) {
  return (
    <svg {...base(size)} strokeWidth="1.6" className={className}>
      <path d="M14 4c3.5-.8 6 .1 6 .1s.9 2.5.1 6c-.8 3.6-4.2 6.8-7.1 8.4l-4.5-4.5C10.1 11.1 12.3 5.4 14 4z" />
      <path d="M8.5 14l-3 1-1.5 4 4-1.5 1-3M15.5 8.5h.01" />
    </svg>
  );
}

/* A soft rounded tile for a feature icon. */
export function IconTile({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        accent
          ? "bg-accent/15 text-accent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]"
          : "bg-white/[0.05] text-ink-secondary shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]"
      }`}
    >
      {children}
    </span>
  );
}
