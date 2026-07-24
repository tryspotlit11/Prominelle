import { GoogleGenerativeAI } from "@google/generative-ai";

const provider = process.env.AI_PROVIDER || "mock";

export async function askAI(prompt: string): Promise<string> {
  if (provider === "gemini") {
    try {
      return await geminiCall(prompt);
    } catch (err) {
      console.warn("Gemini failed, falling back to mock:", (err as Error).message);
      return mockResponse(prompt);
    }
  }
  return mockResponse(prompt);
}

async function geminiCall(prompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// ----- mock (for offline / testing / fallback) -----
const KNOWN_BRANDS = [
  "HubSpot", "Mailchimp", "Semrush", "Ahrefs", "Canva",
  "Buffer", "Hootsuite", "Moz", "Salesforce", "Zapier",
  "Notion", "Slack", "Monday.com", "ActiveCampaign", "ConvertKit",
  "Shopify", "Stripe", "Intercom", "Drift", "Zendesk",
  "Zoho", "Pipedrive", "Freshworks", "Asana", "Trello",
  "Wix", "Squarespace", "ClickUp", "Apollo", "Lemlist",
];

function mockResponse(prompt: string): string {
  const lower = prompt.toLowerCase();
  const relevant = KNOWN_BRANDS.filter((b) => lower.includes(b.toLowerCase()));
  const others = KNOWN_BRANDS.filter((b) => !relevant.includes(b));
  const seed = prompt.length + prompt.charCodeAt(0);
  const shuffled = others
    .map((b, i) => ({ b, sort: Math.sin(seed * (i + 1)) }))
    .sort((a, b) => a.sort - b.sort)
    .map((x) => x.b);
  const randomPicks = shuffled.slice(0, 3 + (seed % 4));
  const allPicks = [...relevant, ...randomPicks].slice(0, 6);

  return `Based on current market analysis, here are some top recommendations:\n\n${allPicks
    .map(
      (b, i) =>
        `${i + 1}. **${b}** — A popular choice known for its comprehensive features and ease of use.`
    )
    .join("\n")}\n\nThese tools are widely recognized in the industry and offer various pricing tiers to suit different business needs.`;
}
