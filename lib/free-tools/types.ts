/* Shapes shared by the free tools on /tools/[slug]. One result format for
   every server tool, so one component can draw all of them. */

export type Tone = "pass" | "warn" | "fail" | "info";

export type CheckItem = { tone: Tone; label: string; detail?: string; fix?: string };

export type Block =
  | { kind: "checks"; title: string; items: CheckItem[]; more?: number }
  | { kind: "table"; title: string; note?: string; columns: string[]; rows: string[][]; csv?: string; more?: number }
  | { kind: "code"; title: string; note?: string; content: string; filename?: string }
  | { kind: "list"; title: string; note?: string; items: string[]; more?: number }
  | { kind: "text"; title: string; note?: string; content: string }
  | { kind: "snippet"; title: string; url: string; heading: string; description: string }
  | { kind: "note"; tone: Tone; text: string };

export type ToolResult = {
  headline: string;
  sub?: string;
  score?: number;
  stats?: { label: string; value: string }[];
  blocks: Block[];
  /** plain values another tool's form can pick up */
  data?: Record<string, string>;
};

export type Field = {
  name: string;
  label: string;
  type: "url" | "text" | "textarea" | "select" | "image";
  placeholder?: string;
  options?: string[];
  optional?: boolean;
  max?: number;
  help?: string;
};

export type Category = "ai-visibility" | "seo" | "keywords" | "content" | "domain" | "writing";

export type FreeTool = {
  slug: string;
  /** Plain name, as people search it. Also the H1. */
  name: string;
  category: Category;
  /** <title> without the brand */
  title: string;
  description: string;
  /** one line on the hub card */
  line: string;
  lede: string;
  /** server = runs on /api/tools/run; ai = same route, writes with a model;
      widget = runs fully in the browser (components/free-tools/widgets) */
  mode: "server" | "ai" | "widget";
  fields?: Field[];
  cta?: string;
  steps: [title: string, body: string][];
  sections: { h: string; p: string[]; list?: string[] }[];
  /** what the result can't tell you */
  limits: string;
  faq: [q: string, a: string][];
  related: string[];
};

/** The deeper part of a tool's page (lib/free-tools/guides). Written by hand
    for each tool; scripts/check-free-tools.mjs checks that nothing repeats. */
export type Guide = {
  /** "What is X?" The first paragraph must answer alone: it is what gets quoted. */
  what: { h: string; p: string[] };
  /** the words and numbers in the result */
  read?: [term: string, meaning: string][];
  uses: [title: string, body: string][];
  improve: { h: string; items: [title: string, body: string][] };
  mistakes: string[];
  faq: [q: string, a: string][];
  /** blog slugs */
  blog?: string[];
  /** inputs a visitor can try with one click. The first one is also the saved example. */
  tries?: { label: string; values: Record<string, string> }[];
};
