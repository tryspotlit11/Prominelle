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
    model: "gemini-2.0-flash-lite",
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

async function callLLM(prompt: string): Promise<string> {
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
      temperature: 0.3,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    handleLLMError(res.status, body, provider.name);
  }

  const json = await res.json();
  const text = json.choices?.[0]?.message?.content;
  if (!text) throw new Error(`${provider.name} returned an empty response.`);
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

export async function generateAnswer(
  question: string,
  searchResults: TavilyResult[]
): Promise<string> {
  const sourceSummary = searchResults
    .map(
      (r, i) =>
        `[Source ${i + 1}: ${r.title} — ${r.url}]\n${r.content.slice(0, 600)}`
    )
    .join("\n\n");

  const prompt = `You are an AI assistant answering a user's question using ONLY the web sources provided below. Do not invent information. If the sources don't cover something, say so.

QUESTION: ${question}

SOURCES:
${sourceSummary}

Write a helpful, concise answer. When you mention specific tools, products, or companies, use a numbered list format (1. Name — description). Keep the answer under 200 words.`;

  return callLLM(prompt);
}
