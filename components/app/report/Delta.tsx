import { ArrowDownIcon, ArrowUpIcon } from "@/components/app/features/icons";

/* A change since the previous scan, as a small pill. Direction is words +
   arrow; colour only reinforces. null renders nothing — no fake "0". */
export default function Delta({
  value,
  unit = "",
  lowerIsBetter = false,
  decimals = 1,
  className = "",
}: {
  value: number | null | undefined;
  unit?: string;
  lowerIsBetter?: boolean;
  decimals?: number;
  className?: string;
}) {
  if (value === null || value === undefined) return null;
  /* judge the change as shown: 0.04 at 1 decimal is ±0, not a red "0.0" */
  if (Number(Math.abs(value).toFixed(decimals)) === 0)
    return <span className={`numeric text-[11px] text-ink-faint ${className}`}>±0</span>;
  const good = lowerIsBetter ? value < 0 : value > 0;
  const n = Math.abs(value);
  const shown = Number.isInteger(n) ? String(n) : n.toFixed(decimals);
  return (
    <span
      className={`numeric inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[11px] font-[550] ${
        good ? "bg-[#4fd1a5]/[0.1] text-[#4fd1a5]" : "bg-danger/[0.1] text-danger"
      } ${className}`}
    >
      {value > 0 ? <ArrowUpIcon size={10} /> : <ArrowDownIcon size={10} />}
      {shown}
      {unit}
      <span className="sr-only">{good ? " better" : " worse"} than the previous scan</span>
    </span>
  );
}
