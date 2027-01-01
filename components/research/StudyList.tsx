import Link from "next/link";
import { ENGINE_STUDY as d, ENGINE_STUDY_PATH } from "@/lib/engine-study";
import { BENCH_PATH } from "@/lib/shortlists/benchmarks";
import { FIRST_PICK_PATH, firstPick } from "@/lib/shortlists/first-pick";
import { STUDY_PATH, study } from "@/lib/shortlists/study";
import { STATS_PATH } from "@/lib/visibility-stats";
import { WORKS_PATH } from "@/lib/what-works";

/* Every study on one list. A new study gets a line here, never a link in the
   footer or the header. */
export default function StudyList() {
  const first = firstPick();
  const picks = study();
  const rows = [
    { href: ENGINE_STUDY_PATH, title: "ChatGPT, Gemini and Google AI Mode compared", text: "Three apps, the same questions. They often name different brands.", num: `${d.brandSpread.one}%`, label: "of tools named by one app only" },
    { href: BENCH_PATH, title: "What is a good AI visibility score?", text: "Real numbers from 17 software categories, to compare yourself with.", num: "17", label: "software categories" },
    { href: WORKS_PATH, title: "What works in AI search, and what does not", text: "Twelve tactics, and what the tests say about each.", num: "12", label: "tactics checked" },
    { href: FIRST_PICK_PATH, title: "ChatGPT’s first pick changes when you ask again", text: "We asked the same questions more than once.", num: `${first.changed} of ${first.topics.length}`, label: "categories changed" },
    { href: STUDY_PATH, title: "Which sites ChatGPT uses to recommend software", text: `${picks.answers} saved answers, with open data.`, num: `${picks.fresh} of ${picks.dated}`, label: "dated source sites were new in 2026" },
    { href: STATS_PATH, title: "AI visibility statistics", text: "Numbers from other studies. We opened every original and wrote down its limits.", num: "All", label: "with the original source" },
  ];
  return (
    <ul className="mt-10">
      {rows.map((r) => (
        <li key={r.href} className="border-t border-white/[0.08] last:border-b">
          <Link href={r.href} className="group grid gap-4 py-7 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center sm:gap-10">
            <span>
              <span className="block text-balance text-title-20 text-ink underline-offset-4 group-hover:underline">{r.title}</span>
              <span className="mt-1.5 block max-w-[60ch] text-body-15 text-ink-secondary">{r.text}</span>
            </span>
            <span className="flex items-baseline gap-3 sm:block">
              <span className="numeric block text-title-32 text-ink">{r.num}</span>
              <span className="block text-body-13 text-ink-muted">{r.label}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
