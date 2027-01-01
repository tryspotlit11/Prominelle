/* Shared by every publishing app (lib/publish.ts, lib/publish-apps.ts):
   the guarded request, plain-English errors and the common shapes. */

import { safeFetch } from "@/lib/net-guard";

export interface Article {
  title: string;
  slug: string;
  html: string;
  markdown: string;
  description: string;
  question: string;
}

export interface SentDraft {
  /** Where the founder opens the draft to review and publish. */
  editUrl: string | null;
  /** The future public address, when the CMS knows it. */
  url: string | null;
  /** The post itself and when it last changed there (WordPress). */
  postId?: string;
  modified?: string;
}

export interface PublishConfig {
  username?: string;
  collectionId?: string;
  bodyField?: string;
  titleField?: string;
  summaryField?: string;
  dateField?: string;
  /** GitHub: where posts live and how they look. */
  repo?: string;
  branch?: string;
  folder?: string;
  ext?: string;
  /** One folder per post (my-post/index.md). */
  nested?: boolean;
  /** Next.js: the blog we add ourselves (its app folder and address). */
  appDir?: string;
  route?: string;
  /** Shopify and WordPress.com. */
  blogId?: string;
  /** Notion: "page" or "data_source", and its id. */
  parentType?: string;
  parentId?: string;
  /** Wix. */
  siteId?: string;
  memberId?: string;
  /** Connected by signing in: the saved secret is { t: token, r?: refresh }. */
  oauth?: boolean;
  /** The founder turned on publishing from here (WordPress, off by default). */
  allowPublish?: boolean;
}

export type Choice = { id: string; label: string };
/** The details work: either we know where articles go, or the person picks. */
export type Checked = { label: string; config: PublishConfig; siteUrl?: string } | { ask: string; choices: Choice[] };

export class PublishError extends Error {}

export async function call(url: string, init: { method?: string; headers?: Record<string, string>; body?: string; maxBytes?: number }, what: string) {
  const res = await safeFetch(url, { timeoutMs: 20_000, maxBytes: init.maxBytes ?? 1_000_000, redirectsLeft: 2, method: init.method, headers: init.headers, body: init.body }).catch((e: unknown) => {
    throw new PublishError(`Couldn't reach ${what}${e instanceof Error && /private|blocked|Invalid/i.test(e.message) ? " (that address isn't allowed)" : ""}.`);
  });
  let json: unknown = null;
  try {
    json = res.body ? JSON.parse(res.body) : null;
  } catch {
    json = null;
  }
  return { ok: res.ok, status: res.status, json: json as Record<string, unknown> | null, text: res.body, finalUrl: res.finalUrl };
}

export function authError(status: number, what: string): PublishError {
  if (status === 401 || status === 403) return new PublishError(`${what} said the key or password is wrong, or lacks permission.`);
  if (status === 404) return new PublishError(`${what} didn't answer at that address. Check it.`);
  if (status === 429) return new PublishError(`${what} is busy. Try again in a minute.`);
  return new PublishError(`${what} answered with an error (HTTP ${status}).`);
}
