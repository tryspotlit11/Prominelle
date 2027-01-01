"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { sentencesOf, topPhrases, wordsOf } from "@/lib/free-tools/text";
import { AreaField, Card, CopyButton, Stat } from "../ui";

const time = (words: number, perMin: number) => {
  const s = Math.round((words / perMin) * 60);
  return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} sec` : ""}`.trim();
};

const LIMITS: [string, number][] = [["X post", 280], ["Instagram caption", 2200], ["LinkedIn post", 3000], ["Meta description", 155], ["Page title", 60]];

export default function WordCounter() {
  const [text, setText] = useState("");
  const late = useDeferredValue(text);
  const s = useMemo(() => {
    const w = wordsOf(late);
    const sent = sentencesOf(late);
    return { words: w.length, unique: new Set(w.map((x) => x.toLowerCase())).size, chars: [...late].length, bare: [...late.replace(/\s/g, "")].length, sent: sent.length, paras: late.split(/\n\s*\n|\n/).filter((p) => p.trim()).length, top: topPhrases(late, 1, 10), long: sent.filter((x) => wordsOf(x).length > 25).length };
  }, [late]);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Card>
        <AreaField label="Your text" value={text} onChange={setText} placeholder="Type or paste your text here" rows={16} />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CopyButton text={text} />
          <button type="button" onClick={() => setText("")} className="btn-ghost inline-flex min-h-10 cursor-pointer items-center rounded-[9px] px-3.5 text-body-13 font-[500]">Clear</button>
          <span className="text-body-13 text-ink-muted">Your text stays on your device.</span>
        </div>
      </Card>
      <div className="grid gap-4">
        <dl className="grid grid-cols-2 gap-2.5" aria-live="polite">
          <Stat label="Words" value={s.words.toLocaleString("en-US")} />
          <Stat label="Characters" value={s.chars.toLocaleString("en-US")} />
          <Stat label="Without spaces" value={s.bare.toLocaleString("en-US")} />
          <Stat label="Sentences" value={s.sent} />
          <Stat label="Paragraphs" value={s.paras} />
          <Stat label="Different words" value={s.unique.toLocaleString("en-US")} />
          <Stat label="Reading time" value={time(s.words, 238)} />
          <Stat label="Speaking time" value={time(s.words, 140)} />
        </dl>
        <Card title="Does it fit?">
          <ul className="grid gap-2 text-body-15">
            {LIMITS.map(([n, max]) => (
              <li key={n} className="flex justify-between gap-3">
                <span className="text-ink-secondary">{n}</span>
                <span className={`numeric ${s.chars > max ? "text-danger" : "text-ink-muted"}`}>{s.chars > max ? `${(s.chars - max).toLocaleString("en-US")} too many` : `${(max - s.chars).toLocaleString("en-US")} left`}</span>
              </li>
            ))}
          </ul>
        </Card>
        {s.top.length > 0 && (
          <Card title="Most used words" note={s.long ? `${s.long} sentence${s.long > 1 ? "s have" : " has"} more than 25 words.` : undefined}>
            <ul className="grid gap-2 text-body-15">
              {s.top.map((p) => (
                <li key={p.phrase} className="flex justify-between gap-3">
                  <span className="break-all text-ink-secondary">{p.phrase}</span>
                  <span className="numeric text-ink-muted">{p.count} · {p.density.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
