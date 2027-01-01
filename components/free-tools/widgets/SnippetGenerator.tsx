"use client";

import { useState } from "react";
import { DESC_PX, TITLE_PX, descPx, fit, titlePx } from "@/lib/free-tools/text";
import { AreaField, Card, CopyButton, GooglePreview, TextField } from "../ui";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function Meter({ px, max, min, count }: { px: number; max: number; min: number; count: number }) {
  const over = px > max;
  const word = !px ? "Empty" : over ? "Too long, Google may cut it" : px < min ? "Short, there is room for more" : "Good length";
  return (
    <div className="-mt-2">
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden>
        <div className={`h-full rounded-full ${over ? "bg-danger" : px < min ? "bg-signal-mid" : "bg-accent"}`} style={{ width: `${Math.min(100, (px / max) * 100)}%` }} />
      </div>
      <p className="numeric mt-1.5 text-body-13 text-ink-muted">{word} · {count} characters · {px} of {max} px</p>
    </div>
  );
}

export default function SnippetGenerator() {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [phone, setPhone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const read = async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/tools/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: "title-description-checker", values: { urls: url.trim() } }) });
      const d = await r.json();
      if (!r.ok) setMsg(d.error);
      else {
        setTitle(d.data?.title ?? "");
        setDesc(d.data?.description ?? "");
        setUrl(d.data?.url ?? url);
        setMsg("Filled in from the live page. Now change it.");
      }
    } catch {
      setMsg("We could not read the page. Type your text below.");
    } finally {
      setBusy(false);
    }
  };

  const code = `<title>${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">`;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card>
        <div className="grid gap-5">
          <div>
            <TextField label="Page address" url value={url} onChange={setUrl} placeholder="yourdomain.com/page" />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" disabled={busy || !url.trim()} onClick={read} className="btn-ghost inline-flex min-h-10 cursor-pointer items-center rounded-[9px] px-4 text-body-13 font-[500] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Reading…" : "Load the live title and description"}</button>
              <p role="status" className="text-body-13 text-ink-muted">{msg}</p>
            </div>
          </div>
          <TextField label="Page title" value={title} onChange={setTitle} placeholder="What the page is, for whom" max={300} />
          <Meter px={titlePx(title)} max={TITLE_PX} min={200} count={title.length} />
          <AreaField label="Meta description" value={desc} onChange={setDesc} placeholder="What the visitor gets when they click" rows={4} max={1000} />
          <Meter px={descPx(desc)} max={DESC_PX} min={350} count={desc.length} />
        </div>
      </Card>
      <div className="grid gap-4">
        <Card
          title="Google preview"
          actions={
            <div role="group" aria-label="Screen" className="flex rounded-[10px] bg-white/[0.05] p-1">
              {[false, true].map((p) => (
                <button key={String(p)} type="button" aria-pressed={phone === p} onClick={() => setPhone(p)} className={`min-h-9 cursor-pointer rounded-[8px] px-3.5 text-body-13 font-[500] ${phone === p ? "bg-white/[0.12] text-ink" : "text-ink-muted"}`}>{p ? "Phone" : "Computer"}</button>
              ))}
            </div>
          }
        >
          <GooglePreview phone={phone} url={url || "yourdomain.com"} title={title ? fit(title, 20, phone ? TITLE_PX + 60 : TITLE_PX) : "Your page title"} description={desc ? fit(desc, 14, phone ? 680 : DESC_PX) : "Your meta description appears here."} />
        </Card>
        <Card title="Code for your page" note="Put it inside the <head>, or paste the two texts into your SEO plugin." actions={<CopyButton text={code} />}>
          <pre tabIndex={0} className="overflow-auto whitespace-pre-wrap break-words rounded-[12px] border border-white/[0.08] bg-black/40 p-4 font-mono text-[13px] leading-[1.7] text-ink-secondary">{code}</pre>
        </Card>
      </div>
    </div>
  );
}
