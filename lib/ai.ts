import { activeProviders, modelIdFor, type Provider } from "./providers";

export interface ModelAnswer {
  providerId: string;
  providerLabel: string;
  model: string;
  /** Raw text the model returned. Empty when the call failed. */
  response: string;
  /** Set when this model failed — surfaced in the report, never hidden. */
  error?: string;
  latencyMs: number;
}

const TIMEOUT_MS = 45_000;
const MAX_RETRIES = 2;

/** Free tiers rate-limit aggressively, so keep in-flight requests low. */
const CONCURRENCY = 3;

async function callProvider(p: Provider, prompt: string): Promise<string> {
  const key = process.env[p.keyEnv];
  if (!key) throw new Error(`${p.keyEnv} is not set`);

  const model = modelIdFor(p);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(p.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
        }),
        signal: controller.signal,
      });

      // Rate limited or provider hiccup — back off and retry.
      if (res.status === 429 || res.status >= 500) {
        if (attempt < MAX_RETRIES) {
          const waitMs = 1500 * Math.pow(2, attempt);
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }
        throw new Error(`${p.id} returned ${res.status} after ${MAX_RETRIES + 1} attempts`);
      }

      if (!res.ok) {
        const body = (await res.text()).slice(0, 300);
        throw new Error(`${p.id} returned ${res.status}: ${body}`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) throw new Error(`${p.id} returned an empty response`);
      return content;
    } catch (err) {
      const isLast = attempt === MAX_RETRIES;
      const aborted = err instanceof Error && err.name === "AbortError";
      if (isLast) {
        throw new Error(aborted ? `${p.id} timed out` : (err as Error).message);
      }
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error(`${p.id} failed`);
}

/** Ask every configured provider the same prompt. Failures are recorded, not hidden. */
export async function askAllModels(prompt: string): Promise<ModelAnswer[]> {
  const providers = activeProviders();
  if (providers.length === 0) {
    throw new Error(
      "No AI provider configured. Add at least one API key (GROQ_API_KEY, CEREBRAS_API_KEY, MISTRAL_API_KEY, GEMINI_API_KEY, GITHUB_MODELS_TOKEN)."
    );
  }

  return Promise.all(
    providers.map(async (p) => {
      const started = Date.now();
      try {
        const response = await callProvider(p, prompt);
        return {
          providerId: p.id,
          providerLabel: p.label,
          model: modelIdFor(p),
          response,
          latencyMs: Date.now() - started,
        };
      } catch (err) {
        return {
          providerId: p.id,
          providerLabel: p.label,
          model: modelIdFor(p),
          response: "",
          error: (err as Error).message,
          latencyMs: Date.now() - started,
        };
      }
    })
  );
}

/** Run tasks with a small concurrency cap so free tiers don't rate-limit us. */
export async function runPooled<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
  limit = CONCURRENCY
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await worker(items[i], i);
    }
  });

  await Promise.all(runners);
  return results;
}

export { activeProviders };
