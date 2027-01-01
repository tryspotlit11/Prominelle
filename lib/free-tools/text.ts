/* Text counting used both in the browser and on the server. No imports, so
   the word counter ships almost nothing. */

const WORD = /[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu;

export const wordsOf = (t: string): string[] => t.match(WORD) ?? [];

export const STOP = new Set(
  "a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further get had has have having he her here hers him his how i if in into is it its itself just like me more most my no nor not now of off on once one only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up use used using very was we were what when where which while who whom why will with would you your yours it's don't we're you're we'll you'll that's".split(
    " ",
  ),
);

export type Phrase = { phrase: string; count: number; density: number };

/** The most repeated 1, 2 and 3 word phrases. */
export function topPhrases(text: string, size: 1 | 2 | 3, limit = 15): Phrase[] {
  const total = wordsOf(text).length;
  const counts = new Map<string, number>();
  for (const part of text.toLowerCase().split(/[.!?;:,\n\r|()[\]"“”]+/)) {
    const w = wordsOf(part);
    for (let i = 0; i + size <= w.length; i++) {
      const g = w.slice(i, i + size);
      if (STOP.has(g[0]) || STOP.has(g[size - 1])) continue;
      if (size === 1 && (g[0].length < 3 || /^\d+$/.test(g[0]))) continue;
      const k = g.join(" ");
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, n]) => size === 1 || n > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase, count]) => ({ phrase, count, density: total ? (count / total) * 100 : 0 }));
}

/** How often one exact phrase appears, as whole words. */
export function countPhrase(text: string, phrase: string): number {
  const p = wordsOf(phrase.toLowerCase());
  if (!p.length) return 0;
  const w = wordsOf(text.toLowerCase());
  let n = 0;
  for (let i = 0; i + p.length <= w.length; i++) if (p.every((x, k) => w[i + k] === x)) n++;
  return n;
}

export function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => wordsOf(s).length > 0);
}

/* Average Arial advance widths, in 1/1000 em. Google draws result titles in
   Arial, so this is close to what fits. Unknown letters use 0.556. */
const W: Record<string, number> = {};
const put = (chars: string, w: number) => {
  for (const c of chars) W[c] = w;
};
put("ijl'|", 222); put("fI.,:;/\\! t[]", 278); put("r()-`", 333); put("\"", 355); put("*", 389); put("^", 469);
put("ckszvxyJ", 500); put("abdeghnopqu0123456789L?$_#", 556); put("FTZ", 611); put("ABEKPSVXY&", 667);
put("wCDHNRU", 722); put("GOQ", 778); put("mM", 833); put("%", 889); put("W", 944); put("@", 1015); put("+=<>~", 584);

export function pixelWidth(text: string, fontPx: number): number {
  let sum = 0;
  for (const c of text) sum += W[c] ?? 556;
  return Math.round((sum / 1000) * fontPx);
}

export const TITLE_PX = 580;
export const DESC_PX = 920;
export const titlePx = (t: string) => pixelWidth(t, 20);
export const descPx = (t: string) => pixelWidth(t, 14);

/** Cut text where Google would, at a word. */
export function fit(text: string, fontPx: number, max: number): string {
  if (pixelWidth(text, fontPx) <= max) return text;
  let out = "";
  for (const w of text.split(" ")) {
    if (pixelWidth(`${out} ${w} ...`, fontPx) > max) break;
    out = out ? `${out} ${w}` : w;
  }
  return `${out || text.slice(0, 40)} ...`;
}
