import Link from "next/link";
import { siteOrigin } from "@/lib/site-url";

export type Crumb = { label: string; href: string };

/* BreadcrumbList for search engines. The last crumb is the page itself. */
export function BreadcrumbSchema({ trail }: { trail: Crumb[] }) {
  const base = siteOrigin();
  const all = [{ label: "Home", href: "" }, ...trail];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${base}${c.href}` })),
        }),
      }}
    />
  );
}

/* The same trail, visible. */
export default function Breadcrumbs({ trail, className = "" }: { trail: Crumb[]; className?: string }) {
  return (
    <>
      <BreadcrumbSchema trail={trail} />
      <nav aria-label="Breadcrumb" className={`text-body-13 text-ink-muted ${className}`}>
        <ol className="flex flex-wrap items-center gap-x-2">
          {trail.map((c, i) => (
            <li key={c.href} className="flex items-center gap-x-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === trail.length - 1 ? (
                <span aria-current="page">{c.label}</span>
              ) : (
                <Link href={c.href} className="inline-flex min-h-8 items-center hover:text-ink">{c.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
