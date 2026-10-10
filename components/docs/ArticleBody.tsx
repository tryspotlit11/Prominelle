import Blocks from "@/components/docs/Blocks";
import type { DocSection } from "@/lib/docs/types";

/* The sections of a doc or guide: an anchored H2 (with a "#" link on
   hover, so any heading can be shared), an optional time label, then the
   blocks. scroll-mt keeps headings clear of the sticky bar. */
export default function ArticleBody({ sections }: { sections: DocSection[] }) {
  return (
    <div className="flex flex-col gap-14">
      {sections.map((s) => (
        <section key={s.id} aria-labelledby={s.id}>
          <h2 id={s.id} className="group scroll-mt-24 text-title-24 text-ink">
            <a href={`#${s.id}`} className="relative">
              {s.title}
              <span
                aria-hidden
                className="absolute -left-6 top-0 hidden text-ink-faint opacity-0 transition-opacity group-hover:opacity-100 sm:inline"
              >
                #
              </span>
            </a>
            {s.time && <span className="ml-3 align-middle text-body-13 font-[400] text-ink-muted">{s.time}</span>}
          </h2>
          <div className="mt-5">
            <Blocks blocks={s.blocks} />
          </div>
        </section>
      ))}
    </div>
  );
}
