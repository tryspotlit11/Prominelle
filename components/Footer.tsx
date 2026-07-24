import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] py-12 text-center text-sm text-[var(--ink-muted)]">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex items-center justify-center gap-2 font-semibold text-[var(--ink-secondary)]">
          <Logo size={18} />
          ReachRadar
        </div>
        <p className="mt-2">See what AI says about your brand.</p>
        <p className="mt-4 text-xs">
          Part of the <span className="text-[var(--accent)]">ReachFlow</span> ecosystem.
        </p>
      </div>
    </footer>
  );
}
