/* ── Brand-name aliases for fuzzy matching ─────────────────────
   "Otterly.AI" → also try "Otterly", "Otterly AI", "OtterlyAI"
   "Peec AI"    → also try "Peec.AI", "Peec", "PeecAI"
   "Trakkr.ai"  → also try "Trakkr", "Trakkr ai"
   "Top Star"   → also try "TopStar"                          */
function brandAliases(brandName: string): string[] {
  const aliases = new Set<string>();
  aliases.add(brandName);

  const stripped = brandName
    .replace(/[.\s]+(ai|io|com|co|app|dev|xyz|net|org)$/i, "")
    .trim();
  if (stripped.length >= 2 && stripped !== brandName) aliases.add(stripped);

  if (brandName.includes(".")) {
    aliases.add(brandName.replace(/\./g, " ").replace(/\s{2,}/g, " ").trim());
  }
  if (/\s/.test(brandName)) {
    aliases.add(brandName.replace(/\s+/g, "."));
  }

  const noSpaces = brandName.replace(/\s+/g, "");
  if (noSpaces !== brandName && noSpaces.length >= 2) aliases.add(noSpaces);

  const noDots = brandName.replace(/\./g, "");
  if (noDots !== brandName && noDots.length >= 2) aliases.add(noDots);

  // Partial joins: "Top Star Hitech" → try each word-pair collapsed
  const words = brandName.split(/\s+/);
  if (words.length >= 2) {
    for (let i = 0; i < words.length - 1; i++) {
      const joined = [...words.slice(0, i), words[i] + words[i + 1], ...words.slice(i + 2)];
      aliases.add(joined.join(" "));
    }
  }

  return [...aliases].filter((a) => a.length >= 2);
}

/* "Rothy's" must match the "Rothy’s" ChatGPT writes, and the other way */
function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['‘’ʼ]/g, "['‘’ʼ]");
}

export function matchesBrand(text: string, brandName: string): boolean {
  if (!text || !brandName) return false;
  for (const alias of brandAliases(brandName)) {
    const re = new RegExp(
      `(?<![a-zA-Z0-9])${escapeRe(alias)}(?![a-zA-Z0-9])`,
      alias.trim().length <= 3 ? "" : "i", /* "On" is not "on" */
    );
    if (re.test(text)) return true;
  }
  return false;
}

function findBrandOffset(text: string, brandName: string): number {
  let best = -1;
  for (const alias of brandAliases(brandName)) {
    const m = new RegExp(
      `(?<![a-zA-Z0-9])${escapeRe(alias)}(?![a-zA-Z0-9])`,
      alias.trim().length <= 3 ? "" : "i", /* "On" is not "on" */
    ).exec(text);
    if (m && (best === -1 || m.index < best)) best = m.index;
  }
  return best;
}

/* ── Detection ─────────────────────────────────────────────── */

export function detectMention(
  response: string,
  brandName: string,
): { mentioned: boolean; position: number | null } {
  return detectMentionWithContext(response, brandName, []);
}

export function detectMentionWithContext(
  response: string,
  brandName: string,
  allBrands: string[],
): { mentioned: boolean; position: number | null } {
  if (!matchesBrand(response, brandName)) {
    return { mentioned: false, position: null };
  }

  // 1. Numbered-list detection (existing, works on LLM-generated answers)
  for (const line of response.split("\n")) {
    const trimmed = line.trim();
    if (!matchesBrand(trimmed, brandName)) continue;
    const cleaned = trimmed
      .replace(/\*+/g, "")
      .replace(/^[-*+]\s*/, "")
      .trim();
    const numMatch = cleaned.match(/^(\d+)[.)]/);
    if (numMatch)
      return { mentioned: true, position: parseInt(numMatch[1], 10) };
  }

  // 2. Prose position: rank by first-appearance order among all known brands
  if (allBrands.length > 0) {
    const names = new Set([brandName, ...allBrands]);
    const offsets: { name: string; offset: number }[] = [];

    for (const name of names) {
      const offset = findBrandOffset(response, name);
      if (offset >= 0) offsets.push({ name, offset });
    }

    if (offsets.length > 1) {
      offsets.sort((a, b) => a.offset - b.offset);
      const seen = new Set<string>();
      const unique = offsets.filter((o) => {
        if (seen.has(o.name)) return false;
        seen.add(o.name);
        return true;
      });
      const pos = unique.findIndex((o) => o.name === brandName);
      if (pos >= 0) return { mentioned: true, position: pos + 1 };
    }
  }

  return { mentioned: true, position: null };
}

/* ── Public helpers ────────────────────────────────────────── */

export function detectCompetitorMentions(
  response: string,
  competitors: string[],
): string[] {
  return competitors.filter((c) => matchesBrand(response, c));
}

export function calculateVisibilityScore(
  questions: { mentioned: boolean; position: number | null }[],
): number {
  if (questions.length === 0) return 0;

  let totalPoints = 0;
  for (const q of questions) {
    if (!q.mentioned) continue;
    if (q.position !== null && q.position >= 1 && q.position <= 3) {
      totalPoints += 10;
    } else if (q.position !== null && q.position >= 4 && q.position <= 10) {
      totalPoints += 6;
    } else if (q.position !== null && q.position >= 11) {
      totalPoints += 3;
    } else {
      totalPoints += 2;
    }
  }

  const raw = (totalPoints / (questions.length * 10)) * 100;
  return Math.round(100 * Math.sqrt(raw / 100));
}

export interface SplitScore {
  overall: number;
  broad: number;
  category: number;
}

export function calculateSplitScore(
  questions: { mentioned: boolean; position: number | null; slot?: string }[],
): SplitScore {
  const broadQs = questions.filter((q) => q.slot === "discovery");
  const categoryQs = questions.filter(
    (q) => q.slot && q.slot !== "discovery" && q.slot !== "branded",
  );

  const broad = calculateVisibilityScore(broadQs);
  const category = calculateVisibilityScore(categoryQs);
  const overall = calculateVisibilityScore(questions);

  return { overall, broad, category };
}
