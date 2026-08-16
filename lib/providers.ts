export interface Provider {
  /** Stable id used in env config and stored results */
  id: string;
  /** Human label shown in the report */
  label: string;
  /** OpenAI-compatible chat completions endpoint */
  endpoint: string;
  /** Env var holding the API key */
  keyEnv: string;
  /** Default model id (override with the matching *_MODEL env var) */
  defaultModel: string;
  /** Env var to override the model id */
  modelEnv: string;
}

/**
 * All five providers expose an OpenAI-compatible /chat/completions endpoint,
 * so a single request function works for every one of them.
 *
 * Model ids move fast — every one is overridable via env so you can swap a
 * retired model without touching code.
 */
export const PROVIDERS: Provider[] = [
  {
    id: "groq",
    label: "Groq · Llama 3.3 70B",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    keyEnv: "GROQ_API_KEY",
    defaultModel: "llama-3.3-70b-versatile",
    modelEnv: "GROQ_MODEL",
  },
  {
    id: "cerebras",
    label: "Cerebras · GPT-OSS 120B",
    endpoint: "https://api.cerebras.ai/v1/chat/completions",
    keyEnv: "CEREBRAS_API_KEY",
    defaultModel: "gpt-oss-120b",
    modelEnv: "CEREBRAS_MODEL",
  },
  {
    id: "mistral",
    label: "Mistral · Large",
    endpoint: "https://api.mistral.ai/v1/chat/completions",
    keyEnv: "MISTRAL_API_KEY",
    defaultModel: "mistral-large-latest",
    modelEnv: "MISTRAL_MODEL",
  },
  {
    id: "gemini",
    label: "Google · Gemini Flash",
    // Google's OpenAI-compatibility layer
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    keyEnv: "GEMINI_API_KEY",
    defaultModel: "gemini-2.0-flash",
    modelEnv: "GEMINI_MODEL",
  },
  {
    id: "github",
    label: "GitHub Models · GPT-4o mini",
    endpoint: "https://models.github.ai/inference/chat/completions",
    keyEnv: "GITHUB_MODELS_TOKEN",
    defaultModel: "openai/gpt-4o-mini",
    modelEnv: "GITHUB_MODEL",
  },
];

export function modelIdFor(p: Provider): string {
  return process.env[p.modelEnv] || p.defaultModel;
}

export function hasKey(p: Provider): boolean {
  return Boolean(process.env[p.keyEnv]);
}

/**
 * Providers we should actually call.
 * AI_MODELS=groq,gemini limits the set; otherwise every provider with a key is used.
 * A provider without a key is always skipped — never silently faked.
 */
export function activeProviders(): Provider[] {
  const requested = (process.env.AI_MODELS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const pool = requested.length
    ? PROVIDERS.filter((p) => requested.includes(p.id))
    : PROVIDERS;

  return pool.filter(hasKey);
}
