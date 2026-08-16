import type { Citation } from "./gemini";

const TAVILY_URL = "https://api.tavily.com/search";

export interface TavilyResult {
  url: string;
  title: string;
  content: string;
  score: number;
}

export interface TavilyResponse {
  answer: string;
  results: TavilyResult[];
  citations: Citation[];
  responseTime: number;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function isCleanUrl(url: string): boolean {
  try {
    new URL(url);
    return !url.includes("/goto?url=");
  } catch {
    return false;
  }
}

export async function tavilySearch(
  query: string,
  maxResults = 10,
  depth: "basic" | "advanced" = "advanced"
): Promise<TavilyResponse> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) throw new Error("TAVILY_API_KEY not configured.");

  const start = Date.now();

  const res = await fetch(TAVILY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      search_depth: depth,
      max_results: maxResults,
      include_answer: "advanced",
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    if (res.status === 401) throw new Error("Tavily API key is invalid.");
    if (res.status === 429)
      throw new Error(
        "Tavily rate limit reached. Please try again in a minute."
      );
    throw new Error(
      `Tavily search failed (${res.status}): ${body.slice(0, 150)}`
    );
  }

  const json = await res.json();
  const responseTime = Date.now() - start;

  const results: TavilyResult[] = (json.results || []).filter(
    (r: TavilyResult) => isCleanUrl(r.url)
  );

  const citations: Citation[] = results.map((r: TavilyResult) => ({
    url: r.url,
    title: r.title || "",
    domain: extractDomain(r.url),
  }));

  return {
    answer: json.answer || "",
    results,
    citations,
    responseTime,
  };
}
