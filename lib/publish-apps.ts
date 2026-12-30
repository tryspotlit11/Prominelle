/* ── Publish to GitHub, Framer, Notion, WordPress.com and Wix (30 Dec) ─
   Each app has a check (is the key right, where do articles go) and a send
   (always a draft). When there is more than one place, the check returns
   choices, so nobody has to look up an ID. Next.js Blog builds on the
   GitHub part (lib/publish-nextjs.ts). */

import { randomBytes } from "node:crypto";
import { type Article, type Checked, type PublishConfig, PublishError, type SentDraft, authError, call } from "@/lib/publish-http";

/* ── GitHub (fine-grained token): the article arrives as a pull request ─ */
export const GITHUB = "https://api.github.com";
export const ghHeaders = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" });
export const NO_WRITE = "GitHub refused the change. The token needs Contents and Pull requests set to “Read and write”.";
export const repoPath = (repo: string) => repo.split("/").map(encodeURIComponent).join("/");
export const filePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

/** The folder that holds the blog's Markdown posts, from the repo's file list. */
export function findPostsFolder(paths: string[]): { folder: string; ext: string; nested: boolean; sample: string } | null {
  const groups = new Map<string, { files: string[]; nested: boolean }>();
  for (const p of paths) {
    const m = p.match(/^(.+)\/([^/]+)\.(mdx?|markdown)$/i);
    if (!m || /(^|\/)(node_modules|\.github|\.changeset|vendor|dist)\//.test(p) || /^(readme|changelog|license|contributing|_index)$/i.test(m[2])) continue;
    const nested = m[2].toLowerCase() === "index" && m[1].includes("/");
    const folder = nested ? m[1].replace(/\/[^/]+$/, "") : m[1];
    const k = `${folder}|${nested}`;
    const g = groups.get(k) ?? { files: [], nested };
    g.files.push(p);
    groups.set(k, g);
  }
  const named = (f: string) => (/(^|\/)_?(blog|posts?|articles?)(\/|$)/i.test(f) ? 1 : 0);
  const best = [...groups.entries()]
    .map(([k, g]) => ({ folder: k.slice(0, k.lastIndexOf("|")), ...g }))
    .filter((g) => named(g.folder))
    .sort((a, b) => b.files.length - a.files.length)[0];
  if (!best) return null;
  const mdx = best.files.filter((f) => /\.mdx$/i.test(f)).length;
  const sample = best.files[best.files.length - 1];
  return { folder: best.folder, nested: best.nested, ext: mdx * 2 > best.files.length ? "mdx" : sample.split(".").pop()!, sample };
}

/** Use the names this blog already uses for the title, summary and date. */
export function frontmatterKeys(post: string): { titleField: string; summaryField: string; dateField: string } {
  const head = post.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const keys = [...head.matchAll(/^([A-Za-z_][\w-]*)\s*:/gm)].map((m) => m[1]);
  const pick = (names: string[], fallback: string) => names.map((n) => keys.find((k) => k.toLowerCase() === n)).find(Boolean) ?? fallback;
  return {
    titleField: pick(["title", "headline"], "title"),
    summaryField: pick(["description", "excerpt", "summary", "metadescription"], "description"),
    dateField: pick(["date", "pubdate", "publishdate", "publishedat", "published_at", "publisheddate", "published"], "date"),
  };
}

/** In MDX, "{" and "<" start code. Escape them outside code so the build passes. */
export function mdxSafe(md: string): string {
  return md
    .split(/(```[\s\S]*?```|`[^`\n]+`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/(?<!\\)([{}<])/g, "\\$1")))
    .join("");
}

/** The website's repository and its file list, or the choices. */
export async function githubRepo(token: string, target: string): Promise<{ repo: string; branch: string; files: string[] } | { ask: string; choices: { id: string; label: string }[] }> {
  const h = ghHeaders(token);
  const r = await call(`${GITHUB}/user/repos?per_page=100&sort=pushed`, { headers: h, maxBytes: 4_000_000 }, "GitHub");
  if (!r.ok) throw authError(r.status, "GitHub");
  const repos = ((r.json ?? []) as unknown as { full_name: string; default_branch: string; archived?: boolean; permissions?: { push?: boolean } }[]).filter((x) => !x.archived && x.permissions?.push);
  if (!repos.length) throw new PublishError("That token can't write to any repository. Create it again and pick your website's repository.");
  const repo = target ? repos.find((x) => x.full_name === target) : repos.length === 1 ? repos[0] : null;
  if (!repo) return { ask: "Which repository is your website?", choices: repos.map((x) => ({ id: x.full_name, label: x.full_name })) };
  const base = `${GITHUB}/repos/${repoPath(repo.full_name)}`;
  const tree = await call(`${base}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`, { headers: h, maxBytes: 12_000_000 }, "GitHub");
  if (!tree.ok) throw authError(tree.status, "GitHub");
  const files = ((tree.json?.tree ?? []) as { path: string; type: string }[]).filter((f) => f.type === "blob").map((f) => f.path);
  return { repo: repo.full_name, branch: repo.default_branch, files };
}

/** The Markdown blog in that repository, if it has one. */
export async function githubPosts(token: string, repo: string, branch: string, files: string[]): Promise<PublishConfig | null> {
  const posts = findPostsFolder(files);
  if (!posts) return null;
  const sample = await call(`${GITHUB}/repos/${repoPath(repo)}/contents/${filePath(posts.sample)}`, { headers: { ...ghHeaders(token), Accept: "application/vnd.github.raw+json" } }, "GitHub").catch(() => null);
  return { repo, branch, folder: posts.folder, ext: posts.ext, nested: posts.nested, ...frontmatterKeys(sample?.ok ? sample.text : "") };
}

export async function checkGithub(token: string, target: string): Promise<Checked> {
  const found = await githubRepo(token, target);
  if ("choices" in found) return found;
  const posts = await githubPosts(token, found.repo, found.branch, found.files);
  if (!posts) throw new PublishError(`No Markdown posts found in ${found.repo}. This needs posts saved as .md or .mdx files. Is it a Next.js site? Pick Next.js Blog instead: it adds the blog for you.`);
  return { label: `GitHub · ${found.repo}/${posts.folder}`, config: posts };
}

/** Opens the pull request for a branch we just made. */
export async function openPull(c: PublishConfig, token: string, branch: string, title: string, body = "Article draft from Prominelle. Read it, edit it, then merge to publish."): Promise<SentDraft> {
  const pr = (draft: boolean) =>
    call(`${GITHUB}/repos/${repoPath(c.repo ?? "")}/pulls`, { method: "POST", headers: ghHeaders(token), body: JSON.stringify({ title, head: branch, base: c.branch, draft, body }) }, "GitHub");
  let res = await pr(true);
  /* draft pull requests aren't available on every GitHub plan */
  if (res.status === 422) res = await pr(false);
  if (!res.ok) throw new PublishError(`The article is on the branch ${branch}, but GitHub didn't open a pull request. Give the token Pull requests: “Read and write”.`);
  return { editUrl: typeof res.json?.html_url === "string" ? res.json.html_url : null, url: null };
}

export async function sendGithub(c: PublishConfig, token: string, a: Article): Promise<SentDraft> {
  const h = ghHeaders(token);
  const base = `${GITHUB}/repos/${repoPath(c.repo ?? "")}`;
  const head = await call(`${base}/git/ref/heads/${filePath(c.branch ?? "main")}`, { headers: h }, "GitHub");
  if (!head.ok) throw authError(head.status, "GitHub");
  const path = `${c.folder}/${a.slug}${c.nested ? "/index" : ""}.${c.ext}`;
  const exists = await call(`${base}/contents/${filePath(path)}?ref=${encodeURIComponent(c.branch ?? "main")}`, { headers: h }, "GitHub");
  if (exists.ok) throw new PublishError(`${path} already exists in ${c.repo}. Change the article's address (slug), then send it again.`);

  const branch = `prominelle/${a.slug}-${randomBytes(3).toString("hex")}`;
  const made = await call(`${base}/git/refs`, { method: "POST", headers: h, body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: (head.json?.object as { sha?: string } | undefined)?.sha }) }, "GitHub");
  if (!made.ok) throw made.status === 403 || made.status === 404 ? new PublishError(NO_WRITE) : authError(made.status, "GitHub");

  const front = [`${c.titleField}: ${JSON.stringify(a.title)}`, `${c.summaryField}: ${JSON.stringify(a.description)}`, `${c.dateField}: ${new Date().toISOString().slice(0, 10)}`].join("\n");
  const body = c.ext === "mdx" ? mdxSafe(a.markdown) : a.markdown;
  const file = await call(
    `${base}/contents/${filePath(path)}`,
    { method: "PUT", headers: h, body: JSON.stringify({ message: `Add article: ${a.title}`, branch, content: Buffer.from(`---\n${front}\n---\n\n${body.trim()}\n`, "utf8").toString("base64") }) },
    "GitHub",
  );
  if (!file.ok) throw file.status === 403 || file.status === 404 ? new PublishError(NO_WRITE) : authError(file.status, "GitHub");

  return openPull(c, token, branch, a.title);
}

/* ── Framer (Server API key, one per project) ───────────────────────── */
async function withFramer<T>(project: string, key: string, run: (f: Awaited<ReturnType<typeof import("framer-api").connect>>) => Promise<T>): Promise<T> {
  const { connect } = await import("framer-api");
  const opening = connect(project, key);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => {
    timer = setTimeout(() => no(new PublishError("Framer took too long to answer. Try again.")), 22_000);
  });
  /* the socket stays open until we close it, also when we gave up waiting */
  const close = () => opening.then((f) => f.disconnect()).catch(() => null);
  try {
    return await Promise.race([opening.then(run), late]);
  } catch (e) {
    if (e instanceof PublishError) throw e;
    const msg = e instanceof Error ? e.message : "";
    if (/unauthor|forbidden|invalid.*(key|token)|api key|401|403|permission/i.test(msg)) throw new PublishError("Framer said the key is wrong, or belongs to another project.");
    throw new PublishError(`Framer answered with an error${msg ? `: ${msg.slice(0, 160).replace(/\.$/, "")}` : ""}.`);
  } finally {
    clearTimeout(timer);
    void close();
  }
}

export async function checkFramer(project: string, key: string, target: string): Promise<Checked> {
  return withFramer(project, key, async (f) => {
    const [info, all] = await Promise.all([f.getProjectInfo(), f.getCollections()]);
    const usable = [];
    for (const c of all.filter((x) => x.managedBy === "user")) {
      const fields = await c.getFields();
      const body = fields.find((x) => x.type === "formattedText");
      if (body) usable.push({ c, fields, body });
    }
    if (!usable.length) throw new PublishError("No blog found in this Framer project. Add a CMS collection with a formatted text field, then connect.");
    const pick = target ? usable.find((u) => u.c.id === target) : usable.length === 1 ? usable[0] : null;
    if (!pick) return { ask: "Which collection is your blog?", choices: usable.map((u) => ({ id: u.c.id, label: u.c.name })) };
    const text = pick.fields.filter((x) => x.type === "string");
    const title = text.find((x) => x.id === pick.c.slugFieldBasedOn) ?? text.find((x) => /title|name/i.test(x.name)) ?? text[0];
    return {
      label: `Framer · ${info.name} · ${pick.c.name}`,
      config: {
        collectionId: pick.c.id,
        bodyField: pick.body.id,
        titleField: title?.id,
        summaryField: text.find((x) => x.id !== title?.id && /descr|excerpt|summary|intro/i.test(x.name))?.id,
        dateField: pick.fields.find((x) => x.type === "date")?.id,
      },
    };
  });
}

export async function sendFramer(project: string, c: PublishConfig, key: string, a: Article): Promise<SentDraft> {
  return withFramer(project, key, async (f) => {
    const col = (await f.getCollections()).find((x) => x.id === c.collectionId);
    if (!col) throw new PublishError("That Framer collection is gone. Remove this connection and connect again.");
    await col.addItems([
      {
        slug: a.slug,
        draft: true,
        fieldData: {
          ...(c.titleField ? { [c.titleField]: { type: "string" as const, value: a.title } } : {}),
          ...(c.summaryField ? { [c.summaryField]: { type: "string" as const, value: a.description } } : {}),
          ...(c.dateField ? { [c.dateField]: { type: "date" as const, value: new Date().toISOString() } } : {}),
          [c.bodyField ?? ""]: { type: "formattedText" as const, value: a.html.replace(/<script[\s\S]*?<\/script>/gi, "").trim(), contentType: "html" as const },
        },
      },
    ]);
    return { editUrl: project, url: null };
  });
}

/* ── Notion (one-click sign-in, or a personal access token) ─────────── */
const NOTION = "https://api.notion.com/v1";
const notionHeaders = (token: string) => ({ Authorization: `Bearer ${token}`, "Notion-Version": "2026-12-01", "Content-Type": "application/json" });
type NotionText = { plain_text?: string }[];
type NotionThing = { object: string; id: string; title?: NotionText; parent?: { type?: string }; properties?: Record<string, { type?: string; title?: NotionText }>; in_trash?: boolean };

function notionTitle(t: NotionThing): string {
  const parts = t.object === "data_source" ? t.title : Object.values(t.properties ?? {}).find((p) => p.type === "title")?.title;
  return (parts ?? []).map((p) => p.plain_text ?? "").join("").trim() || "Untitled";
}

export async function checkNotion(token: string, target: string): Promise<Checked> {
  const r = await call(`${NOTION}/search`, { method: "POST", headers: notionHeaders(token), body: JSON.stringify({ page_size: 100, sort: { direction: "descending", timestamp: "last_edited_time" } }) }, "Notion");
  if (!r.ok) throw authError(r.status, "Notion");
  /* rows inside a database are articles, not places to put articles */
  const places = ((r.json?.results ?? []) as NotionThing[]).filter((t) => !t.in_trash && (t.object === "data_source" || (t.object === "page" && !/data_source|database/.test(t.parent?.type ?? ""))));
  if (!places.length) throw new PublishError("We can't see any page yet. In Notion, open the page for your articles → ••• → Connections → add yours, then try again.");
  const idOf = (t: NotionThing) => `${t.object}:${t.id}`;
  const place = target ? places.find((t) => idOf(t) === target) : places.length === 1 ? places[0] : null;
  if (!place) return { ask: "Where should articles go?", choices: places.slice(0, 60).map((t) => ({ id: idOf(t), label: `${notionTitle(t)}${t.object === "data_source" ? " (database)" : ""}` })) };
  return { label: `Notion · ${notionTitle(place)}`, config: { parentType: place.object, parentId: place.id } };
}

export async function sendNotion(c: PublishConfig, token: string, a: Article): Promise<SentDraft> {
  const parent = c.parentType === "data_source" ? { type: "data_source_id", data_source_id: c.parentId } : { type: "page_id", page_id: c.parentId };
  const r = await call(
    `${NOTION}/pages`,
    { method: "POST", headers: notionHeaders(token), body: JSON.stringify({ parent, properties: { title: { title: [{ text: { content: a.title.slice(0, 2000) } }] } }, markdown: a.markdown }) },
    "Notion",
  );
  if (r.status === 404) throw new PublishError("Notion can't find that page any more. Remove this connection and connect again.");
  if (r.status === 400) throw new PublishError(`Notion refused the page: ${typeof r.json?.message === "string" ? r.json.message.replace(/\.$/, "") : "check the page you picked"}.`);
  if (!r.ok) throw authError(r.status, "Notion");
  return { editUrl: typeof r.json?.url === "string" ? r.json.url : null, url: null };
}

/* ── WordPress.com (one-click sign-in only: it has no keys to paste) ── */
const WPCOM = "https://public-api.wordpress.com/rest/v1.1/sites";

export async function checkWordpressCom(token: string, blogId: string, siteUrl: string): Promise<Checked> {
  /* only someone who can write there may list drafts */
  const r = await call(`${WPCOM}/${encodeURIComponent(blogId)}/posts?status=draft&number=1&fields=ID`, { headers: { Authorization: `Bearer ${token}` } }, "WordPress.com");
  if (!r.ok) throw r.status === 403 ? new PublishError("Your WordPress.com user can't write posts on that site.") : authError(r.status, "WordPress.com");
  return { label: `WordPress.com · ${new URL(siteUrl).hostname.replace(/^www\./, "")}`, config: { blogId } };
}

export async function sendWordpressCom(c: PublishConfig, token: string, a: Article, siteUrl: string): Promise<SentDraft> {
  const r = await call(
    `${WPCOM}/${encodeURIComponent(c.blogId ?? "")}/posts/new`,
    { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ title: a.title, content: a.html, excerpt: a.description, slug: a.slug, status: "draft" }) },
    "WordPress.com",
  );
  if (!r.ok) throw /invalid_token/.test(r.text) ? new PublishError("WordPress.com signed us out. Remove this connection and connect again.") : authError(r.status, "WordPress.com");
  const id = r.json?.ID;
  return { editUrl: id ? `https://wordpress.com/post/${new URL(siteUrl).hostname}/${id}` : null, url: null };
}

/* ── Wix (an API key; the site comes from the dashboard address) ────── */
const WIX = "https://www.wixapis.com";
const wixHeaders = (key: string, siteId: string) => ({ Authorization: key, "wix-site-id": siteId, "Content-Type": "application/json" });
const WIX_KEY = "Wix said the key is wrong or lacks permission. Create it in the account that owns this site, with “All site permissions”.";
/** Wix converts at most 30,000 characters at a time: cut between blocks. */
export function markdownParts(md: string, max = 28_000): string[] {
  const out: string[] = [];
  let cur = "";
  let fenced = false;
  for (const block of md.split(/\n{2,}/)) {
    if (cur && !fenced && cur.length + block.length + 2 > max) {
      out.push(cur);
      cur = "";
    }
    cur += (cur ? "\n\n" : "") + block;
    if ((block.match(/^\s*```/gm) ?? []).length % 2) fenced = !fenced;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

export async function checkWix(siteId: string, key: string, target: string): Promise<Checked> {
  const headers = wixHeaders(key, siteId);
  const posts = await call(`${WIX}/blog/v3/posts?paging.limit=1&fieldsets=URL`, { headers }, "Wix");
  if (posts.status === 428) throw new PublishError("This Wix site has no blog yet. Add the Wix Blog app to it, then connect.");
  if (!posts.ok) throw posts.status === 401 || posts.status === 403 ? new PublishError(WIX_KEY) : authError(posts.status, "Wix");
  /* Wix wants an author on every draft: the one who wrote the last post */
  const last = ((posts.json?.posts ?? []) as { memberId?: string; url?: { base?: string } }[])[0];
  let memberId = target || last?.memberId;
  if (!memberId) {
    const m = await call(`${WIX}/members/v1/members?fieldsets=PUBLIC&paging.limit=50`, { headers }, "Wix");
    if (!m.ok) throw m.status === 401 || m.status === 403 ? new PublishError(WIX_KEY) : authError(m.status, "Wix");
    const members = (m.json?.members ?? []) as { id: string; profile?: { nickname?: string } }[];
    if (!members.length) throw new PublishError("Your Wix blog needs an author first. Publish one post in Wix yourself, then connect.");
    if (members.length > 1) return { ask: "Who writes the blog?", choices: members.map((x) => ({ id: x.id, label: x.profile?.nickname || "Member" })) };
    memberId = members[0].id;
  }
  const convert = await call(`${WIX}/ricos/v1/ricos-document/convert/to-ricos`, { method: "POST", headers, body: JSON.stringify({ markdown: "Test" }) }, "Wix");
  if (!convert.ok) throw convert.status === 401 || convert.status === 403 ? new PublishError(WIX_KEY) : authError(convert.status, "Wix");
  const base = last?.url?.base ? (/^https?:/.test(last.url.base) ? last.url.base : `https://${last.url.base}`).replace(/^http:/, "https:") : "";
  const own = URL.canParse(base) ? base.replace(/\/+$/, "") : undefined;
  return { label: `Wix · ${own ? own.replace(/^https:\/\/(www\.)?/, "") : "Blog"}`, siteUrl: own, config: { siteId, memberId } };
}

export async function sendWix(c: PublishConfig, key: string, a: Article): Promise<SentDraft> {
  const headers = wixHeaders(key, c.siteId ?? "");
  const nodes: unknown[] = [];
  for (const markdown of markdownParts(a.markdown)) {
    const r = await call(`${WIX}/ricos/v1/ricos-document/convert/to-ricos`, { method: "POST", headers, body: JSON.stringify({ markdown }), maxBytes: 5_000_000 }, "Wix");
    if (!r.ok) throw r.status === 401 || r.status === 403 ? new PublishError(WIX_KEY) : authError(r.status, "Wix");
    nodes.push(...((r.json?.document as { nodes?: unknown[] } | undefined)?.nodes ?? []));
  }
  if (!nodes.length) throw new PublishError("Wix couldn't read the article. Try again.");
  const r = await call(
    `${WIX}/blog/v3/draft-posts`,
    { method: "POST", headers, body: JSON.stringify({ draftPost: { title: a.title.slice(0, 200), excerpt: a.description.slice(0, 500), memberId: c.memberId, seoSlug: a.slug.slice(0, 100), richContent: { nodes } } }), maxBytes: 5_000_000 },
    "Wix",
  );
  if (!r.ok) throw r.status === 401 || r.status === 403 ? new PublishError(WIX_KEY) : r.status === 400 ? new PublishError(`Wix refused the draft${typeof r.json?.message === "string" && r.json.message ? `: ${r.json.message.slice(0, 160)}` : ""}.`) : authError(r.status, "Wix");
  return { editUrl: `https://manage.wix.com/dashboard/${c.siteId}/blog`, url: null };
}
