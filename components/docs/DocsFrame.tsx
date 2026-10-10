"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Wordmark from "@/components/chrome/Wordmark";
import SiteIcon from "@/components/site/SiteIcon";
import DocsSearch, { useSearchShortcut } from "@/components/docs/DocsSearch";
import { CTA, type IconName } from "@/lib/site-data";
import type { SearchEntry } from "@/lib/docs/meta";

/* The docs chrome, modelled on Trakkr's /learn/docs and Profound's docs:
   a quiet sticky bar (Docs · Blog tabs, ⌘K search, one button), a left
   sidebar grouped by the app's own sections, and the page in the middle.
   On phones the sidebar becomes a drawer. No animation beyond hover. */

export type SidebarGroup = {
  label: string;
  items: { title: string; href: string; icon: IconName }[];
};

export default function DocsFrame({
  groups,
  index,
  children,
}: {
  groups: SidebarGroup[];
  index: SearchEntry[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  useSearchShortcut(openSearch);
  useEffect(() => {
    window.addEventListener("docs:search", openSearch);
    return () => window.removeEventListener("docs:search", openSearch);
  }, [openSearch]);

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawer]);

  const onGuides = pathname.startsWith("/blog");

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-[80] rounded-lg bg-white px-3 py-2 text-body-13 font-[550] text-bg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-bg/80 [backdrop-filter:saturate(1.5)_blur(16px)]">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open docs menu"
            aria-expanded={drawer}
            className="-ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-white/[0.06] hover:text-ink lg:hidden"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <Wordmark size="text-[16px]" />
          <span aria-hidden className="hidden h-5 w-px bg-white/10 sm:block" />
          <nav aria-label="Docs sections" className="hidden items-center gap-1 sm:flex">
            {[
              { label: "Docs", href: "/docs", on: !onGuides },
              { label: "Blog", href: "/blog", on: onGuides },
            ].map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-body-13 font-[500] transition-colors ${
                  t.on ? "bg-white/[0.07] text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="flex h-9 items-center gap-2.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 text-body-13 text-ink-muted transition-colors hover:border-white/[0.16] hover:text-ink-secondary sm:w-60"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span className="hidden sm:inline">Search docs…</span>
              <span className="sr-only sm:hidden">Search docs</span>
              <kbd className="ml-auto hidden rounded border border-white/10 px-1.5 font-mono text-[10px] text-ink-faint sm:block">
                Ctrl K
              </kbd>
            </button>
            <Link
              href="/app"
              className="hidden h-9 items-center rounded-lg px-3 text-body-13 font-[500] text-ink-secondary transition-colors hover:text-ink md:flex"
            >
              Open app
            </Link>
            <Link
              href={CTA.primaryHref}
              className="btn-primary flex h-9 items-center rounded-lg px-3.5 text-body-13 font-[500]"
            >
              {CTA.primary}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[90rem] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-white/[0.06] lg:block">
          <SidebarNav groups={groups} pathname={pathname} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>

      {/* phone / tablet drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close docs menu"
            onClick={() => setDrawer(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Docs menu"
            className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col border-r border-white/[0.08] bg-[#0d0d0d]"
          >
            <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4">
              <Wordmark size="text-[16px]" />
              <button
                type="button"
                autoFocus
                onClick={() => setDrawer(false)}
                aria-label="Close docs menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-white/[0.06]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex gap-1 border-b border-white/[0.07] p-3">
              <Link href="/docs" className={`flex-1 rounded-lg px-3 py-2 text-center text-body-13 font-[500] ${!onGuides ? "bg-white/[0.07] text-ink" : "text-ink-muted"}`}>
                Docs
              </Link>
              <Link href="/blog" className={`flex-1 rounded-lg px-3 py-2 text-center text-body-13 font-[500] ${onGuides ? "bg-white/[0.07] text-ink" : "text-ink-muted"}`}>
                Blog
              </Link>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <SidebarNav groups={groups} pathname={pathname} />
            </div>
          </div>
        </div>
      )}

      <DocsSearch index={index} open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

function SidebarNav({ groups, pathname }: { groups: SidebarGroup[]; pathname: string }) {
  return (
    <nav aria-label="Docs" className="flex flex-col gap-6 px-3 py-6">
      <ul>
        <NavLink href="/docs" title="Introduction" icon="docs" active={pathname === "/docs"} />
      </ul>
      {groups.map((g) => (
        <div key={g.label}>
          <p className="px-3 pb-1.5 text-[11px] font-[550] uppercase tracking-[0.06em] text-ink-faint">{g.label}</p>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => (
              <NavLink key={item.href} {...item} active={pathname === item.href} />
            ))}
          </ul>
        </div>
      ))}
      <div className="border-t border-white/[0.06] pt-5">
        <ul className="flex flex-col gap-0.5">
          <NavLink href="/blog" title="Blog" icon="guide" active={pathname.startsWith("/blog")} />
          <NavLink href="/changelog" title="Changelog" icon="changelog" active={false} />
          <NavLink href="/contact" title="Contact support" icon="agency" active={false} />
        </ul>
      </div>
    </nav>
  );
}

function NavLink({ href, title, icon, active }: { href: string; title: string; icon: IconName; active: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`relative flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-1.5 text-body-13 transition-colors duration-150 ${
          active ? "bg-white/[0.06] font-[500] text-ink" : "text-ink-muted hover:bg-white/[0.03] hover:text-ink"
        }`}
      >
        {active && <span aria-hidden className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-accent" />}
        <SiteIcon name={icon} size={15} className={active ? "text-accent" : "text-ink-faint"} />
        {title}
      </Link>
    </li>
  );
}
