"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Favicon from "@/components/home/Favicon";
import { Icon } from "@/components/app/shell/icons";
import { useMenu } from "@/components/app/shell/useMenu";
import { focusRing, focusRingInset } from "@/components/app/shell/styles";

export interface ClientOption {
  id: string;
  domain: string;
  displayName: string | null;
  brandName: string | null;
}

function nameOf(c: ClientOption) {
  return c.displayName || c.brandName || c.domain;
}

const itemClass = `flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-body-13 text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink focus:bg-white/[0.06] focus:text-ink ${focusRingInset}`;

/* The active brand, always visible at the top of the sidebar. Every page in
   the app reads this choice (via the rr_active_client cookie), so it has to
   answer "whose data am I looking at?" at a glance: favicon, name, domain. */
export default function ClientSwitcher({
  clients,
  activeId,
  onSelect,
  compact = false,
}: {
  clients: ClientOption[];
  activeId: string | null;
  /** Icon rail: only the logo shows; the menu opens wider than the rail. */
  compact?: boolean;
  /** Called after a brand is chosen or "Manage brands" is followed (the mobile drawer closes on it). */
  onSelect?: () => void;
}) {
  const router = useRouter();
  const menu = useMenu();

  /* No brands yet: every scan creates one, so the first step is a scan. */
  if (clients.length === 0) {
    return (
      <Link
        href="/scan"
        aria-label={compact ? "Scan your first brand" : undefined}
        className={`flex min-h-12 ${compact ? "justify-center px-0" : ""} items-center gap-2.5 rounded-xl border border-dashed border-white/[0.12] px-3 py-2 text-body-13 text-ink-secondary transition-colors duration-150 hover:border-white/[0.2] hover:text-ink ${focusRing}`}
      >
        <Icon name="plus" size={16} className="text-ink-muted" />
        {!compact && "Scan your first brand"}
      </Link>
    );
  }

  const active = clients.find((c) => c.id === activeId) ?? null;
  const label = active ? nameOf(active) : "All brands";

  function select(clientId: string | null) {
    if (clientId) {
      document.cookie = `rr_active_client=${clientId};path=/;max-age=31536000;samesite=lax`;
    } else {
      document.cookie = "rr_active_client=;path=/;max-age=0";
    }
    menu.close(!onSelect);
    router.refresh();
    onSelect?.();
  }

  return (
    <div ref={menu.rootRef} className="relative">
      <button
        {...menu.buttonProps}
        title={compact ? label : undefined}
        className={`flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] py-2 ${compact ? "justify-center px-0" : "px-2.5"} text-left transition-colors duration-150 hover:border-white/[0.12] hover:bg-white/[0.045] ${focusRing}`}
      >
        {active ? (
          <Favicon domain={active.domain} size={24} />
        ) : (
          <span
            aria-hidden
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-white/[0.07] text-ink-secondary"
          >
            <Icon name="layers" size={14} />
          </span>
        )}
        <span className={compact ? "sr-only" : "min-w-0 flex-1"}>
          <span className="sr-only">Switch brand. Current: </span>
          <span className="block truncate text-body-13 font-[550] text-ink">
            {label}
          </span>
          <span className="block truncate text-[12px] leading-4 text-ink-muted">
            {active
              ? active.domain
              : `${clients.length} brand${clients.length === 1 ? "" : "s"}`}
          </span>
        </span>
        {!compact && <Icon name="chevronsUpDown" size={16} className="text-ink-muted" />}
      </button>

      {menu.open && (
        <div
          {...menu.menuProps}
          className={`absolute top-full z-40 mt-1.5 max-h-[min(22rem,60vh)] overflow-y-auto rounded-xl border border-white/[0.1] bg-surface-raised p-1 shadow-float ${compact ? "left-0 w-64" : "inset-x-0"}`}
        >
          <button
            type="button"
            role="menuitemradio"
            aria-checked={!active}
            tabIndex={-1}
            onClick={() => select(null)}
            className={itemClass}
          >
            <span
              aria-hidden
              className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] bg-white/[0.07]"
            >
              <Icon name="layers" size={12} />
            </span>
            <span className="min-w-0 flex-1 truncate text-ink">All brands</span>
            {!active && <Icon name="check" size={16} className="text-accent" />}
          </button>

          {clients.map((c) => {
            const checked = c.id === active?.id;
            return (
              <button
                key={c.id}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => select(c.id)}
                className={itemClass}
              >
                <Favicon domain={c.domain} size={18} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ink">{nameOf(c)}</span>
                  <span className="block truncate text-[12px] leading-4 text-ink-muted">
                    {c.domain}
                  </span>
                </span>
                {checked && <Icon name="check" size={16} className="text-accent" />}
              </button>
            );
          })}

          <div role="separator" className="mx-1 my-1 h-px bg-white/[0.07]" />

          <Link
            href="/app/clients"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              menu.close(false);
              onSelect?.();
            }}
            className={itemClass}
          >
            <Icon name="brands" size={16} className="text-ink-muted" />
            Manage brands
          </Link>
        </div>
      )}
    </div>
  );
}
