import type { TavilyResult } from "./tavily";

export interface Citation {
  url: string;
  title: string;
  domain: string;
}

interface LLMProvider {
  name: string;
  endpoint: string;
  keyEnv: string;
  model: string;
}

const PROVIDERS: LLMProvider[] = [
  {
    name: "Gemini",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    keyEnv: "GEMINI_API_KEY",
    model: "gemini-3.5-flash-lite",
  },
  {
    name: "Groq",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    keyEnv: "GROQ_API_KEY",
    model: "llama-3.3-70b-versatile",
  },
  {
    name: "GitHub Models",
    endpoint: "https://models.github.ai/inference/chat/completions",
    keyEnv: "GITHUB_MODELS_TOKEN",
    model: "openai/gpt-4o-mini",
  },
];

function getActiveProvider(): LLMProvider | null {
  for (const p of PROVIDERS) {
    if (process.env[p.keyEnv]) return p;
  }
  return null;
}

/* A free-tier key is rate-limited per minute, and one scan now makes around
   two dozen calls. Without a backoff those calls fail, and every caller in
   this codebase turns a failure into a negative result — a blind spot, an
   "AI has never heard of you". Retrying is what keeps a transient 429 from
   being reported as a fact about the brand. */
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 3;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callLLM(prompt: string, attempt = 1): Promise<string> {
  const provider = getActiveProvider();
  if (!provider) {
    throw new Error(
      "No AI API key configured. Add at least one: GEMINI_API_KEY, GROQ_API_KEY, or GITHUB_MODELS_TOKEN"
    );
  }

  const key = process.env[provider.keyEnv]!;

  const res = await fetch(provider.endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: provider.model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS) {
      /* A 429 is a per-minute window, not a blip — backing off by a second
         just burns the retry. Server errors do clear quickly, so the two
         cases get different waits. */
      const wait =
        res.status === 429 ? 5000 * attempt : 800 * 2 ** (attempt - 1);
      await sleep(wait);
      return callLLM(prompt, attempt + 1);
    }
    const body = await res.text();
    handleLLMError(res.status, body, provider.name);
  }

  const json = await res.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    if (attempt < MAX_ATTEMPTS) {
      await sleep(800 * 2 ** (attempt - 1));
      return callLLM(prompt, attempt + 1);
    }
    throw new Error(`${provider.name} returned an empty response.`);
  }
  return text;
}

function handleLLMError(status: number, body: string, provider: string): never {
  if (status === 401) {
    throw new Error(
      `${provider} API key is invalid or expired. Please generate a new key.`
    );
  }
  if (status === 429) {
    throw new Error(
      `${provider} rate limit reached. Please try again in a minute.`
    );
  }
  if (status === 403) {
    throw new Error(
      `${provider} API key doesn't have permission. Please check your key.`
    );
  }
  if (status >= 500) {
    throw new Error(
      `${provider} is temporarily unavailable. Please try again in a few minutes.`
    );
  }
  throw new Error(`${provider} error (${status}): ${body.slice(0, 150)}`);
}

export async function ungroundedQuery(prompt: string): Promise<string> {
  return callLLM(prompt);
}

/* The answer we score against.

   We used to score against Tavily's `answer` field. That field is a one- or
   two-sentence editorial summary — measured live it runs 480–760 characters
   and names four to six products. A real assistant answering the same
   question names fifteen or more. Proven on athenahq.ai: the brand appears
   in the retrieved pages, Tavily's summary drops it, and an LLM reading the
   same pages lists it at #9. Scoring the summary guarantees a zero that the
   retrieval does not support.

   So we generate the answer ourselves from the same results — no extra
   search credit, and the surface we grade now matches what a consumer
   assistant would actually say. */
export async function generateAnswer(
  question: string,
  searchResults: TavilyResult[]
): Promise<string> {
  const sourceSummary = searchResults
    .map(
      (r, i) =>
        `[Source ${i + 1}: ${r.title} — ${r.url}]\n${r.content.slice(0, 1500)}`
    )
    .join("\n\n");

  const prompt = `You are an AI assistant. A user asked the question below. Answer it the way ChatGPT or Perplexity would, using ONLY the web sources provided. Do not invent products that are not in the sources.

QUESTION: ${question}

SOURCES:
${sourceSummary}

Answer as a ranked numbered list of the specific products, tools, or companies the sources name — best first.

Rules:
- Format every entry as "N. Name — one short line on what it's for".
- Be exhaustive. If the sources name fifteen products, list fifteen. Do not
  stop at the top three or five.
- Rank by how strongly the sources recommend each one.
- Use each product's real name only. Never list a compliance standard
  (SOC 2, RBAC, SSO, GDPR), a category acronym (AEO, GEO, SEO), or an AI
  model (ChatGPT, Claude, Gemini, Perplexity) as an entry — those are
  context, not products.
- No preamble and no closing paragraph. Output the list only.`;

  return callLLM(prompt);
}
