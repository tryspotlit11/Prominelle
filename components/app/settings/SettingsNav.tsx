"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/app/shell/icons";
import { focusRing } from "@/components/app/shell/styles";

/* The settings sections, as a left list on desktop and a scrolling row of
   pills on a phone. Each section is its own URL, so a link lands on it. */
const SECTIONS: { href: string; label: string; icon: IconName }[] = [
  { href: "/app/settings", label: "Profile", icon: "user" },
  { href: "/app/settings/plan", label: "Plan & usage", icon: "layers" },
  { href: "/app/settings/brands", label: "Brands & emails", icon: "brands" },
  { href: "/app/settings/history", label: "Scan history", icon: "visibility" },
  { href: "/app/settings/connections", label: "Connections", icon: "sparkle" },
  { href: "/app/settings/security", label: "Security", icon: "lock" },
];

export default function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings" className="min-w-0 lg:sticky lg:top-10 lg:self-start">
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {SECTIONS.map((s) => {
          const on = pathname === s.href;
          return (
            <li key={s.href} className="shrink-0">
              <Link
                href={s.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-10 items-center gap-2.5 rounded-[10px] px-3 text-body-13 transition-colors duration-150 ${
                  on ? "bg-white/[0.07] font-[550] text-ink" : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink"
                } ${focusRing}`}
              >
                <Icon name={s.icon} size={16} className={on ? "text-ink" : "text-ink-muted"} />
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
