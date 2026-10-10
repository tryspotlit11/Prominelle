"use client";

import { useState, type ReactNode } from "react";
import BrandLogo from "./BrandLogo";
import Favicon from "@/components/home/Favicon";
import { ExternalIcon } from "@/components/app/features/icons";
import { FOCUS } from "@/components/app/features/ui";
import { splitHighlight } from "@/lib/verdict";
import type { Brand } from "@/lib/report-metrics";
import type { AnswerBlock, SourceChip } from "@/lib/answer-blocks";

/* An AI answer, readable. A live ChatGPT answer is drawn the way ChatGPT
   drew it — headings, product cards with their picture, "Dupple +1"
   source chips, tables, lists and site links — from the blocks saved at
   scan time (lib/chatgpt-html.ts). Older answers have text only and fall
   back to lists and paragraphs. Either way every brand is a chip with its
   logo: yours in the spot colour, rivals neutral. */

type Line =
  | { t: "p"; text: string }
  | { t: "li"; text: string }
  | { t: "num"; n: number; text: string }
  | { t: "head"; text: string };

function toLines(text: string): Line[] {
  const out: Line[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const num = line.match(/^(\d{1,2})[.)]\s+(.*)$/);
    if (num) out.push({ t: "num", n: Number(num[1]), text: num[2] });
    else if (/^[•\-*]\s+/.test(line)) out.push({ t: "li", text: line.replace(/^[•\-*]\s+/, "") });
    else if (line.length < 70 && /:$/.test(line)) out.push({ t: "head", text: line.replace(/:$/, "") });
    else out.push({ t: "p", text: line });
  }
  return out;
}

export default function AnswerBody({
  text,
  blocks,
  names,
  brands,
  you,
}: {
  text: string;
  /** ChatGPT's own layout, when the scan captured it */
  blocks?: AnswerBlock[];
  /** Brands named in this answer (highlighted). */
  names: string[];
  brands: Map<string, Brand>;
  you: Brand;
}) {
  if (!text && !blocks?.length) return <p className="text-body-13 text-ink-muted">This answer was not saved.</p>;
  const all = names.length ? names : [you.name];
  const byLower = new Map(all.map((n) => [n.toLowerCase(), n]));

  const inline = (s: string, key: string): ReactNode =>
    splitHighlight(s, all).map((seg, i) => {
      if (!seg.hit) return <span key={`${key}-${i}`}>{seg.t}</span>;
      const name = byLower.get(seg.t.toLowerCase()) ?? seg.t;
      const isYou = name.toLowerCase() === you.name.toLowerCase();
      const b = isYou ? you : brands.get(name);
      return (
        <mark
          key={`${key}-${i}`}
          className={`mx-px inline-flex items-center gap-1 rounded-[6px] px-1 py-px align-[-2px] font-[550] text-ink ${
            isYou ? "bg-spot/20 ring-1 ring-spot/35" : "bg-white/[0.08] ring-1 ring-white/[0.14]"
          }`}
        >
          <BrandLogo name={name} domain={b?.domain ?? null} size={14} you={isYou} />
          {seg.t}
        </mark>
      );
    });

  if (blocks?.length) {
    return (
      <div className="flex min-w-0 flex-col gap-3.5 text-body-15 leading-7 text-ink-secondary [overflow-wrap:anywhere]">
        <Blocks blocks={blocks} inline={inline} prefix="b" />
      </div>
    );
  }

  const lines = toLines(text);
  const out: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const b = lines[i];
    if (b.t === "num" || b.t === "li") {
      /* Gather a run of list items into one list. */
      const items: Line[] = [];
      while (i < lines.length && lines[i].t === b.t) items.push(lines[i++]);
      i--;
      out.push(
        b.t === "num" ? (
          <ol key={`l${i}`} className="flex flex-col gap-2.5">
            {items.map((it, j) => (
              <li key={j} className="flex gap-3">
                <span className="numeric mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-[600] text-ink-secondary">
                  {(it as { n: number }).n}
                </span>
                <span className="min-w-0 flex-1">{inline(it.text, `n${i}-${j}`)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <ul key={`l${i}`} className="flex flex-col gap-1.5 pl-1">
            {items.map((it, j) => (
              <li key={j} className="flex gap-2.5">
                <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-ink-muted" />
                <span className="min-w-0 flex-1">{inline(it.text, `b${i}-${j}`)}</span>
              </li>
            ))}
          </ul>
        ),
      );
    } else if (b.t === "head") {
      out.push(
        <p key={`h${i}`} className="pt-1 text-body-15 font-[550] text-ink">
          {inline(b.text, `h${i}`)}
        </p>,
      );
    } else {
      out.push(<p key={`p${i}`}>{inline(b.text, `p${i}`)}</p>);
    }
  }

  return <div className="flex min-w-0 flex-col gap-3.5 text-body-15 leading-7 text-ink-secondary [overflow-wrap:anywhere]">{out}</div>;
}

/* ── ChatGPT layout ─────────────────────────────────────────────── */

function Blocks({
  blocks,
  inline,
  prefix,
}: {
  blocks: AnswerBlock[];
  inline: (s: string, key: string) => ReactNode;
  prefix: string;
}) {
  return (
    <>
      {blocks.map((b, i) => {
        const k = `${prefix}${i}`;
        switch (b.t) {
          case "h":
            return b.level === 1 ? (
              <h3 key={k} className="text-[19px] font-[600] leading-7 text-ink">{inline(b.text, k)}</h3>
            ) : (
              <h4 key={k} className={`${b.level === 2 ? "pt-2 text-[16px]" : "text-body-15"} font-[600] leading-7 text-ink`}>
                {inline(b.text, k)}
              </h4>
            );
          case "p":
            return (
              <p key={k}>
                {inline(b.text, k)}
                {b.chips?.map((c, j) => <Chip key={`${k}c${j}`} chip={c} />)}
              </p>
            );
          case "tag":
            return (
              <span key={k} className="w-fit rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[12px] font-[550] leading-5 text-ink ring-1 ring-white/[0.1]">
                {b.text}
              </span>
            );
          case "chips":
            return (
              <p key={k} className="-mt-1 flex flex-wrap gap-1">
                {b.chips.map((c, j) => <Chip key={`${k}c${j}`} chip={c} />)}
              </p>
            );
          case "list":
            return b.ordered ? (
              <ol key={k} className="flex flex-col gap-2">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="numeric mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-[600] text-ink-secondary">{j + 1}</span>
                    <span className="min-w-0 flex-1">{inline(item, `${k}-${j}`)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={k} className="flex flex-col gap-1.5 pl-1">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-2.5">
                    <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-ink-muted" />
                    <span className="min-w-0 flex-1">{inline(item, `${k}-${j}`)}</span>
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={k} className="overflow-x-auto rounded-[12px] border border-white/[0.08]">
                <table className="w-full min-w-[28rem] border-collapse text-left text-body-13 leading-5">
                  {b.head.length > 0 && (
                    <thead>
                      <tr className="bg-white/[0.03]">
                        {b.head.map((h, j) => (
                          <th key={j} scope="col" className="px-3 py-2 font-[600] text-ink">{h}</th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r} className="border-t border-white/[0.06]">
                        {row.map((cell, j) => (
                          <td key={j} className={`px-3 py-2 align-top ${j === 0 ? "text-ink" : ""}`}>{inline(cell, `${k}-${r}-${j}`)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "img":
            return <AnswerImg key={k} src={b.src} alt={b.alt} className="max-h-56 w-auto max-w-full rounded-[12px]" />;
          case "link":
            return (
              <a
                key={k}
                href={b.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={`inline-flex w-fit items-center gap-1 text-body-13 font-[500] text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white/60 ${FOCUS}`}
              >
                {b.text}
                <ExternalIcon size={12} className="text-ink-faint" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            );
          case "card":
            return (
              <div key={k} className="flex gap-4 border-t border-white/[0.06] pt-4 first:border-t-0 first:pt-0">
                {b.img && (
                  <AnswerImg
                    src={b.img.src}
                    alt={b.img.alt}
                    className="h-[72px] w-[72px] shrink-0 rounded-[12px] bg-white/[0.04] object-cover ring-1 ring-white/[0.08] sm:h-[88px] sm:w-[88px]"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <h4 className="text-[16px] font-[600] leading-7 text-ink">{inline(b.title, `${k}t`)}</h4>
                  <Blocks blocks={b.blocks} inline={inline} prefix={`${k}-`} />
                </div>
              </div>
            );
        }
      })}
    </>
  );
}

/* "Dupple +1": the site ChatGPT cited, with its real icon */
function Chip({ chip }: { chip: SourceChip }) {
  return (
    <span
      title={chip.domain}
      className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-white/[0.07] px-1.5 py-px align-[1px] text-[11px] font-[500] leading-[18px] text-ink-secondary"
    >
      <Favicon domain={chip.domain} size={12} className="!rounded-full !p-0" />
      {chip.name}
      {chip.more > 0 && <span className="text-ink-muted">+{chip.more}</span>}
    </span>
  );
}

/* ChatGPT's pictures live on its own image host. If one has expired or
   fails, it simply disappears — never a broken-image icon. */
function AnswerImg({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
