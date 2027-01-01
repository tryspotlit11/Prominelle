"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Wordmark from "@/components/chrome/Wordmark";
import AvatarMenu from "@/components/chrome/AvatarMenu";
import SiteIcon from "@/components/site/SiteIcon";
import { CTA, FOR_BUSINESS_NAV, FOR_ROLE_NAV, PRODUCT_MENU, RESOURCES_NAV, TOP_NAV, type NavItem } from "@/lib/site-data";
import { clearViewerHint, readViewerHint, saveViewerHint } from "@/lib/viewer-hint";

type Viewer = { isAuthenticated: boolean; profileName: string | null; email: string | null };
type MenuId = "product" | "for" | "resources";

/* Marketing pages are served static from the CDN, so the signed-in state
   can't be baked into their HTML. When the parent doesn't pass it (see
   Navbar.tsx), the first paint uses the hint the <head> script read
   (lib/viewer-hint.ts) and /api/me confirms it once per page view. Until
   React has read the hint ("resolved"), both versions of the auth slot are
   in the HTML and CSS shows the right one, so nothing flashes. */
function useViewer(known: boolean | undefined, name?: string | null, email?: string | null) {
  const [viewer, setViewer] = useState<Viewer>({
    isAuthenticated: Boolean(known),
    profileName: name ?? null,
    email: email ?? null,
  });
  const [resolved, setResolved] = useState(known !== undefined);

  /* before paint: take the hint, so React's first visible render matches */
  useLayoutEffect(() => {
    if (known !== undefined) {
      if (known) saveViewerHint({ name: name ?? null, email: email ?? null });
      return;
    }
    const hint = readViewerHint();
    if (hint) setViewer({ isAuthenticated: true, profileName: hint.name, email: hint.email });
    setResolved(true);
  }, [known, name, email]);

  useEffect(() => {
    if (known !== undefined) return;
    const ctrl = new AbortController();
    fetch("/api/me", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((v: Viewer | null) => {
        if (!v) return;
        if (v.isAuthenticated) {
          setViewer(v);
          saveViewerHint({ name: v.profileName, email: v.email });
        } else {
          setViewer({ isAuthenticated: false, profileName: null, email: null });
          clearViewerHint();
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [known]);

  return { ...viewer, resolved };
}

/* The header learned from five competitor sites (see the 1 Oct website
   teardown): a small bar, three quiet mega menus whose items carry a 3–6 word
   description, one featured card each, Sign in + one primary action.
   Menus open on hover (with intent delay), on click and from the keyboard;
   Escape closes and returns focus to the trigger. */
export default function NavbarClient({
  isAuthenticated: known,
  profileName: knownName,
  email: knownEmail,
  whitelabelName,
  whitelabelLogo,
}: {
  /** Omit to resolve on the client (keeps the page statically cacheable). */
  isAuthenticated?: boolean;
  profileName?: string | null;
  email?: string | null;
  whitelabelName?: string | null;
  whitelabelLogo?: string | null;
  /** Kept for call-site compatibility; the bar always floats now. */
  floating?: boolean;
}) {
  const { isAuthenticated, profileName, email, resolved } = useViewer(known, knownName, knownEmail);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<MenuId | null>(null);
  const [sheet, setSheet] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const triggers = useRef<Record<MenuId, HTMLButtonElement | null>>({ product: null, for: null, resources: null });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close everything after a client-side navigation */
  useEffect(() => {
    setOpen(null);
    setSheet(false);
  }, [pathname]);

  const close = useCallback((refocus?: MenuId) => {
    setOpen(null);
    if (refocus) triggers.current[refocus]?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) close(open);
      if (sheet) setSheet(false);
    };
    const onResize = () => window.innerWidth >= 900 && setSheet(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, sheet, close]);

  /* body scroll lock while the phone sheet is open */
  useEffect(() => {
    document.documentElement.style.overflow = sheet ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sheet]);

  const hoverOpen = (id: MenuId) => {
    window.clearTimeout(closeTimer.current);
    setOpen(id);
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 140);
  };

  const solid = scrolled || open !== null;
  const primaryHref = isAuthenticated ? "/app" : CTA.primaryHref;
  const primaryLabel = isAuthenticated ? "Dashboard" : CTA.primary;
  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(href + "/") ? "page" : undefined);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:inline-flex focus:min-h-10 focus:items-center focus:rounded-[10px] focus:bg-surface-raised focus:px-4 focus:text-body-13 focus:font-[550] focus:text-ink"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
        <div
          onMouseLeave={hoverClose}
          className={`relative mx-auto max-w-6xl rounded-2xl border transition-[background-color,border-color,box-shadow] duration-300 [backdrop-filter:saturate(1.6)_blur(18px)] ${
            solid
              ? "border-white/[0.09] bg-[#0c0c0c]/85 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.85)]"
              : "border-white/[0.05] bg-white/[0.015]"
          }`}
        >
          <nav aria-label="Main" className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-5">
            {whitelabelName ? (
              <span className="flex items-center gap-2.5">
                {whitelabelLogo && (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary customer logo host
                  <img src={whitelabelLogo} alt="" className="h-6 w-auto" />
                )}
                <span className="text-body-15 font-[600] tracking-tight text-ink">{whitelabelName}</span>
              </span>
            ) : (
              <Wordmark />
            )}

            {/* desktop centre */}
            <ul className="hidden items-center gap-1 min-[900px]:flex">
              {(
                [
                  ["product", "Product"],
                  ["for", "Who it's for"],
                  ["resources", "Resources"],
                ] as const
              ).map(([id, label]) => (
                <li key={id} onMouseEnter={() => hoverOpen(id)}>
                  <button
                    ref={(el) => {
                      triggers.current[id] = el;
                    }}
                    type="button"
                    aria-expanded={open === id}
                    aria-controls={`menu-${id}`}
                    onClick={() => setOpen((o) => (o === id ? null : id))}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-body-13 font-[500] transition-colors ${
                      open === id ? "bg-white/[0.07] text-ink" : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {label}
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                      className={`transition-transform duration-200 ${open === id ? "rotate-180" : ""}`}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                </li>
              ))}
              {TOP_NAV.map((l) => (
                <li key={l.href} onMouseEnter={() => setOpen(null)}>
                  <Link
                    href={l.href}
                    aria-current={isCurrent(l.href)}
                    className="inline-flex min-h-9 items-center rounded-lg px-3 text-body-13 font-[500] text-ink-secondary transition-colors hover:text-ink aria-[current=page]:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* desktop right — before React reads the hint, both slots render and CSS picks one */}
            {!resolved && (
              <div className="hidden items-center gap-2 min-[900px]:flex">
                <span aria-hidden className="auth-in viewer-initial flex h-10 w-10 items-center justify-center rounded-full border border-hairline-strong bg-surface text-body-13 font-[550] text-ink" />
                <Link href="/auth/sign-in" className="auth-out inline-flex min-h-9 items-center rounded-lg px-3 text-body-13 font-[500] text-ink-secondary transition-colors hover:text-ink">
                  Sign in
                </Link>
                <Link href="/app" className="auth-in btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-4 text-body-13 font-[500]">
                  Dashboard
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <Link href={CTA.primaryHref} className="auth-out btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-4 text-body-13 font-[500]">
                  {CTA.primary}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            )}
            <div className={`${resolved ? "min-[900px]:flex" : ""} hidden items-center gap-2`}>
              {isAuthenticated ? (
                <AvatarMenu name={profileName} email={email} />
              ) : (
                <Link
                  href="/auth/sign-in"
                  className="inline-flex min-h-9 items-center rounded-lg px-3 text-body-13 font-[500] text-ink-secondary transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
              )}
              <Link
                href={primaryHref}
                className="btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-4 text-body-13 font-[500]"
              >
                {primaryLabel}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>

            {/* phone */}
            <div className="flex items-center gap-2 min-[900px]:hidden">
              {resolved ? (
                <Link href={primaryHref} className="btn-primary flex min-h-9 items-center rounded-[10px] px-3.5 text-body-13 font-[500]">
                  {primaryLabel}
                </Link>
              ) : (
                <>
                  <Link href="/app" className="auth-in btn-primary flex min-h-9 items-center rounded-[10px] px-3.5 text-body-13 font-[500]">
                    Dashboard
                  </Link>
                  <Link href={CTA.primaryHref} className="auth-out btn-primary flex min-h-9 items-center rounded-[10px] px-3.5 text-body-13 font-[500]">
                    {CTA.primary}
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={() => setSheet(true)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-white/10 text-ink-secondary transition-colors hover:text-ink"
                aria-label="Open menu"
                aria-expanded={sheet}
                aria-controls="mobile-menu"
              >
                <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
            </div>
          </nav>

          {/* mega menus */}
          <MegaPanel
            id="product"
            open={open === "product"}
            onEnter={() => hoverOpen("product")}
            groups={[{ heading: "Product", items: PRODUCT_MENU }]}
            featured={<FeaturedReport />}
          />
          <MegaPanel
            id="for"
            open={open === "for"}
            onEnter={() => hoverOpen("for")}
            groups={[
              { heading: "By business", items: FOR_BUSINESS_NAV },
              { heading: "By role", items: FOR_ROLE_NAV },
            ]}
            featured={<FeaturedFor />}
          />
          <MegaPanel
            id="resources"
            open={open === "resources"}
            onEnter={() => hoverOpen("resources")}
            groups={[{ heading: "Learn and compare", items: RESOURCES_NAV }]}
            featured={<FeaturedScan />}
          />
        </div>
      </header>

      <MobileSheet open={sheet} onClose={() => setSheet(false)} isAuthenticated={isAuthenticated} />
    </>
  );
}

function MegaPanel({
  id,
  open,
  onEnter,
  groups,
  featured,
}: {
  id: MenuId;
  open: boolean;
  onEnter: () => void;
  /** one group = two columns of items; two groups = one column each */
  groups: { heading: string; items: NavItem[] }[];
  featured: React.ReactNode;
}) {
  return (
    <div
      id={`menu-${id}`}
      onMouseEnter={onEnter}
      inert={!open}
      className={`absolute inset-x-0 top-full hidden pt-2 transition-[opacity,transform] duration-200 min-[900px]:block ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
      }`}
    >
      <div className="mx-auto grid max-w-[54rem] grid-cols-[1fr_16rem] items-start gap-2 rounded-2xl border border-white/[0.1] bg-[#0d0d0d] p-2 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className={`p-3 ${groups.length > 1 ? "grid grid-cols-2 gap-x-2" : ""}`}>
          {groups.map((g) => (
          <div key={g.heading}>
          <p className="px-2 pb-2 text-[12px] font-[500] text-ink-muted">{g.heading}</p>
          <ul className={`grid gap-x-2 gap-y-0.5 ${groups.length > 1 ? "" : "grid-cols-2"}`}>
            {g.items.map((it) => (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className="group block rounded-lg px-2.5 py-2.5 transition-colors hover:bg-white/[0.045] focus-visible:bg-white/[0.045]"
                >
                  {/* text only, like Profound: title + one quiet line */}
                  <span className="block min-w-0">
                    <span className="flex items-center gap-2 text-body-15 font-[500] text-ink">
                      {it.label}
                      {it.badge && (
                        <span className="rounded-full bg-accent/15 px-1.5 py-px text-[10px] font-[550] text-accent">{it.badge}</span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-body-13 text-ink-muted group-hover:text-ink-secondary">{it.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          </div>
          ))}
        </div>
        {featured}
      </div>
    </div>
  );
}

/* Featured card in the Product menu: a mini slice of what the product shows. */
function FeaturedReport() {
  return (
    <Link
      href={CTA.secondaryHref}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-b from-accent/[0.12] to-transparent p-4"
    >
      <div>
        <p className="text-[12px] font-[500] text-accent">How it works</p>
        <p className="mt-1 text-body-15 font-[500] text-ink">Watch an AI answer get built</p>
      </div>
      <div className="mt-4 rounded-lg border border-white/[0.08] bg-black/30 p-3" aria-hidden>
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] text-ink-muted">Visibility score</span>
          <span className="numeric text-title-20 text-ink">48</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
          <div className="h-full w-[48%] rounded-full bg-accent" />
        </div>
        <div className="mt-3 space-y-1.5">
          {["g2.com", "pcmag.com", "zapier.com"].map((d) => (
            <div key={d} className="flex items-center justify-between text-[11px]">
              <span className="text-ink-secondary">{d}</span>
              <span className="rounded-full bg-white/[0.06] px-1.5 text-ink-muted">Missing</span>
            </div>
          ))}
        </div>
      </div>
      <span className="mt-3 inline-flex items-center gap-1 text-body-13 font-[500] text-ink group-hover:text-accent">
        See how it works <span aria-hidden>→</span>
      </span>
    </Link>
  );
}

/* Featured card in the "Who it's for" menu: the position in one line. */
function FeaturedFor() {
  return (
    <Link
      href="/for"
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-b from-accent/[0.12] to-transparent p-4"
    >
      <div>
        <p className="text-[12px] font-[500] text-accent">Made for one company</p>
        <p className="mt-1 text-body-15 font-[500] text-ink">For people growing their own brand online</p>
        <p className="mt-2 text-body-13 text-ink-muted">One list of fixes. No client dashboards.</p>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-body-13 font-[500] text-ink group-hover:text-accent">
        See who it fits <span aria-hidden>→</span>
      </span>
    </Link>
  );
}

/* Featured card in the Resources menu: the one action. */
function FeaturedScan() {
  return (
    <Link
      href={CTA.primaryHref}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-transparent p-4"
    >
      <div>
        <p className="text-[12px] font-[500] text-accent">Free scan</p>
        <p className="mt-1 text-body-15 font-[500] text-ink">See which pages AI trusts in your category</p>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/[0.1] bg-black/30 p-1.5 pl-3" aria-hidden>
        <SiteIcon name="radar" size={14} className="text-ink-faint" />
        <span className="flex-1 text-[12px] text-ink-faint">yourbrand.com</span>
        <span className="rounded-md bg-white px-2 py-1 text-[11px] font-[550] text-bg">Scan</span>
      </div>
      <span className="mt-3 inline-flex items-center gap-1 text-body-13 font-[500] text-ink group-hover:text-accent">
        Start a scan <span aria-hidden>→</span>
      </span>
    </Link>
  );
}

function MobileSheet({
  open,
  onClose,
  isAuthenticated,
}: {
  open: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) closeBtn.current?.focus();
  }, [open]);

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      className={`fixed inset-0 z-[60] flex flex-col bg-[#080808]/97 [backdrop-filter:blur(16px)] transition-opacity duration-200 min-[900px]:hidden ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <Wordmark />
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-white/10 text-ink-secondary"
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-8">
        {(
          [
            ["Product", PRODUCT_MENU],
            ["Who it's for", [...FOR_BUSINESS_NAV, ...FOR_ROLE_NAV]],
            ["Resources", RESOURCES_NAV],
          ] as const
        ).map(([label, items]) => (
          <details key={label} className="group border-b border-white/[0.07]" open={label === "Product"}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-title-20 text-ink">
              {label}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden className="text-ink-muted transition-transform group-open:rotate-180">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <ul className="pb-3">
              {items.map((it) => (
                <li key={it.href}>
                  <Link href={it.href} onClick={onClose} className="block rounded-xl py-2.5">
                    <span>
                      <span className="block text-body-15 font-[500] text-ink">{it.label}</span>
                      <span className="block text-body-13 text-ink-muted">{it.desc}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
        {TOP_NAV.map((l) => (
          <Link key={l.href} href={l.href} onClick={onClose} className="flex min-h-14 items-center border-b border-white/[0.07] text-title-20 text-ink">
            {l.label}
          </Link>
        ))}
        <div className="mt-6 grid gap-2">
          <Link href={isAuthenticated ? "/app" : CTA.primaryHref} onClick={onClose} className="btn-primary flex min-h-12 items-center justify-center rounded-[12px] text-body-15 font-[500]">
            {isAuthenticated ? "Dashboard" : CTA.primary}
          </Link>
          {!isAuthenticated && (
            <Link href="/auth/sign-in" onClick={onClose} className="btn-ghost flex min-h-12 items-center justify-center rounded-[12px] text-body-15 font-[500]">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
