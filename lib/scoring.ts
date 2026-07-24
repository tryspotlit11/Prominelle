export interface QuestionResult {
  question: string;
  aiResponse: string;
  mentioned: boolean;
  position: number | null; // 1-based rank, null if not mentioned
  competitorsMentioned: string[];
}

export interface ScanResult {
  businessName: string;
  industry: string;
  competitors: string[];
  score: number;
  shareOfVoice: Record<string, number>;
  questions: QuestionResult[];
  summary: { visible: number; invisible: number; avgPosition: number | null };
}

export function detectMention(
  response: string,
  brandName: string
): { mentioned: boolean; position: number | null } {
  const lower = response.toLowerCase();
  const brand = brandName.toLowerCase();

  if (!lower.includes(brand)) {
    return { mentioned: false, position: null };
  }

  const lines = response.split("\n").filter((l) => l.trim().length > 0);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes(brand)) {
      const numMatch = lines[i].match(/^(\d+)/);
      if (numMatch) return { mentioned: true, position: parseInt(numMatch[1]) };
      return { mentioned: true, position: i + 1 };
    }
  }

  return { mentioned: true, position: null };
}

export function scoreQuestion(position: number | null, mentioned: boolean): number {
  if (!mentioned) return 0;
  if (position === 1) return 100;
  if (position !== null && position <= 3) return 70;
  if (position !== null) return 40;
  return 30;
}

export function calculateScore(questions: QuestionResult[]): number {
  if (questions.length === 0) return 0;
  const total = questions.reduce(
    (sum, q) => sum + scoreQuestion(q.position, q.mentioned),
    0
  );
  return Math.round(total / questions.length);
}

export function calculateShareOfVoice(
  questions: QuestionResult[],
  businessName: string,
  competitors: string[]
): Record<string, number> {
  const all = [businessName, ...competitors];
  const counts: Record<string, number> = {};

  for (const name of all) counts[name] = 0;

  for (const q of questions) {
    if (q.mentioned) counts[businessName] = (counts[businessName] || 0) + 1;
    for (const comp of competitors) {
      if (q.competitorsMentioned.includes(comp)) {
        counts[comp] = (counts[comp] || 0) + 1;
      }
    }
  }

  const totalMentions = Object.values(counts).reduce((a, b) => a + b, 0);
  const sov: Record<string, number> = {};
  for (const name of all) {
    sov[name] = totalMentions > 0 ? Math.round((counts[name] / totalMentions) * 100) : 0;
  }

  return sov;
}
