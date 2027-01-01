"use client";

import { useState } from "react";
import { Card, CopyButton, DownloadButton, SelectField, TextField, inputCls } from "../ui";

type Rule = { id: number; bot: string; action: "Disallow" | "Allow"; path: string };

const BOTS = ["All bots (*)", "Googlebot", "Googlebot-Image", "Bingbot", "OAI-SearchBot", "GPTBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended", "CCBot", "Bytespider", "Applebot-Extended", "meta-externalagent"];
const TRAIN = ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "Bytespider", "Applebot-Extended", "meta-externalagent"];

const SETS: Record<string, { help: string; rules: Omit<Rule, "id">[] }> = {
  "Allow everything": { help: "The right start for most websites.", rules: [] },
  "Allow AI search, block AI training": { help: "AI apps can quote you. Your text is not used to train models, as far as the companies keep their word.", rules: TRAIN.map((bot) => ({ bot, action: "Disallow" as const, path: "/" })) },
  WordPress: { help: "Keeps bots out of the admin area.", rules: [{ bot: BOTS[0], action: "Disallow", path: "/wp-admin/" }, { bot: BOTS[0], action: "Allow", path: "/wp-admin/admin-ajax.php" }] },
  "Online store": { help: "Keeps bots out of carts, accounts and search pages. Shopify already does this for you.", rules: ["/cart", "/checkout", "/account", "/search"].map((path) => ({ bot: BOTS[0], action: "Disallow" as const, path })) },
  "Block everything": { help: "For test sites only. Your site will drop out of search.", rules: [{ bot: BOTS[0], action: "Disallow", path: "/" }] },
};

let next = 1;
const withId = (r: Omit<Rule, "id">[]): Rule[] => r.map((x) => ({ ...x, id: next++ }));

export default function RobotsGenerator() {
  const [preset, setPreset] = useState("Allow everything");
  const [rules, setRules] = useState<Rule[]>([]);
  const [map, setMap] = useState("");

  const groups = new Map<string, string[]>();
  for (const r of rules) {
    const bot = r.bot === BOTS[0] ? "*" : r.bot;
    const p = r.path.trim();
    if (!p) continue;
    groups.set(bot, [...(groups.get(bot) ?? []), `${r.action}: ${/^[/*]/.test(p) ? p : `/${p}`}`]);
  }
  if (!groups.has("*")) groups.set("*", ["Disallow:"]);
  const sm = map.trim();
  const star = groups.get("*")!;
  groups.delete("*");
  /* a named bot reads only its own group, so it must repeat the general rules */
  const out = `${[...groups].map(([b, l]) => `User-agent: ${b}\n${[...new Set(l.includes("Disallow: /") ? l : [...star.filter((x) => x !== "Disallow:"), ...l])].join("\n")}`).concat(`User-agent: *\n${star.join("\n")}`).join("\n\n")}${sm ? `\n\nSitemap: ${/^https?:/.test(sm) ? sm : `https://${sm}`}` : ""}\n`;
  const shutAll = star.includes("Disallow: /");
  const edit = (id: number, patch: Partial<Rule>) => setRules((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card>
        <div className="grid gap-6">
          <SelectField label="Start from" help={SETS[preset].help} value={preset} options={Object.keys(SETS)} onChange={(v) => { setPreset(v); setRules(withId(SETS[v].rules)); }} />
          <fieldset>
            <legend className="mb-2 text-body-15 font-[500] text-ink">Rules</legend>
            {rules.length === 0 && <p className="text-body-15 text-ink-muted">No rules, so every bot may read everything.</p>}
            <ul className="grid gap-3">
              {rules.map((r) => (
                <li key={r.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.75rem] gap-2 rounded-[14px] border border-white/[0.07] p-3">
                  <select aria-label="Action" value={r.action} onChange={(e) => edit(r.id, { action: e.target.value as Rule["action"] })} className={`${inputCls} !px-3 text-[14px]`}>
                    <option value="Disallow" className="bg-[#111]">Block</option>
                    <option value="Allow" className="bg-[#111]">Allow</option>
                  </select>
                  <select aria-label="Bot" value={r.bot} onChange={(e) => edit(r.id, { bot: e.target.value })} className={`${inputCls} !px-3 text-[14px]`}>
                    {BOTS.map((b) => <option key={b} className="bg-[#111]">{b}</option>)}
                  </select>
                  <button type="button" aria-label="Remove this rule" onClick={() => setRules((rs) => rs.filter((x) => x.id !== r.id))} className="min-h-11 cursor-pointer rounded-[10px] text-ink-muted hover:bg-white/[0.06] hover:text-ink">✕</button>
                  <input aria-label="Path" value={r.path} onChange={(e) => edit(r.id, { path: e.target.value.replace(/\s/g, "") })} placeholder="/folder/" className={`${inputCls} col-span-3 !px-3 font-mono text-[14px]`} />
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setRules((rs) => [...rs, { id: next++, bot: BOTS[0], action: "Disallow", path: "" }])} className="btn-ghost mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-[10px] px-4 text-body-15 font-[500]">Add a rule</button>
          </fieldset>
          <TextField label={<>Sitemap address <span className="font-[400] text-ink-muted">(optional)</span></>} url value={map} onChange={setMap} placeholder="https://yourdomain.com/sitemap.xml" />
        </div>
      </Card>
      <Card title="Your robots.txt" actions={<><CopyButton text={out} /><DownloadButton name="robots.txt" content={out} /></>} note={shutAll ? "Careful: this blocks your whole site for most bots, Google included." : "Save it as robots.txt in the top folder of your site."}>
        <pre tabIndex={0} aria-live="polite" className="overflow-auto whitespace-pre-wrap break-words rounded-[12px] border border-white/[0.08] bg-black/40 p-4 font-mono text-[13px] leading-[1.7] text-ink-secondary">{out}</pre>
      </Card>
    </div>
  );
}
