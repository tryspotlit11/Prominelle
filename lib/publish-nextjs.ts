/* ── Next.js Blog (30 Dec) ────────────────────────────────────────────
   For sites built in Next.js. One GitHub token, no package to install and
   no key on their server. The first article's pull request also adds the
   blog itself: a list page and an article page that read files from
   content/<blog>/, rendered on the server so AI can read them. Later
   articles add one file. If the site already keeps Markdown posts, we use
   those. Nothing is live until the founder merges. */

import { randomBytes } from "node:crypto";
import { GITHUB, NO_WRITE, filePath, ghHeaders, githubPosts, githubRepo, openPull, repoPath } from "@/lib/publish-apps";
import { type Article, type Checked, type PublishConfig, PublishError, type SentDraft, authError, call } from "@/lib/publish-http";

/** Where a blog fits in this Next.js project, from its file list. */
export function findNextApp(files: string[]): { root: string; appDir: string; route: string } | { problem: string } {
  const rank = (group: string) => (!group ? 0 : /marketing|site|public|www|landing|home/i.test(group) ? 1 : /app|dash|auth|admin|account|portal/i.test(group) ? 3 : 2);
  const layouts = files
    .map((f) => f.match(/^((?:.*?\/)??)((?:src\/)?app\/)((?:\([^/]+\)\/)?)layout\.(?:[jt]sx?)$/))
    .filter((m): m is RegExpMatchArray => Boolean(m) && files.includes(`${m![1]}package.json`))
    /* a shallow project first; in it the top layout, then the public pages' (group) */
    .sort((a, b) => a[1].split("/").length - b[1].split("/").length || rank(a[3]) - rank(b[3]));
  const m = layouts[0];
  if (!m) return { problem: files.some((f) => /(^|\/)pages\/_?(app|index)\.[jt]sx?$/.test(f)) ? "This site uses the older Next.js pages folder. We need the app folder." : "We couldn't find a Next.js site in that repository. We need the app folder with a layout file." };
  const root = m[1];
  const appRoot = `${root}${m[2]}`;
  const appDir = `${appRoot}${m[3]}`.replace(/\/$/, "");
  const taken = (route: string) =>
    files.some((f) => (f.startsWith(appRoot) && f.slice(appRoot.length).replace(/\([^/]+\)\//g, "").startsWith(`${route}/`)) || f.startsWith(`${root}pages/${route}`) || f.startsWith(`${root}src/pages/${route}`));
  for (const route of ["blog", "articles"]) {
    if (files.includes(`${appDir}/${route}/prominelle-posts.js`) || !taken(route)) return { root, appDir, route };
  }
  return { problem: "This site already has pages at /blog and /articles, written in code. Connect your AI below and ask it to add the article." };
}

export async function checkNextjs(token: string, target: string): Promise<Checked> {
  const found = await githubRepo(token, target);
  if ("choices" in found) return found;
  const { repo, branch, files } = found;
  const pkgs = files.filter((f) => /(^|\/)package\.json$/.test(f) && !f.includes("node_modules/"));
  const app = findNextApp(files);
  const pkgPath = "root" in app ? `${app.root}package.json` : pkgs[0];
  const pkg = pkgPath ? await call(`${GITHUB}/repos/${repoPath(repo)}/contents/${filePath(pkgPath)}`, { headers: { ...ghHeaders(token), Accept: "application/vnd.github.raw+json" } }, "GitHub") : null;
  if (!pkg?.ok || !/"next"\s*:/.test(pkg.text)) throw new PublishError(`${repo} doesn't look like a Next.js site. Pick another repository, or use GitHub or Webhook instead.`);
  const posts = await githubPosts(token, repo, branch, files);
  if (posts) return { label: `Next.js · ${repo}/${posts.folder}`, config: posts };
  if ("problem" in app) throw new PublishError(app.problem);
  return { label: `Next.js · ${repo} · /${app.route}`, config: { repo, branch, appDir: app.appDir, route: app.route, folder: `${app.root}content/${app.route}` } };
}

export async function sendNextjs(c: PublishConfig, token: string, a: Article): Promise<SentDraft> {
  const h = ghHeaders(token);
  const base = `${GITHUB}/repos/${repoPath(c.repo ?? "")}`;
  const has = async (path: string) => (await call(`${base}/contents/${filePath(path)}?ref=${encodeURIComponent(c.branch ?? "main")}`, { headers: h }, "GitHub")).status === 200;
  const head = await call(`${base}/git/ref/heads/${filePath(c.branch ?? "main")}`, { headers: h }, "GitHub");
  if (!head.ok) throw authError(head.status, "GitHub");
  const parent = (head.json?.object as { sha?: string } | undefined)?.sha;
  const path = `${c.folder}/${a.slug}.json`;
  const blogDir = `${c.appDir}/${c.route}`;
  const [exists, ready] = await Promise.all([has(path), has(`${blogDir}/prominelle-posts.js`)]);
  if (exists) throw new PublishError(`${path} already exists in ${c.repo}. Change the article's address (slug), then send it again.`);

  const post = { title: a.title, description: a.description, date: new Date().toISOString().slice(0, 10), html: a.html.replace(/<script[\s\S]*?<\/script>/gi, "").trim() };
  const files: Record<string, string> = { [path]: `${JSON.stringify(post, null, 2)}\n`, ...(ready ? {} : blogStarter(blogDir, c.route ?? "blog")) };
  const branch = `prominelle/${a.slug}-${randomBytes(3).toString("hex")}`;
  const step = async (url: string, body: object) => {
    const r = await call(`${base}/${url}`, { method: "POST", headers: h, body: JSON.stringify(body) }, "GitHub");
    if (!r.ok) throw r.status === 403 || r.status === 404 ? new PublishError(NO_WRITE) : authError(r.status, "GitHub");
    return r.json as { sha?: string };
  };
  const tree = await step("git/trees", { base_tree: parent, tree: Object.entries(files).map(([p, content]) => ({ path: p, mode: "100644", type: "blob", content })) });
  const commit = await step("git/commits", { message: ready ? `Add article: ${a.title}` : `Add a blog and the article: ${a.title}`, tree: tree.sha, parents: [parent] });
  await step("git/refs", { ref: `refs/heads/${branch}`, sha: commit.sha });
  return openPull(c, token, branch, a.title, ready ? undefined : `This adds a blog at /${c.route} and its first article. Articles are files in ${c.folder}. Merge to publish.`);
}

/** The blog itself. Plain .js with no packages, so it builds in any
    Next.js 13+ project, TypeScript or not. Colors and font come from the site. */
export function blogStarter(dir: string, route: string): Record<string, string> {
  const name = route === "blog" ? "Blog" : "Articles";
  return {
    [`${dir}/prominelle-posts.js`]: `import fs from "node:fs";
import path from "node:path";

/* Every article is one .json file in content/${route}. */
const folder = path.join(process.cwd(), "content", "${route}");

export function getPosts() {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ slug: file.slice(0, -5), ...JSON.parse(fs.readFileSync(path.join(folder, file), "utf8")) }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
`,
    [`${dir}/page.js`]: `import Link from "next/link";
import { formatDate, getPosts } from "./prominelle-posts";
import styles from "./prominelle-blog.module.css";

export const metadata = { title: "${name}" };

export default function BlogPage() {
  return (
    <main className={styles.page}>
      <h1>${name}</h1>
      <ul className={styles.list}>
        {getPosts().map((post) => (
          <li key={post.slug}>
            <Link href={\`/${route}/\${post.slug}\`}>
              <h2>{post.title}</h2>
            </Link>
            <p>{post.description}</p>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
    [`${dir}/[slug]/page.js`]: `import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPosts } from "../prominelle-posts";
import styles from "../prominelle-blog.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPosts().find((p) => p.slug === slug);
  if (!post) return {};
  return { title: post.title, description: post.description, openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date } };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const post = getPosts().find((p) => p.slug === slug);
  if (!post) notFound();
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.description, datePublished: post.date };
  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\\\u003c") }} />
      <Link href="/${route}">← ${name}</Link>
      <article>
        <h1>{post.title}</h1>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <div className={styles.body} dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
    </main>
  );
}
`,
    [`${dir}/prominelle-blog.module.css`]: `.page { max-width: 44rem; margin: 0 auto; padding: 4rem 1.25rem; line-height: 1.7; }
.page h1 { font-size: 2.25rem; line-height: 1.2; font-weight: 700; margin: 0.75rem 0; }
.page time { font-size: 0.875rem; opacity: 0.7; }
.list { list-style: none; margin: 2rem 0 0; padding: 0; display: grid; gap: 2rem; }
.list h2 { font-size: 1.375rem; line-height: 1.3; font-weight: 600; margin: 0; }
.list p { margin: 0.375rem 0; }
.body { margin-top: 2rem; }
.body h2 { font-size: 1.5rem; line-height: 1.3; font-weight: 600; margin: 2.25rem 0 0.75rem; }
.body h3 { font-size: 1.2rem; line-height: 1.4; font-weight: 600; margin: 1.75rem 0 0.5rem; }
.body p, .body ul, .body ol, .body blockquote, .body pre { margin: 1rem 0; }
.body ul { list-style: disc; padding-left: 1.5rem; }
.body ol { list-style: decimal; padding-left: 1.5rem; }
.body a { text-decoration: underline; }
.body img { max-width: 100%; height: auto; }
.body table { display: block; overflow-x: auto; border-collapse: collapse; margin: 1.5rem 0; }
.body th, .body td { border: 1px solid rgb(128 128 128 / 0.35); padding: 0.5rem 0.75rem; text-align: left; vertical-align: top; }
.body pre { overflow-x: auto; }
.body blockquote { border-left: 3px solid rgb(128 128 128 / 0.5); padding-left: 1rem; }
`,
  };
}
