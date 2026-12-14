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

/** Per-call overrides. `model` only applies to the Gemini provider (the
    others are fallbacks with their own model). */
export interface LLMOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  /** tries before giving up (default 3); 1 when a fallback model is next,
      so an overloaded model costs one call, not three */
  maxAttempts?: number;
  /** abort a call that hangs (default 120 s): an overloaded model can sit
      on a request for minutes */
  timeoutMs?: number;
  /** Named schema for callers that require a JSON object. */
  jsonSchema?: { name: string; schema: Record<string, unknown> };
}

async function callLLM(prompt: string, attempt = 1, opts: LLMOptions = {}): Promise<string> {
  const provider = getActiveProvider();
  if (!provider) {
    throw new Error(
      "No AI API key configured. Add at least one: GEMINI_API_KEY, GROQ_API_KEY, or GITHUB_MODELS_TOKEN"
    );
  }

  const key = process.env[provider.keyEnv]!;
  const responseFormat = opts.jsonSchema && (provider.name === "Gemini"
    ? { type: "json_schema", json_schema: opts.jsonSchema }
    : { type: "json_object" });

  const res = await fetch(provider.endpoint, {
    signal: AbortSignal.timeout(opts.timeoutMs ?? 120_000),
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: provider.name === "Gemini" && opts.model ? opts.model : provider.model,
      messages: [{ role: "user", content: prompt }],
      temperature: opts.temperature ?? 0,
      max_tokens: opts.maxTokens ?? 2048,
      ...(responseFormat ? { response_format: responseFormat } : {}),
    }),
  });

  if (!res.ok) {
    if (RETRYABLE.has(res.status) && attempt < (opts.maxAttempts ?? MAX_ATTEMPTS)) {
      /* A 429 is a per-minute window, not a blip — backing off by a second
         just burns the retry. Server errors do clear quickly, so the two
         cases get different waits. */
      const wait =
        res.status === 429 ? 5000 * attempt : 800 * 2 ** (attempt - 1);
      await sleep(wait);
      return callLLM(prompt, attempt + 1, opts);
    }
    const body = await res.text();
    handleLLMError(res.status, body, provider.name);
  }

  const json = await res.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    if (attempt < (opts.maxAttempts ?? MAX_ATTEMPTS)) {
      await sleep(800 * 2 ** (attempt - 1));
      return callLLM(prompt, attempt + 1, opts);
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

export async function ungroundedQuery(prompt: string, opts: LLMOptions = {}): Promise<string> {
  return callLLM(prompt, 1, opts);
}
