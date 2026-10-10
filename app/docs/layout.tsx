import type { ReactNode } from "react";
import DocsFrame, { type SidebarGroup } from "@/components/docs/DocsFrame";
import { DOCS, DOC_GROUPS } from "@/lib/docs";
import { GUIDES } from "@/lib/guides";
import { docEntry, guideEntry } from "@/lib/docs/meta";

/* Static: the sidebar and the search index are built from the content files
   at build time. Bodies are trimmed so the index stays small on every page. */
const groups: SidebarGroup[] = DOC_GROUPS.map((g) => ({
  label: g.label,
  items: DOCS.filter((d) => d.group === g.id).map((d) => ({
    title: d.title,
    href: `/docs/${d.slug}`,
    icon: d.icon,
  })),
})).filter((g) => g.items.length > 0);

const labelOf = (id: string) => DOC_GROUPS.find((g) => g.id === id)?.label ?? "Docs";

const index = [
  ...DOCS.map((d) => docEntry(d, labelOf(d.group))),
  ...GUIDES.map(guideEntry),
].map((e) => ({ ...e, body: e.body.slice(0, 2400) }));

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsFrame groups={groups} index={index}>
      {children}
    </DocsFrame>
  );
}
