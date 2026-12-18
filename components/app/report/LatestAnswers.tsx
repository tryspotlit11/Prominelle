"use client";

import { useMemo, useState } from "react";
import AnswerModal, { type SiteInfo } from "./AnswerModal";
import { BrandStack, SiteStack, answerOrder } from "./Stacks";
import { shortDate } from "./format";
import { FOCUS_INSET } from "@/components/app/features/ui";
import { UNRANKED } from "@/lib/verdict";
import type { Brand, Run } from "@/lib/report-metrics";

/* Peec's "All chats", tightened: the newest AI answers, each with the
   brands it named (in answer order), the sites it read and where it put
   you. A row opens the answer itself. */
export default function LatestAnswers({
  runs,
  brands,
  you,
  sites,
  showPrompt = true,
  promptLinks = true,
}: {
  runs: Run[];
  brands: Brand[];
  you: Brand;
  sites: SiteInfo;
  /** On a prompt's own page every row is the same prompt: show the date instead. */
  showPrompt?: boolean;
  /** The public share page has no prompt pages: hide "Open this prompt". */
  promptLinks?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const byName = useMemo(() => new Map(brands.map((b) => [b.name, b])), [brands]);

  return (
    <>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[44rem] table-fixed border-collapse text-left">
          <caption className="sr-only">AI answers. Select one to read it in full.</caption>
          <colgroup>
            <col className="w-[48%]" />
            <col className="w-[18%]" />
            <col className="w-[14%]" />
            <col className="w-[10%]" />
            <col className="w-[10%]" />
          </colgroup>
          <thead>
            <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
              <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">{showPrompt ? "Answer" : "Run"}</th>
              <th scope="col" className="py-2.5 pr-3 font-[500]">Brands named</th>
              <th scope="col" className="py-2.5 pr-3 font-[500]">Pages read</th>
              <th scope="col" className="py-2.5 pr-3 font-[500]">You</th>
              <th scope="col" className="py-2.5 pr-5 text-right font-[500] sm:pr-6">Date</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r, i) => {
              const place = r.places[you.name];
              const domains = [...new Set(r.sources.map((s) => s.domain))];
              return (
                <tr
                  key={`${r.scanId}-${r.key}`}
                  className="rr-card-in group cursor-pointer border-b border-white/[0.06] transition-colors duration-150 last:border-b-0 hover:bg-white/[0.025]"
                  style={{ ["--i" as string]: Math.min(i, 8) }}
                  onClick={() => setOpen(i)}
                >
                  <th scope="row" className="py-3 pl-5 pr-4 font-normal sm:pl-6">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(i);
                      }}
                      aria-haspopup="dialog"
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-md text-left ${FOCUS_INSET}`}
                    >
                      <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/25 bg-accent/[0.07] text-accent">
                        <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor">
                          <path d="m12 3.5 1.7 5.1 5.3 1.9-5.3 1.9-1.7 5.1-1.7-5.1L5 10.5l5.3-1.9Z" />
                        </svg>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-13 font-[550] text-ink group-hover:text-accent">
                          {showPrompt ? r.question : `Answer of ${shortDate(r.date)}`}
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-ink-muted">{r.text.replace(/\s+/g, " ").slice(0, 160)}</span>
                      </span>
                    </button>
                  </th>
                  <td className="py-3 pr-3">
                    <BrandStack names={answerOrder(r.places)} brands={byName} you={you.name} max={4} label={false} />
                  </td>
                  <td className="py-3 pr-3">
                    <SiteStack domains={domains} max={3} />
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`numeric inline-flex rounded-full px-2 py-0.5 text-[11px] font-[600] ${
                        r.youNamed ? "bg-accent/15 text-accent" : "bg-danger/[0.1] text-danger"
                      }`}
                    >
                      {r.youNamed ? (place && place !== UNRANKED ? `#${place}` : "Named") : r.confusedWith ? "Confused" : "Missing"}
                    </span>
                  </td>
                  <td className="numeric py-3 pr-5 text-right text-[12px] text-ink-muted sm:pr-6">{shortDate(r.date)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open !== null && (
        <AnswerModal
          runs={runs}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          brands={byName}
          you={you}
          sites={sites}
          showPromptLink={showPrompt && promptLinks}
        />
      )}
    </>
  );
}
