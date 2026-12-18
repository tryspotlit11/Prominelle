"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, formatDate } from "@/components/app/features/ui";
import type { ApiKey } from "@/lib/api-keys";

/* Settings → Connections: your AI (MCP key + setup per tool) and Google
   Search Console. */

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (id: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
      } catch {
        setCopied(null);
      }
    },
  };
}

const field = `w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;

function setups(url: string, key: string) {
  const k = key || "YOUR_SPOTLIT_KEY";
  return [
    { id: "claude", label: "Claude Code", text: `claude mcp add --transport http spotlit ${url} --header "Authorization: Bearer ${k}"` },
    { id: "cursor", label: "Cursor", text: JSON.stringify({ mcpServers: { spotlit: { url, headers: { Authorization: `Bearer ${k}` } } } }, null, 2), note: "Paste into ~/.cursor/mcp.json (or .cursor/mcp.json in your project)." },
    { id: "vscode", label: "VS Code", text: JSON.stringify({ servers: { spotlit: { type: "http", url, headers: { Authorization: `Bearer ${k}` } } } }, null, 2), note: "Paste into .vscode/mcp.json." },
    { id: "windsurf", label: "Windsurf", text: JSON.stringify({ mcpServers: { spotlit: { serverUrl: url, headers: { Authorization: `Bearer ${k}` } } } }, null, 2), note: "Paste into ~/.codeium/windsurf/mcp_config.json." },
  ];
}

export function AiKeys({ initial, url }: { initial: ApiKey[]; url: string }) {
  const router = useRouter();
  const [keys, setKeys] = useState(initial);
  const [fresh, setFresh] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [tool, setTool] = useState("claude");
  const c = useCopy();
  async function create() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name || "My AI" }) });
    const data = (await res.json().catch(() => ({}))) as { key?: string; row?: ApiKey; error?: string };
    setBusy(false);
    if (!res.ok || !data.key || !data.row) {
      setErr(data.error || "Couldn't create the key.");
      return;
    }
    setFresh(data.key);
    setKeys((k) => [data.row!, ...k]);
    setName("");
  }
  async function revoke(id: string) {
    setBusy(true);
    await fetch("/api/keys", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setBusy(false);
    setKeys((k) => k.filter((x) => x.id !== id));
    router.refresh();
  }
  const s = setups(url, fresh ?? "");
  const t = s.find((x) => x.id === tool)!;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Key name</span>
          <input className={field} value={name} maxLength={40} placeholder="Name it (e.g. Claude Code on my laptop)" onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" onClick={create} disabled={busy} className={`${BTN_PRIMARY} min-h-9 shrink-0`}>
          {busy ? "Creating…" : "Create key"}
        </button>
      </div>
      {err && <p className="text-[13px] text-danger">{err}</p>}
      {fresh && (
        <div className="rounded-[12px] border border-[#4fd1a5]/30 bg-[#4fd1a5]/[0.05] px-4 py-3">
          <p className="text-[12px] font-[550] text-[#4fd1a5]">Copy your key now. We only show it once.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-[8px] bg-black/30 px-2.5 py-1.5 font-mono text-[12.5px] text-ink">{fresh}</code>
            <button type="button" onClick={() => c.copy("key", fresh)} className={`${BTN_SECONDARY} min-h-8 px-3`}>
              {c.copied === "key" ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              {c.copied === "key" ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <div role="tablist" aria-label="Your AI tool" className="flex flex-wrap gap-1 self-start rounded-[10px] border border-white/[0.07] p-0.5">
          {s.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={tool === x.id} onClick={() => setTool(x.id)} className={`rounded-[8px] px-2.5 py-1 text-[12px] ${tool === x.id ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink"} ${FOCUS}`}>
              {x.label}
            </button>
          ))}
        </div>
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2.5 font-mono text-[12.5px] leading-6 text-ink-secondary [overflow-wrap:anywhere]">{t.text}</pre>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => c.copy(t.id, t.text)} className={`${BTN_SECONDARY} min-h-8 px-3`}>
            {c.copied === t.id ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            {c.copied === t.id ? "Copied" : `Copy for ${t.label}`}
          </button>
          {"note" in t && t.note && <span className="text-[12px] text-ink-muted">{t.note}</span>}
        </div>
        <p className="text-[12px] text-ink-muted">Then ask your AI: &ldquo;Use Spotlit: what&apos;s my top move this week? Do it in this repo.&rdquo;</p>
      </div>
      {keys.length > 0 && (
        <ul className="flex flex-col">
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] py-2.5 text-body-13">
              <span className="min-w-0">
                <span className="text-ink">{k.name}</span> <code className="text-[12px] text-ink-muted">{k.prefix}…</code>
                <span className="block text-[12px] text-ink-muted">Created {formatDate(k.createdAt)} · {k.lastUsedAt ? `last used ${formatDate(k.lastUsedAt)}` : "not used yet"}</span>
              </span>
              <button type="button" onClick={() => revoke(k.id)} disabled={busy} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                Revoke
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GscControl({ connected }: { connected: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!connected)
    return (
      <a href="/api/gsc/connect" className={`${BTN_PRIMARY} min-h-9`}>
        Connect Search Console
      </a>
    );
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/gsc", { method: "DELETE" });
        setBusy(false);
        router.refresh();
      }}
      className={`${BTN_QUIET} min-h-9`}
    >
      {busy ? "Disconnecting…" : "Disconnect"}
    </button>
  );
}
