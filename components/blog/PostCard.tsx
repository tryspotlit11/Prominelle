import Link from "next/link";
import Cover from "@/components/blog/Cover";
import ProminelleMark from "@/components/chrome/ProminelleMark";
import { formatDate, guideHref, readingMinutes } from "@/lib/docs/meta";
import type { Guide } from "@/lib/docs/types";

/* Blog card (Peec + Trakkr): product cover on top, then "CATEGORY · date ·
   N min", a bold title, a two-line excerpt and the author. The whole card
   is one link. */
export default function PostCard({ post }: { post: Guide }) {
  return (
    <Link
      href={guideHref(post)}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#0d0d0d] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/[0.16]"
    >
      {post.cover && <Cover name={post.cover} slug={post.slug} className="border-b border-white/[0.06]" />}
      <div className="flex flex-1 flex-col p-6">
        <PostMeta post={post} />
        <h3 className="mt-3 text-title-20 leading-snug text-ink">{post.title}</h3>
        <p className="mt-2.5 line-clamp-2 text-body-15 leading-[1.6] text-ink-muted">{post.excerpt}</p>
        <div className="mt-auto pt-6">
          <Author post={post} />
        </div>
      </div>
    </Link>
  );
}

export function PostMeta({ post }: { post: Guide }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-muted">
      <span className="font-mono uppercase tracking-[0.08em] text-accent">{post.category}</span>
      <span aria-hidden>·</span>
      <time dateTime={post.published}>{formatDate(post.published)}</time>
      <span aria-hidden>·</span>
      <span>{readingMinutes(post.sections, post.excerpt)} min read</span>
    </p>
  );
}

export function Author({ post, large = false }: { post: Guide; large?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className={`flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-ink ${
          large ? "h-10 w-10" : "h-8 w-8"
        }`}
      >
        <ProminelleMark className={large ? "h-4.5 w-4.5" : "h-3.5 w-3.5"} />
      </span>
      <span className="leading-tight">
        <span className={`block font-[500] text-ink ${large ? "text-body-15" : "text-body-13"}`}>{post.author.name}</span>
        <span className="block text-[12px] text-ink-muted">{post.author.role}</span>
      </span>
    </span>
  );
}
