import Favicon from "@/components/home/Favicon";
import { Bar } from "@/components/research/Study";
import { ENGINE_KEYS, ENGINE_LABEL, TOOL, engineData, toolShare, type EngineKey } from "@/lib/engine-study";

const ICON: Record<EngineKey, string> = { chatgpt: "chatgpt.com", google_ai_mode: "google.com", gemini: "gemini.google.com" };

export function EngineName({ k, size = 20 }: { k: EngineKey; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Favicon domain={ICON[k]} size={size} className="rounded-[5px]" />
      <span>{ENGINE_LABEL[k]}</span>
    </span>
  );
}

/** The sites one app links to most. */
export function TopSites({ k, n = 8 }: { k: EngineKey; n?: number }) {
  return (
    <ol className="flex flex-col gap-3">
      {engineData(k).topSites.slice(0, n).map((s) => (
        <li key={s.name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-4">
          <span className="flex min-w-0 items-center gap-2.5 text-body-15 text-ink-secondary">
            <Favicon domain={s.name} size={18} className="rounded-[4px]" />
            <span className="truncate">{s.name}</span>
          </span>
          <Bar pct={s.pct} strong={s === engineData(k).topSites[0]} />
        </li>
      ))}
    </ol>
  );
}

/** One fact about each app, side by side. `own` marks the app the page is about. */
export function EngineTable({ own }: { own?: EngineKey }) {
  const rows: [string, (k: EngineKey) => string][] = [
    ["Answers we saved", (k) => String(engineData(k).answers)],
    ["Usual answer length", (k) => `${engineData(k).words} words`],
    ["Sites linked per answer", (k) => `${engineData(k).sites}${k === "google_ai_mode" ? " or more*" : ""}`],
    ["Links to “best” or “top” lists", (k) => `${engineData(k).listShare}%`],
    ["Site linked most", (k) => `${engineData(k).topSites[0].name} (${engineData(k).topSites[0].pct}%)`],
    ["Same sites when asked again", (k) => `${engineData(k).sameSites}%`],
    ["Same tools when asked again", (k) => `${engineData(k).sameTools}%`],
  ];
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
        <table className="w-full min-w-[40rem] text-left text-body-15">
          <thead className="bg-white/[0.04] text-ink">
            <tr>
              <th scope="col" className="px-5 py-3 font-[550]"><span className="sr-only">What we counted</span></th>
              {ENGINE_KEYS.map((k) => (
                <th key={k} scope="col" className="px-5 py-3 font-[550]"><EngineName k={k} size={18} /></th>
              ))}
            </tr>
          </thead>
          <tbody className="text-ink-secondary">
            {rows.map(([label, get]) => (
              <tr key={label} className="border-t border-white/[0.07]">
                <th scope="row" className="px-5 py-3.5 font-[500] text-ink">{label}</th>
                {ENGINE_KEYS.map((k) => (
                  <td key={k} className={`numeric px-5 py-3.5 ${own === k ? "bg-white/[0.035] text-ink" : ""}`}>{get(k)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-body-13 text-ink-muted">
        * Google AI Mode hides some sources behind a “+1”, so the true number is higher.
      </p>
    </div>
  );
}

/** Share of answers naming each well-known tool, one column per app. */
export function ToolShares({ tools = ["Peec", "Otterly", "Semrush", "Ahrefs", "Profound", "Scrunch", "ZipTie", "HubSpot"] }: { tools?: string[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
      <table className="w-full min-w-[40rem] text-left text-body-15">
        <thead className="bg-white/[0.04] text-ink">
          <tr>
            <th scope="col" className="px-5 py-3 font-[550]">Tool</th>
            {ENGINE_KEYS.map((k) => (
              <th key={k} scope="col" className="w-[24%] px-5 py-3 font-[550]"><EngineName k={k} size={18} /></th>
            ))}
          </tr>
        </thead>
        <tbody className="text-ink-secondary">
          {tools.map((t) => (
            <tr key={t} className="border-t border-white/[0.07]">
              <th scope="row" className="px-5 py-3.5 font-[500] text-ink">
                <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                  <Favicon domain={TOOL[t].domain} size={20} className="rounded-[5px]" /> {TOOL[t].label}
                </span>
              </th>
              {toolShare(t).map((v, i) => (
                <td key={ENGINE_KEYS[i]} className="px-5 py-3.5">{v === null ? <span className="text-ink-muted">Not in its top 12</span> : <Bar pct={v} />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
