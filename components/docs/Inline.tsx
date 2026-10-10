import Link from "next/link";
import type { ReactNode } from "react";

/* Renders the tiny inline syntax used in lib/docs and lib/guides content:
   **bold**, `code` and [label](href). Everything else is plain text — no
   HTML is ever injected, so content can't break the page. */
const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

export default function Inline({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => renderPart(part, i))}
    </>
  );
}

function renderPart(part: string, key: number): ReactNode {
  if (part.startsWith("**") && part.endsWith("**")) {
    return (
      <strong key={key} className="font-[550] text-ink">
        {part.slice(2, -2)}
      </strong>
    );
  }
  if (part.startsWith("`") && part.endsWith("`")) {
    return (
      <code
        key={key}
        className="rounded-md border border-white/[0.07] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.86em] text-ink"
      >
        {part.slice(1, -1)}
      </code>
    );
  }
  const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
  if (link) {
    const [, label, href] = link;
    const cls =
      "font-[500] text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent";
    if (/^https?:\/\//.test(href)) {
      return (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      );
    }
    return (
      <Link key={key} href={href} className={cls}>
        {label}
      </Link>
    );
  }
  return part;
}

/* plain text for search and reading time */
export function stripInline(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");
}
