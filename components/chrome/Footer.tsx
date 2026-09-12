import Wordmark from "@/components/chrome/Wordmark";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Run a scan", href: "/#checker" },
      { label: "Free tools", href: "/tools" },
      { label: "Sample report", href: "/report/demo" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "What we measure", href: "/#method" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Research", href: "/research" },
      { label: "About", href: "/about" },
      { label: "Pricing", href: "/pricing" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="plate-sunken border-t border-hairline">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Wordmark className="mb-3" />
            <p className="max-w-[34ch] text-body-15 text-ink-secondary">
              See which sources AI builds your category from — before your
              customers ask.
            </p>
            <p className="label-mono mt-5 text-ink-faint">
              part of the <span className="text-accent">ReachFlow</span>{" "}
              ecosystem
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="label-mono mb-4 text-ink-faint">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="text-body-15 text-ink-secondary transition-colors hover:text-ink"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <p className="label-mono text-ink-faint">© 2026 ReachRadar</p>
          <p className="label-mono text-ink-faint">
            ai visibility checker
          </p>
        </div>
      </div>
    </footer>
  );
}
