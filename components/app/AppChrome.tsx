"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Wordmark from "@/components/chrome/Wordmark";
import Favicon from "@/components/home/Favicon";
import type { ClientOption } from "@/components/app/ClientSwitcher";
import Sidebar from "@/components/app/shell/Sidebar";
import AskPanel from "@/components/app/agent/AskPanel";
import { Icon } from "@/components/app/shell/icons";
import { focusRing } from "@/components/app/shell/styles";

/* The signed-in shell.

   Desktop (lg+): a 264px sidebar that folds to a 72px icon rail (button
   or Ctrl/⌘+B, remembered in the rr_sidebar cookie).
   Below lg: a slim top bar with a menu button; the same sidebar opens as a
   modal drawer (focus moves in, Tab is trapped, Escape closes, focus goes
   back to the button, the page behind is inert and does not scroll).

   Nothing here animates: the drawer appears and disappears instantly. */

type RestoreFocus = "button" | "main";

export default function AppChrome({
  email,
  fullName,
  avatarUrl,
  clients,
  activeClientId,
  initialCollapsed = false,
  activePath,
  children,
}: {
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
  clients?: ClientOption[];
  activeClientId?: string | null;
  /** Desktop sidebar folded to an icon rail (rr_sidebar cookie, read on the server so there is no flash). */
  initialCollapsed?: boolean;
  /** Light the nav as if on this path (the homepage sample at /demo shows Overview). */
  activePath?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  const toggleSidebar = useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      document.cookie = `rr_sidebar=${next ? "collapsed" : "open"};path=/;max-age=31536000;samesite=lax`;
      return next;
    });
  }, []);

  /* Ctrl/⌘ + B folds the sidebar, as in most work tools. */
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "b" || e.shiftKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      e.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  const drawerId = useId();

  const brandList = clients ?? [];
  const activeBrand = brandList.find((c) => c.id === activeClientId) ?? null;

  const restoreRef = useRef<RestoreFocus | null>(null);

  const closeDrawer = useCallback((restore: RestoreFocus = "button") => {
    restoreRef.current = restore;
    setDrawerOpen(false);
  }, []);

  /* The page wrapper is inert while the drawer is open, so focus can only
     move back once the closed state has been committed to the DOM. */
  useEffect(() => {
    if (drawerOpen || !restoreRef.current) return;
    const target = restoreRef.current;
    restoreRef.current = null;
    if (target === "button") menuButtonRef.current?.focus();
    else mainRef.current?.focus({ preventScroll: true });
  }, [drawerOpen]);

  /* While open: focus the close button, lock page scroll, and close if the
     viewport grows to the desktop layout. */
  useEffect(() => {
    if (!drawerOpen) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (wide.matches) setDrawerOpen(false);
    };
    wide.addEventListener("change", onChange);

    return () => {
      root.style.overflow = previousOverflow;
      wide.removeEventListener("change", onChange);
    };
  }, [drawerOpen]);

  /* Any route change (back/forward included) closes the drawer and puts
     focus on the new page. */
  const openRef = useRef(drawerOpen);
  useEffect(() => {
    openRef.current = drawerOpen;
  }, [drawerOpen]);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (openRef.current) closeDrawer("main");
  }, [pathname, closeDrawer]);

  const onDrawerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDrawer("button");
      return;
    }
    if (e.key !== "Tab" || !drawerRef.current) return;

    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]',
      ),
    ).filter((el) => el.tabIndex >= 0);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeEl = document.activeElement;

    if (e.shiftKey && (activeEl === first || !drawerRef.current.contains(activeEl))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (activeEl === last || !drawerRef.current.contains(activeEl))) {
      e.preventDefault();
      first.focus();
    }
  };

  const sidebarProps = {
    email,
    fullName,
    avatarUrl,
    clients: brandList,
    activeClientId: activeClientId ?? null,
    activePath,
  };

  return (
    <div className="min-h-screen bg-bg">
      <div inert={drawerOpen}>
        <a
          href="#main"
          className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:inline-flex focus:min-h-10 focus:items-center focus:rounded-[10px] focus:bg-surface-raised focus:px-4 focus:text-body-13 focus:font-[550] focus:text-ink ${focusRing}`}
        >
          Skip to content
        </a>

        {/* ── Mobile top bar ─────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-white/[0.06] bg-bg px-2 sm:px-4 lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? drawerId : undefined}
            onClick={() => setDrawerOpen(true)}
            className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink ${focusRing}`}
          >
            <Icon name="menu" size={20} />
          </button>
          <Wordmark className={`min-h-10 rounded-md ${focusRing}`} />
          {activeBrand && (
            <p className="ml-auto flex min-w-0 items-center gap-2 pl-2 pr-1 text-body-13 text-ink-secondary">
              <Favicon domain={activeBrand.domain} size={16} />
              <span className="sr-only">Brand: </span>
              <span className="truncate">
                {activeBrand.displayName || activeBrand.brandName || activeBrand.domain}
              </span>
            </p>
          )}
        </header>

        <div
          className={`lg:grid lg:transition-[grid-template-columns] lg:duration-200 lg:ease-out ${
            collapsed ? "lg:grid-cols-[72px_minmax(0,1fr)]" : "lg:grid-cols-[264px_minmax(0,1fr)]"
          }`}
        >
          {/* ── Desktop sidebar ──────────────────────────────────────── */}
          <header className="hidden min-w-0 border-r border-white/[0.06] lg:block">
            <div className="sticky top-0 h-screen">
              <Sidebar {...sidebarProps} compact={collapsed} onToggle={toggleSidebar} />
            </div>
          </header>

          {/* ── Page ─────────────────────────────────────────────────── */}
          <main
            id="main"
            ref={mainRef}
            tabIndex={-1}
            className="min-w-0 px-4 pb-24 pt-6 outline-none focus:shadow-none! sm:px-6 lg:px-10 lg:pt-10"
          >
            <div className="mx-auto w-full max-w-[1180px]">{children}</div>
          </main>
        </div>
      </div>

      {/* the signed-in app only: the public sample passes activePath */}
      {!activePath && brandList.length > 0 && <AskPanel brandKey={activeClientId ?? null} />}

      {/* ── Mobile drawer ────────────────────────────────────────────── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/70"
            onClick={() => closeDrawer("button")}
          />
          <div
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={onDrawerKeyDown}
            className="absolute inset-y-0 left-0 flex w-[min(19rem,86vw)] flex-col border-r border-white/[0.08] bg-bg"
          >
            <Sidebar
              {...sidebarProps}
              onNavigate={() => closeDrawer("main")}
              closeButton={
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={() => closeDrawer("button")}
                  className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-secondary transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink ${focusRing}`}
                >
                  <Icon name="close" size={20} />
                </button>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
