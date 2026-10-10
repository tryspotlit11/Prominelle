import LegalToc from "@/components/resources/LegalToc";

/* Reading layout for the legal pages. Presentation only — every word of
   the documents lives in the page files and is passed through unchanged.

   One reading column held to a comfortable measure (~46rem, about 70
   characters of body text), with the table of contents beside it on wide
   screens and above it on phones. No reveal animation: a legal page should
   be readable the moment the HTML lands, before any JavaScript. */

export function LegalLayout({
  updated,
  toc,
  children,
}: {
  updated: string;
  toc: { id: string; label: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
      <aside className="self-start rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-5 lg:self-stretch lg:rounded-none lg:border-0 lg:border-r lg:border-white/[0.06] lg:bg-transparent lg:p-0 lg:pr-8 lg:pt-1">
        <LegalToc items={toc} />
      </aside>

      <div className="min-w-0 max-w-[46rem]">
        <p className="index-label flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          {updated}
        </p>
        <div className="mt-8 flex flex-col gap-14">{children}</div>
      </div>
    </div>
  );
}

export function LegalSection({
  id,
  n,
  title,
  lede,
  children,
}: {
  id: string;
  n: number;
  title: string;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-white/[0.06] pt-10"
    >
      <p className="index-label">
        <b>[{String(n).padStart(2, "0")}]</b>
      </p>
      <h2 id={`${id}-title`} className="mt-3 text-title-32 text-ink">
        {title}
      </h2>
      {lede && (
        <p className="mt-3 max-w-[62ch] text-body-17 text-ink-secondary">{lede}</p>
      )}
      {children && <div className="mt-7">{children}</div>}
    </section>
  );
}

/* The one paragraph on each page that can catch somebody out. */
export function LegalCallout({
  id,
  label,
  statement,
  children,
}: {
  id: string;
  label: string;
  statement: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="surface-premium scroll-mt-28 rounded-[20px] p-6 sm:p-8"
    >
      <h2 id={`${id}-title`} className="eyebrow flex items-center gap-2">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3l9 16H3z" />
          <path d="M12 10v4M12 17v.5" />
        </svg>
        {label}
      </h2>
      <p className="mt-4 text-title-20 text-ink">{statement}</p>
      <p className="mt-3 max-w-[64ch] text-body-15 text-ink-secondary">{children}</p>
    </section>
  );
}

export function MailButton({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}`}
      className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-white/[0.03] py-2 pl-3 pr-4 text-body-15 text-ink transition-colors duration-200 hover:border-white/[0.18] hover:bg-white/[0.06]"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/[0.12] text-accent">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3.5 7l8.5 6 8.5-6" />
        </svg>
      </span>
      {email}
    </a>
  );
}
