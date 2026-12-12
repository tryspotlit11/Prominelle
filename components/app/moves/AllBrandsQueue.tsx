import Link from "next/link";
import Card from "@/components/app/report/Card";
import { EmptyState, FOCUS } from "@/components/app/features/ui";
import { TYPE_NAME, type Move, type MoveType } from "@/lib/moves/types";
import { MoveStatus } from "./parts";

/* All brands, one queue (Trakkr's agency queue): this week's moves and
   the ones being measured, grouped by kind of move, so an agency can do
   "Get on a page ChatGPT reads (4 brands)" in one sitting. */

const ORDER: MoveType[] = ["unblock", "cited_page", "answer_page", "fix_fact", "reviews", "hub"];

export default function AllBrandsQueue({ moves, week, clients }: { moves: Move[]; week: string; clients: { domain: string; name: string }[] }) {
  const nameOf = new Map(clients.map((c) => [c.domain, c.name]));
  const live = moves.filter((m) => (m.pickedWeek === week && (m.status === "new" || m.status === "in_progress")) || m.status === "measuring");
  if (live.length === 0) {
    return <EmptyState title="No moves across your brands yet">Open This week for each brand once; its moves then show here too.</EmptyState>;
  }
  return (
    <div className="flex flex-col gap-4">
      {ORDER.map((type) => {
        const list = live.filter((m) => m.type === type);
        if (list.length === 0) return null;
        const brands = new Set(list.map((m) => m.domain)).size;
        return (
          <Card key={type} id={`all-${type}`} title={`${TYPE_NAME[type]} (${brands} ${brands === 1 ? "brand" : "brands"})`} bodyClassName="pb-2">
            <ul>
              {list.map((m) => (
                <li key={m.id} className="border-t border-white/[0.06]">
                  <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-white/[0.02] sm:px-6 ${FOCUS}`}>
                    <span className="w-36 shrink-0 truncate text-[12px] text-ink-muted">{nameOf.get(m.domain) ?? m.domain}</span>
                    <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{m.title}</span>
                    <MoveStatus m={m} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
