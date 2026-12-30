"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnswerDots, ToolLogo } from "./parts";

export type InstantTopic = {
  slug: string;
  name: string;
  question: string;
  answers: number;
  asked: string;
  tools: { name: string; domain: string; runs: number }[];
  sites: { domain: string; url: string; runs: number }[];
};

const key = (s: string) => s.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\.[a-z]{2,}(\/.*)?$/, "").replace(/[^a-z0-9]/g, "");

/* A real result with no account and no wait: pick a category, type a product,
   see how many of our saved ChatGPT answers name it. Nothing is asked live,
   and the text says so. */
export default function InstantCheck({ topics }: { topics: InstantTopic[] }) {
  const [slug, setSlug] = useState(topics[0].slug);
  const [name, setName] = useState("");
  const t = topics.find((x) => x.slug === slug) ?? topics[0];

  const hit = useMemo(() => {
    const k = key(name);
    if (k.length < 2) return null;
    const match = t.tools.find((x) => {
      const n = key(x.name);
      return n === k || key(x.domain) === k || (k.length > 3 && (n.startsWith(k) || k.startsWith(n)));
    });
    return { match };
  }, [name, t]);

  return (
    <div className="surface-premium rounded-[20px] p-6 text-left sm:p-9">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="instant-topic" className="text-body-13 text-ink-muted">Your category</label>
          <select
            id="instant-topic"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-2 h-12 w-full cursor-pointer rounded-[12px] border border-white/[0.13] bg-surface px-3.5 text-[16px] text-ink outline-none hover:border-white/20 focus:border-white/40"
          >
            {topics.map((x) => <option key={x.slug} value={x.slug} className="bg-surface text-ink">{x.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="instant-name" className="text-body-13 text-ink-muted">Your product or website</label>
          <input
            id="instant-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="yourproduct.com"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={80}
            className="mt-2 h-12 w-full rounded-[12px] border border-white/[0.13] bg-surface px-3.5 text-[16px] text-ink outline-none placeholder:text-ink-faint hover:border-white/20 focus:border-white/40"
          />
        </div>
      </div>

      <p role="status" className="mt-7 text-title-24 text-ink">
        {hit
          ? hit.match
            ? `ChatGPT named ${hit.match.name} in ${hit.match.runs} of ${t.answers} answers.`
            : `Not named in any of ${t.answers} answers.`
          : `Who ChatGPT names for ${t.name.toLowerCase().replace(/\bai\b/g, "AI").replace(/\bcrm\b/g, "CRM").replace(/\bseo\b/g, "SEO")}`}
      </p>
      <p className="mt-1.5 text-body-15 text-ink-secondary">We asked “{t.question}”</p>

      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="text-body-13 text-ink-muted">Named most often</h3>
          <ul className="mt-2">
            {t.tools.slice(0, 5).map((x) => (
              <li key={x.name} className={`flex min-h-12 items-center gap-3 border-b border-white/[0.07] text-body-15 ${hit?.match?.name === x.name ? "text-accent" : "text-ink"}`}>
                <ToolLogo domain={x.domain} name={x.name} size={24} />
                <span className="min-w-0 flex-1 truncate">{x.name}</span>
                <AnswerDots runs={x.runs} of={t.answers} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-body-13 text-ink-muted">Pages behind the answers</h3>
          <ul className="mt-2">
            {t.sites.map((x) => (
              <li key={x.domain} className="border-b border-white/[0.07]">
                <a href={x.url} rel="nofollow noopener" target="_blank" className="flex min-h-12 items-center gap-3 text-body-15 text-ink-secondary hover:text-ink">
                  <ToolLogo domain={x.domain} name={x.domain} size={24} />
                  <span className="min-w-0 flex-1 truncate">{x.domain}</span>
                  <AnswerDots runs={x.runs} of={t.answers} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-6 text-body-13 text-ink-muted">
        Real ChatGPT answers we saved up to {t.asked}, United States. Not asked live.{" "}
        <Link href={`/shortlists/${t.slug}`} className="underline decoration-white/25 underline-offset-4 hover:text-ink">Read all {t.answers} answers</Link>
      </p>
    </div>
  );
}
