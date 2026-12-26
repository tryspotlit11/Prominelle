import Link from "next/link";
import Inline from "@/components/docs/Inline";
import SiteIcon from "@/components/site/SiteIcon";
import Fragment from "@/components/docs/Fragment";
import type { Block } from "@/lib/docs/types";

/* One renderer for every content block in /docs and /guides. Calm, reading-
   first styling: 17px body, generous rhythm, real product illustrations
   instead of screenshots. */



export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-6">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.t) {
    case "p":
      return (
        <p className="text-body-17 leading-[1.75] text-ink-secondary">
          <Inline text={b.text} />
        </p>
      );

    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="flex flex-col gap-2.5">
          {b.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-body-17 leading-[1.7] text-ink-secondary">
              {b.ordered ? (
                <span className="numeric mt-[3px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-[550] text-ink-secondary">
                  {i + 1}
                </span>
              ) : (
                <span aria-hidden className="mt-[12px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
              )}
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </Tag>
      );
    }

    case "steps":
      return (
        <ol className="relative flex flex-col">
          {b.items.map((s, i) => (
            <li key={i} className="relative flex gap-4 pb-7 last:pb-0">
              {i < b.items.length - 1 && (
                <span aria-hidden className="absolute bottom-0 left-[15px] top-9 w-px bg-white/[0.08]" />
              )}
              <span className="numeric relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-[#121212] text-body-13 font-[550] text-accent">
                {i + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-body-17 font-[550] text-ink">{s.title}</span>
                  {s.time && <span className="text-body-13 text-ink-muted">{s.time}</span>}
                </p>
                <p className="mt-1.5 text-body-15 leading-[1.7] text-ink-secondary">
                  <Inline text={s.body} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );

    case "callout": {
      const tone = {
        note: { ring: "border-white/[0.09] bg-white/[0.03]", icon: "text-ink-secondary", label: "Note" },
        tip: { ring: "border-accent/25 bg-accent/[0.06]", icon: "text-accent", label: "Tip" },
        warn: { ring: "border-[#e8836f]/25 bg-[#e8836f]/[0.06]", icon: "text-[#f0a493]", label: "Limit" },
      }[b.tone];
      return (
        <aside className={`flex gap-3.5 rounded-2xl border px-5 py-4 ${tone.ring}`} role="note">
          <span className={`mt-0.5 shrink-0 ${tone.icon}`} aria-hidden>
            {b.tone === "warn" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l9.5 17h-19L12 3z" />
                <path d="M12 10v4.5M12 17.5h.01" />
              </svg>
            ) : b.tone === "tip" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18h6M10 21h4" />
                <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 7.5h.01" />
              </svg>
            )}
          </span>
          <div className="min-w-0">
            <p className="text-body-15 font-[550] text-ink">{b.title ?? tone.label}</p>
            <p className="mt-1 text-body-15 leading-[1.7] text-ink-secondary">
              <Inline text={b.text} />
            </p>
          </div>
        </aside>
      );
    }

    case "table":
      return (
        <div
          className="overflow-x-auto rounded-2xl border border-white/[0.07]"
          role="region"
          aria-label={b.head.join(", ")}
          tabIndex={0}
        >
          <table className="w-full min-w-[30rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.03]">
                {b.head.map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-body-13 font-[500] text-ink-secondary">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i} className="border-b border-white/[0.05] last:border-0">
                  {row.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row" className="px-4 py-3 align-top text-body-15 font-[500] text-ink">
                        <Inline text={cell} />
                      </th>
                    ) : (
                      <td key={j} className="px-4 py-3 align-top text-body-15 leading-[1.6] text-ink-secondary">
                        <Inline text={cell} />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "cards":
      return (
        /* 1px gaps over a hairline-coloured ground draw every inner border */
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2">
          {b.items.map((c, i) => {
            const inner = (
              <>
                <p className="flex items-center gap-2.5 text-body-17 font-[550] text-ink">
                  {c.icon && <SiteIcon name={c.icon} size={18} className="text-accent" />}
                  {c.title}
                  {c.href && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden>
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  )}
                </p>
                <p className="mt-2 text-body-15 leading-[1.65] text-ink-secondary">
                  <Inline text={c.text} />
                  {c.outcome && (
                    <>
                      {" "}
                      <span className="text-ink-muted">
                        Outcome: <Inline text={c.outcome} />
                      </span>
                    </>
                  )}
                </p>
              </>
            );
            /* an odd last card spans both columns so no empty cell shows */
            const cls = `group block bg-bg p-5 sm:p-6 ${
              b.items.length % 2 === 1 && i === b.items.length - 1 ? "sm:col-span-2" : ""
            }`;
            return c.href ? (
              <Link key={i} href={c.href} className={`${cls} transition-colors hover:bg-[#101010]`}>
                {inner}
              </Link>
            ) : (
              <div key={i} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>
      );

    case "qa":
      return (
        <div className="flex flex-col gap-2">
          {b.items.map((item) => (
            <details
              key={item.q}
              className="faq-item group rounded-2xl border border-white/[0.06] transition-colors hover:border-white/[0.1] open:border-white/[0.1] open:bg-white/[0.025]"
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-5 rounded-2xl px-5 py-3.5 text-left">
                <span className="text-body-15 font-[500] text-ink">{item.q}</span>
                <span
                  aria-hidden
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-ink-muted transition-transform duration-200 group-open:rotate-45"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="px-5 pb-4 text-body-15 leading-[1.7] text-ink-secondary">
                <Inline text={item.a} />
              </p>
            </details>
          ))}
        </div>
      );

    case "image":
      return (
        <figure className="my-6">
          <img src={b.src} width={b.w} height={b.h} alt={b.alt} loading="lazy" className="h-auto w-full rounded-[20px] border border-white/[0.07]" />
          <figcaption className="mt-3 text-center text-body-13 text-ink-muted"><Inline text={b.caption} /></figcaption>
        </figure>
      );

    case "figure":
      return (
        <figure className="my-2">
          <div className="relative rounded-[20px] border border-white/[0.06] bg-[radial-gradient(70%_80%_at_50%_0%,rgb(214_227_255/0.045),transparent_70%)] p-3 sm:p-6">
            <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 rounded-[20px] opacity-60" />
            <div className="relative"><Fragment name={b.fragment} /></div>
          </div>
          <figcaption className="mt-3 text-center text-body-13 text-ink-muted">
            <Inline text={b.caption} />
          </figcaption>
        </figure>
      );

    case "kv":
      return (
        <dl className="overflow-hidden rounded-2xl border border-white/[0.07]">
          {b.rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-white/[0.05] px-5 py-3.5 last:border-0 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-body-13 font-[500] text-ink-muted">{k}</dt>
              <dd className="text-body-15 text-ink-secondary">
                <Inline text={v} />
              </dd>
            </div>
          ))}
        </dl>
      );
  }
}
