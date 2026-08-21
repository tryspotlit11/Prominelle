import { ungroundedQuery } from "./gemini";

export interface ColdKnowledgeResult {
  known: boolean;
  summary: string;
  rawResponse: string;
}

export async function runColdPoll(
  brandName: string,
  nounPhrase: string,
): Promise<ColdKnowledgeResult> {
  const prompt = `What do you know about ${brandName}? It is a ${nounPhrase} company/product.

Answer honestly based ONLY on your training data — do NOT search the web.
If you have never heard of this brand, say "I don't have information about ${brandName}."
If you do know it, briefly describe what it does and who it's for (2-3 sentences max).`;

  try {
    const raw = await ungroundedQuery(prompt);

    const unknownPatterns = [
      /i don'?t have (?:any )?information/i,
      /i'?m not (?:familiar|aware)/i,
      /i (?:don'?t|do not) (?:have|know)/i,
      /no (?:specific )?information/i,
      /i cannot find/i,
      /i'?m unable to find/i,
      /not (?:a )?(?:well-known|widely known|recognized)/i,
    ];

    const known = !unknownPatterns.some(p => p.test(raw));

    let summary: string;
    if (known) {
      summary = `AI knows ${brandName} from its training data. This means visibility issues are about retrieval, not awareness — a fixable problem.`;
    } else {
      summary = `AI does not recognize ${brandName} from training data. Building brand awareness is the first step — getting mentioned on authoritative sites that AI models train on.`;
    }

    return { known, summary, rawResponse: raw.slice(0, 500) };
  } catch {
    return {
      known: false,
      summary: "Could not run cold-knowledge check — LLM unavailable.",
      rawResponse: "",
    };
  }
}
