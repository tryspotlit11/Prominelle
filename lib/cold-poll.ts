import { ungroundedQuery } from "./gemini";

/** What the model's own memory holds for this name. */
export type Recognition = "match" | "mismatch" | "unknown";

export interface ColdKnowledgeResult {
  known: boolean;
  /** false when the check never ran — `known` is then meaningless */
  available: boolean;
  recognition: Recognition;
  summary: string;
  rawResponse: string;
}

/* Words too generic to prove the model is describing the right company.
   "platform" appears in half the category names we ever derive. */
const GENERIC = new Set(
  `platform software tool tools solution solutions service services company
   app apps system systems product products suite technology online business
   and or for the a an of in with to`
    .split(/\s+/)
    .filter(Boolean),
);

const UNKNOWN_PATTERNS = [
  /i don'?t have (?:any |specific )?information/i,
  /i'?m not (?:familiar|aware)/i,
  /i (?:don'?t|do not) (?:have|know|recognize)/i,
  /no (?:specific |reliable )?information/i,
  /i cannot find/i,
  /i'?m unable to find/i,
  /never heard of/i,
  /not (?:a )?(?:well-known|widely known|widely recognized)/i,
  /doesn'?t appear to be a (?:well-)?known/i,
];

function categoryTerms(nounPhrase: string): string[] {
  return nounPhrase
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !GENERIC.has(w));
}

export async function runColdPoll(
  brandName: string,
  nounPhrase: string,
): Promise<ColdKnowledgeResult> {
  /* Plain question, deliberately. Scripting the denial — "if you have never
     heard of it, say 'I don't have information about X'" — made the model
     return zero completion tokens every single time, and the empty string
     was then read as "AI has never heard of you". Asked plainly it answers
     normally, and we classify the answer ourselves. */
  const prompt = `What do you know about the company ${brandName}? Describe what it does and who it is for, in 3 sentences. If you are not familiar with it, say so plainly rather than guessing.`;

  let raw: string;
  try {
    raw = await ungroundedQuery(prompt);
  } catch (err) {
    /* Reporting a failed call as "AI has never heard of you" is the worst
       false negative in the report — it reads as a verdict on the brand
       when it is a verdict on our own request. */
    console.warn(
      `[cold-poll] check did not run for ${brandName}:`,
      err instanceof Error ? err.message : err,
    );
    return {
      known: false,
      available: false,
      recognition: "unknown",
      summary:
        "This check didn't run — the AI model was unavailable. It tells us nothing about the brand either way; re-run the scan to try again.",
      rawResponse: "",
    };
  }

  if (UNKNOWN_PATTERNS.some((p) => p.test(raw))) {
    return {
      known: false,
      available: true,
      recognition: "unknown",
      summary: `AI does not recognise ${brandName} from training data. Building awareness comes first — getting named on the authoritative sites these models learn from.`,
      rawResponse: raw.slice(0, 500),
    };
  }

  /* The model recognising the name is not the same as it recognising the
     company. Asked about athenahq.ai's brand it answered confidently — with
     a description of an unrelated executive-assistant firm. Reporting that
     as "AI knows you" would be worse than reporting nothing, because the
     fix it implies is the opposite of the one the brand needs. */
  const terms = categoryTerms(nounPhrase);
  const matched = terms.filter((t) => new RegExp(`\\b${t}`, "i").test(raw));
  const recognition: Recognition =
    terms.length === 0 || matched.length > 0 ? "match" : "mismatch";

  if (recognition === "mismatch") {
    return {
      known: true,
      available: true,
      recognition,
      summary: `AI recognises the name ${brandName} but describes a different business — nothing in its answer mentions ${nounPhrase}. You are competing with a namesake inside the model's memory, which is a positioning problem, not a ranking one.`,
      rawResponse: raw.slice(0, 500),
    };
  }

  return {
    known: true,
    available: true,
    recognition,
    summary: `AI knows ${brandName} from its training data and describes it correctly. Your visibility gap is about retrieval, not awareness — a fixable problem.`,
    rawResponse: raw.slice(0, 500),
  };
}
