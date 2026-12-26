"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, formatDate } from "@/components/app/features/ui";
import type { ApiKey } from "@/lib/api-keys";

/* Settings → Connections: your AI (one address, steps per app, what is
   connected; a key only when the app can't open a browser) and Google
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

interface Setup {
  id: string;
  label: string;
  steps: string[];
  /** What to copy: the address, or the commands. */
  text: string;
  copyLabel: string;
  /** Opens the app with Prominelle filled in. */
  install?: string;
}

function setups(url: string): Setup[] {
  const allow = "Prominelle opens in your browser. Press Allow.";
  return [
    { id: "chatgpt", label: "ChatGPT", text: url, copyLabel: "Copy address", steps: ["Open chatgpt.com/plugins, press + and choose Add custom MCP server.", "Name it Prominelle, paste the address and choose OAuth.", allow] },
    { id: "claude", label: "Claude", text: url, copyLabel: "Copy address", steps: ["Open claude.ai/customize/connectors, press Add and choose Add custom connector.", "Paste the address and press Add, then Connect.", allow] },
    { id: "claude-code", label: "Claude Code", text: `claude mcp add --transport http --scope user prominelle ${url}\nclaude mcp login prominelle`, copyLabel: "Copy commands", steps: ["Run these two lines in your terminal.", allow] },
    { id: "codex", label: "Codex", text: `codex mcp add prominelle --url ${url}`, copyLabel: "Copy command", steps: ["Run this line in your terminal.", allow] },
    { id: "cursor", label: "Cursor", text: JSON.stringify({ mcpServers: { prominelle: { url } } }, null, 2), copyLabel: "Copy config", steps: ["Paste this into ~/.cursor/mcp.json, then open Prominelle in Cursor's MCP settings to sign in.", allow] },
    { id: "vscode", label: "VS Code", text: JSON.stringify({ servers: { prominelle: { type: "http", url } } }, null, 2), copyLabel: "Copy config", install: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "prominelle", type: "http", url }))}`, steps: ["Press Add to VS Code and confirm. Or paste this into .vscode/mcp.json.", allow] },
  ];
}

const TRY = "Use Prominelle: what should I do first this week to get named by ChatGPT?";

export function AiKeys({ initial, url }: { initial: ApiKey[]; url: string }) {
  const [keys, setKeys] = useState(initial);
  const [fresh, setFresh] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [tool, setTool] = useState("chatgpt");
  const c = useCopy();

  /* the page streams in after the browser looked for #ai / #gsc / #publishing */
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  /* they press Allow in another tab, then come back here */
  useEffect(() => {
    const sync = async () => {
      const data = (await fetch("/api/keys").then((r) => (r.ok ? r.json() : null)).catch(() => null)) as { keys?: ApiKey[] } | null;
      if (data?.keys) setKeys(data.keys);
    };
    window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, []);

  async function create() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name || "My AI" }) }).catch(() => null);
    const data = ((await res?.json().catch(() => null)) ?? {}) as { key?: string; row?: ApiKey; error?: string };
    setBusy(false);
    if (!res?.ok || !data.key || !data.row) {
      setErr(data.error || "Couldn't create the key. Try again.");
      return;
    }
    setFresh(data.key);
    setKeys((k) => [data.row!, ...k]);
    setName("");
  }
  async function revoke(id: string) {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/keys", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      setErr("Couldn't remove it. Try again.");
      return;
    }
    setKeys((k) => k.filter((x) => x.id !== id));
  }

  const s = setups(url);
  const t = s.find((x) => x.id === tool)!;
  return (
    <div className="flex flex-col gap-5">
      {keys.length > 0 && (
        <ul aria-label="Connected" className="flex flex-col divide-y divide-white/[0.06] rounded-[12px] border border-white/[0.07] px-4">
          {keys.map((k) => (
            <li key={k.id} className="flex items-center justify-between gap-3 py-3 text-body-13">
              <span className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 text-[#4fd1a5]">
                  <CheckIcon size={13} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-ink">{k.name}</span>
                  <span className="block text-[12px] text-ink-muted">Connected {formatDate(k.createdAt)} · {k.lastUsedAt ? `last used ${formatDate(k.lastUsedAt)}` : "not used yet"}</span>
                </span>
              </span>
              <button type="button" onClick={() => revoke(k.id)} disabled={busy} aria-label={`Remove ${k.name}`} className={`${BTN_QUIET} min-h-8 shrink-0 px-2.5`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Your AI app" className="flex flex-wrap gap-1 self-start rounded-[10px] border border-white/[0.07] p-0.5">
          {s.map((x) => (
            <button key={x.id} type="button" aria-pressed={tool === x.id} onClick={() => setTool(x.id)} className={`min-h-8 rounded-[8px] px-2.5 text-[12.5px] ${tool === x.id ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink"} ${FOCUS}`}>
              {x.label}
            </button>
          ))}
        </div>
        <ol className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
          {t.steps.map((x, i) => (
            <li key={x} className="flex gap-2.5">
              <span className="numeric w-3 shrink-0 text-ink-muted">{i + 1}</span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-[10px] border border-white/[0.07] bg-black/30 px-3 py-2.5 font-mono text-[12.5px] leading-6 text-ink-secondary [overflow-wrap:anywhere]">{t.text}</pre>
        <div className="flex flex-wrap items-center gap-2">
          {t.install && (
            <a href={t.install} className={`${BTN_PRIMARY} min-h-9`}>
              Add to {t.label}
            </a>
          )}
          <button type="button" onClick={() => c.copy(t.id, t.text)} className={`${t.install ? BTN_SECONDARY : BTN_PRIMARY} min-h-9`}>
            {c.copied === t.id ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            {c.copied === t.id ? "Copied" : t.copyLabel}
          </button>
        </div>
      </div>

      <p className="flex flex-wrap items-center gap-x-2 text-body-13 text-ink-muted">
        <span>Then ask: &ldquo;{TRY}&rdquo;</span>
        <button type="button" onClick={() => c.copy("try", TRY)} className={`${BTN_QUIET} min-h-8 px-2`}>
          {c.copied === "try" ? "Copied" : "Copy"}
        </button>
      </p>

      {err && (
        <p role="alert" className="text-[13px] text-danger">
          {err}
        </p>
      )}

      <details className="group">
        <summary className={`cursor-pointer text-[12.5px] text-ink-muted hover:text-ink ${FOCUS}`}>Other app, or no browser? Use a key</summary>
        <div className="mt-3 flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Key name</span>
              <input className={field} value={name} maxLength={40} placeholder="Name it (e.g. my server)" onChange={(e) => setName(e.target.value)} />
            </label>
            <button type="button" onClick={create} disabled={busy} className={`${BTN_SECONDARY} min-h-9 shrink-0`}>
              {busy ? "Working…" : "Create key"}
            </button>
          </div>
          {fresh && (
            <div className="rounded-[12px] border border-[#4fd1a5]/30 bg-[#4fd1a5]/[0.05] px-4 py-3">
              <p className="text-[12px] font-[550] text-[#4fd1a5]">Copy it now. We only show it once.</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-[8px] bg-black/30 px-2.5 py-1.5 font-mono text-[12.5px] text-ink">{fresh}</code>
                <button type="button" onClick={() => c.copy("key", fresh)} className={`${BTN_SECONDARY} min-h-8 px-3`}>
                  {c.copied === "key" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          )}
          <p className="text-[12px] text-ink-muted [overflow-wrap:anywhere]">
            Send it to <code>{url}</code> as the header <code>Authorization: Bearer YOUR_KEY</code>.
          </p>
        </div>
      </details>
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
