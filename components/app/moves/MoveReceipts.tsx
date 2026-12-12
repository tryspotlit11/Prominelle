import Link from "next/link";
import Card from "@/components/app/report/Card";
import { FOCUS, LINK } from "@/components/app/features/ui";
import type { Move } from "@/lib/moves/types";
import { BeforeAfter, MoveStatus } from "./parts";

/* Results: the receipts of moves (This week), above the page results. */
export default function MoveReceipts({ moves }: { moves: Move[] }) {
  const list = moves
    .filter((m) => m.status === "measuring" || m.status === "done")
    .sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""))
    .slice(0, 12);
  if (list.length === 0) return null;
  const worked = list.filter((m) => m.verdict === "worked").length;
  return (
    <Card
      id="move-receipts"
      title="Move receipts"
      description={`${worked} worked so far. Each move's own questions, before vs after.`}
      actions={<Link href="/app/moves" className={`text-body-13 ${LINK}`}>This week</Link>}
      bodyClassName="pb-2"
    >
      <ul>
        {list.map((m) => (
          <li key={m.id} className="border-t border-white/[0.06]">
            <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 hover:bg-white/[0.02] sm:px-6 ${FOCUS}`}>
              <span className="min-w-0 flex-1 truncate text-body-13 font-[500] text-ink">{m.title}</span>
              <BeforeAfter m={m} />
              <MoveStatus m={m} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
