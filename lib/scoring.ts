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

/**
 * Trakkr-style position scoring:
 * #1=10, #2=9, ..., #10=1, #11+=0
 * Raw = sum(positionPoints) / (totalQuestions × 10) × 100
 * Score = 100 × √(raw / 100)
 *
 * The square-root curve rewards any presence — going from 0→10 matters
 * more than going from 80→90, which matches the real-world value of
 * appearing in AI answers at all.
 */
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
