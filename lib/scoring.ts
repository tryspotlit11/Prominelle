function matchesBrand(text: string, brandName: string): boolean {
  if (!text || !brandName) return false;
  const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![a-zA-Z0-9])${escaped}(?![a-zA-Z0-9])`, "i");
  return re.test(text);
}

export function detectMention(
  response: string,
  brandName: string
): { mentioned: boolean; position: number | null } {
  if (!matchesBrand(response, brandName)) {
    return { mentioned: false, position: null };
  }

  for (const line of response.split("\n")) {
    const trimmed = line.trim();
    if (!matchesBrand(trimmed, brandName)) continue;

    const cleaned = trimmed.replace(/\*+/g, "").replace(/^[-*+]\s*/, "").trim();
    const numMatch = cleaned.match(/^(\d+)[.)]/);
    if (numMatch) return { mentioned: true, position: parseInt(numMatch[1], 10) };
  }

  return { mentioned: true, position: null };
}

export function detectCompetitorMentions(
  response: string,
  competitors: string[]
): string[] {
  return competitors.filter((c) => matchesBrand(response, c));
}

export function calculateVisibilityScore(
  questions: { mentioned: boolean; position: number | null }[]
): number {
  if (questions.length === 0) return 0;

  let totalPoints = 0;
  for (const q of questions) {
    if (!q.mentioned) continue;
    if (q.position !== null && q.position >= 1 && q.position <= 10) {
      totalPoints += 11 - q.position;
    } else if (q.mentioned) {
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
  questions: { mentioned: boolean; position: number | null; slot?: string }[]
): SplitScore {
  const broadQs = questions.filter(q => q.slot === "discovery");
  const categoryQs = questions.filter(q => q.slot && q.slot !== "discovery" && q.slot !== "branded");

  const broad = calculateVisibilityScore(broadQs);
  const category = calculateVisibilityScore(categoryQs);
  const overall = calculateVisibilityScore(questions);

  return { overall, broad, category };
}
