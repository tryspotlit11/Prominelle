import type { SourceKind } from "@/lib/report-metrics";

/* Chart colours for the brand report.

   Slot 1 is the Prominelle gold and "you" is always slot 1; no one else is ever
   gold. The other five are muted (silver, clay, steel, sage, mauve) so they
   sit back beside it. Checked on the app's dark surface (#101010): every
   colour is ≥ 6:1 against it, and the closest pair is ΔE 28 in normal vision
   and ΔE 15 under protan / deutan / tritan simulation.
   Colour follows the entity, never its rank: a brand keeps its slot when
   filters change. */
export const SERIES = ["#ecd08c", "#c4c6cc", "#d3866f", "#6fa3d8", "#9ccaa6", "#b98ab0"] as const;

/* Brands beyond the sixth fold into this neutral. */
export const SERIES_OTHER = "#6b6b73";

/* Stable slot per brand: you first, then competitors in the order given. */
export function colorMap(names: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  names.forEach((n, i) => {
    out[n] = SERIES[i] ?? SERIES_OTHER;
  });
  return out;
}

export const KIND_ORDER: SourceKind[] = ["listicle", "review", "community", "reference", "web", "competitor", "owned"];

/* "Your site" is you, so it takes the gold; a rival's site is the neutral. */
export const KIND_COLOR: Record<SourceKind, string> = {
  owned: SERIES[0],
  listicle: SERIES[1],
  review: SERIES[2],
  community: SERIES[3],
  reference: SERIES[4],
  web: SERIES[5],
  competitor: SERIES_OTHER,
};

export const KIND_NAME: Record<SourceKind, string> = {
  owned: "Your site",
  competitor: "Competitor site",
  review: "Review site",
  community: "Community",
  listicle: "List / comparison",
  reference: "Reference",
  web: "Other website",
};

/* One line of "how to get on it" per type. */
export const KIND_HOW: Record<SourceKind, string> = {
  owned: "Your own pages. Keep them clear and current.",
  competitor: "A rival's own page. You can't get listed here — publish a better answer of your own.",
  review: "Ask customers for reviews and complete your profile.",
  community: "Answer real threads helpfully and say who you are.",
  listicle: "Pitch the author to add you, with a reason to include you.",
  reference: "Make sure your facts there are complete and correct.",
  web: "Reach out with something useful to their readers.",
};
