import type { SourceEntry } from "./citations";
import type { QuestionData } from "./store";

export type DeltaStatus = "new" | "increased" | "stable" | "decreased" | "lost";

export interface SourceDelta {
  domain: string;
  urls: string[];
  titles: string[];
  citationCount: number;
  previousCitationCount: number;
  brandPresent: boolean;
  previousBrandPresent: boolean;
  status: DeltaStatus;
}

export interface QuestionDelta {
  question: string;
  slot?: string;
  mentioned: boolean;
  previousMentioned: boolean;
  position: number | null;
  previousPosition: number | null;
  status: DeltaStatus;
}

export interface ScanDelta {
  scoreDelta: number;
  previousScore: number;
  rankDelta: number;
  previousRank: number;
  sourceDelta: SourceDelta[];
  questionDelta: QuestionDelta[];
  summary: { new: number; increased: number; stable: number; decreased: number; lost: number };
  previousScanId: string;
  previousScanDate: string;
}

function sourceStatus(
  current: SourceEntry | undefined,
  previous: SourceEntry | undefined,
): DeltaStatus {
  if (!previous && current) return "new";
  if (previous && !current) return "lost";
  if (!previous || !current) return "stable";

  if (current.citationCount > previous.citationCount) return "increased";
  if (current.citationCount < previous.citationCount) return "decreased";
  return "stable";
}

function questionStatus(
  currentMentioned: boolean,
  previousMentioned: boolean,
  currentPos: number | null,
  previousPos: number | null,
): DeltaStatus {
  if (!previousMentioned && currentMentioned) return "new";
  if (previousMentioned && !currentMentioned) return "lost";
  if (!currentMentioned) return "stable";

  if (currentPos !== null && previousPos !== null) {
    if (currentPos < previousPos) return "increased";
    if (currentPos > previousPos) return "decreased";
  }
  return "stable";
}

export function computeDelta(
  current: {
    score: number;
    rank: number;
    sourceList: SourceEntry[];
    questions: QuestionData[];
  },
  previous: {
    id: string;
    score: number;
    rank: number;
    sourceList: SourceEntry[];
    questions: QuestionData[];
    createdAt: string;
  },
): ScanDelta {
  const prevSourceMap = new Map<string, SourceEntry>();
  for (const s of previous.sourceList) prevSourceMap.set(s.domain, s);

  const currentDomains = new Set(current.sourceList.map(s => s.domain));

  const sourceDelta: SourceDelta[] = [];

  for (const s of current.sourceList) {
    const prev = prevSourceMap.get(s.domain);
    sourceDelta.push({
      domain: s.domain,
      urls: s.urls,
      titles: s.titles,
      citationCount: s.citationCount,
      previousCitationCount: prev?.citationCount ?? 0,
      brandPresent: s.brandPresent,
      previousBrandPresent: prev?.brandPresent ?? false,
      status: sourceStatus(s, prev),
    });
  }

  for (const s of previous.sourceList) {
    if (!currentDomains.has(s.domain)) {
      sourceDelta.push({
        domain: s.domain,
        urls: s.urls,
        titles: s.titles,
        citationCount: 0,
        previousCitationCount: s.citationCount,
        brandPresent: false,
        previousBrandPresent: s.brandPresent,
        status: "lost",
      });
    }
  }

  const prevQuestionMap = new Map<string, QuestionData>();
  for (const q of previous.questions) {
    const key = q.slot || q.question;
    prevQuestionMap.set(key, q);
  }

  const questionDelta: QuestionDelta[] = current.questions.map(q => {
    const key = q.slot || q.question;
    const prev = prevQuestionMap.get(key);
    return {
      question: q.question,
      slot: q.slot,
      mentioned: q.mentioned,
      previousMentioned: prev?.mentioned ?? false,
      position: q.position,
      previousPosition: prev?.position ?? null,
      status: questionStatus(q.mentioned, prev?.mentioned ?? false, q.position, prev?.position ?? null),
    };
  });

  const summary = {
    new: sourceDelta.filter(s => s.status === "new").length,
    increased: sourceDelta.filter(s => s.status === "increased").length,
    stable: sourceDelta.filter(s => s.status === "stable").length,
    decreased: sourceDelta.filter(s => s.status === "decreased").length,
    lost: sourceDelta.filter(s => s.status === "lost").length,
  };

  return {
    scoreDelta: current.score - previous.score,
    previousScore: previous.score,
    rankDelta: previous.rank - current.rank,
    previousRank: previous.rank,
    sourceDelta,
    questionDelta,
    summary,
    previousScanId: previous.id,
    previousScanDate: previous.createdAt,
  };
}
