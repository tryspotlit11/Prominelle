"use client";

import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";

/* Small pieces every free tool uses: fields, buttons, copy, download. */

export const inputCls =
  "min-h-12 w-full rounded-[12px] bg-white/[0.035] px-4 text-[16px] text-ink shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] placeholder:text-ink-faint hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)] focus:shadow-[inset_0_0_0_1px_rgb(236_208_140/0.6),0_0_0_3px_rgb(236_208_140/0.1)] focus:outline-none";

const plain = (n: ReactNode): string =>
  Children.toArray(n).map((c) => (isValidElement<{ children?: ReactNode }>(c) ? plain(c.props.children) : String(c))).join(" ");

/* The id comes from the label, not from useId: inside next/dynamic the server
   and the browser count differently and React reports a mismatch. Labels on
   one tool page are all different. */
export function Labelled({ label, help, children }: { label: ReactNode; help?: ReactNode; children: (id: string) => ReactNode }) {
  const id = `f-${plain(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-body-15 font-[500] text-ink">
        {label}
      </label>
      {children(id)}
      {help && <p className="mt-1.5 text-body-13 text-ink-muted">{help}</p>}
    </div>
  );
}

export function TextField({ label, help, value, onChange, placeholder, url, max }: { label: ReactNode; help?: ReactNode; value: string; onChange: (v: string) => void; placeholder?: string; url?: boolean; max?: number }) {
  return (
    <Labelled label={label} help={help}>
      {(id) => <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={max} type="text" inputMode={url ? "url" : undefined} autoCapitalize={url ? "none" : undefined} autoComplete="off" spellCheck={!url} className={inputCls} />}
    </Labelled>
  );
}

export function NumberField({ label, help, value, onChange, prefix, suffix }: { label: ReactNode; help?: ReactNode; value: string; onChange: (v: string) => void; prefix?: string; suffix?: string }) {
  return (
    <Labelled label={label} help={help}>
      {(id) => (
        <span className="relative block">
          {prefix && <span aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted">{prefix}</span>}
          <input id={id} value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"))} inputMode="decimal" autoComplete="off" className={`${inputCls} numeric ${prefix ? "pl-8" : ""}`} />
          {suffix && <span aria-hidden className="absolute right-4 top-1/2 -translate-y-1/2 text-body-13 text-ink-muted">{suffix}</span>}
        </span>
      )}
    </Labelled>
  );
}

export function AreaField({ label, help, value, onChange, placeholder, rows = 5, max }: { label: ReactNode; help?: ReactNode; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; max?: number }) {
  return (
    <Labelled label={label} help={help}>
      {(id) => (
        <>
          <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} maxLength={max} className={`${inputCls} block resize-y py-3 leading-relaxed`} />
          {max && value.length > max * 0.7 && <span className="numeric mt-1 block text-right text-[12px] text-ink-muted">{value.length.toLocaleString("en-US")} / {max.toLocaleString("en-US")}</span>}
        </>
      )}
    </Labelled>
  );
}

export function SelectField({ label, help, value, onChange, options }: { label: ReactNode; help?: ReactNode; value: string; onChange: (v: string) => void; options: readonly string[] }) {
  return (
    <Labelled label={label} help={help}>
      {(id) => (
        <span className="relative block">
          <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} cursor-pointer appearance-none pr-10`}>
            {options.map((o) => (
              <option key={o} value={o} className="bg-[#111] text-white">
                {o}
              </option>
            ))}
          </select>
          <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      )}
    </Labelled>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("ok");
        } catch {
          setState("bad");
        }
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 2000);
      }}
      className="btn-ghost inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-[9px] px-3.5 text-body-13 font-[500]"
    >
      <span aria-live="polite">{state === "ok" ? "Copied" : state === "bad" ? "Select and copy it" : label}</span>
    </button>
  );
}

export function DownloadButton({ name, content, type = "text/plain", label = "Download" }: { name: string; content: string; type?: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
        const a = document.createElement("a");
        a.href = url;
        a.download = name.replace(/[^\w.-]+/g, "-");
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
      className="btn-ghost inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-[9px] px-3.5 text-body-13 font-[500]"
    >
      {label}
    </button>
  );
}

/** Cells that start with = + - @ could run as formulas in Excel. */
const cell = (s: string) => `"${(/^[=+\-@\t]/.test(s) && !/^-?\d/.test(s) && s !== "-" ? `'${s}` : s).replace(/"/g, '""')}"`;
export const toCsv = (columns: string[], rows: string[][]) => `\ufeff${[columns, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}`;

export function Card({ title, note, actions, children }: { title?: ReactNode; note?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="surface-premium min-w-0 rounded-[20px] p-4 text-left sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="min-w-0 text-title-20 text-ink">{title}</h3>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {note && <p className="-mt-2 mb-4 max-w-[75ch] text-body-15 text-ink-secondary">{note}</p>}
      {children}
    </section>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-white/[0.07] bg-white/[0.02] px-4 py-3">
      <dt className="text-body-13 text-ink-muted">{label}</dt>
      <dd className="numeric mt-0.5 break-words text-body-17 font-[500] text-ink">{value}</dd>
    </div>
  );
}

/* A Google result, drawn in Google's own light colours so the preview looks
   like the real thing. */
export function GooglePreview({ url, title, description, phone = false }: { url: string; title: string; description: string; phone?: boolean }) {
  let host = url;
  let crumbs = "";
  try {
    const u = new URL(/^https?:/.test(url) ? url : `https://${url}`);
    host = u.hostname;
    crumbs = u.pathname.split("/").filter(Boolean).map((s) => ` › ${decodeURIComponent(s)}`).join("");
  } catch {}
  return (
    <div className={`overflow-hidden rounded-[14px] bg-white p-4 text-left sm:p-5 ${phone ? "max-w-[380px]" : "max-w-[652px]"}`} style={{ fontFamily: "Arial, sans-serif" }}>
      <p className="truncate text-[14px] leading-[20px] text-[#202124]">{host.replace(/^www\./, "")}</p>
      <p className="truncate text-[12px] leading-[18px] text-[#4d5156]">{`https://${host}${crumbs}`}</p>
      <p className="mt-1 text-[20px] leading-[26px] text-[#1a0dab]">{title}</p>
      <p className="mt-1 text-[14px] leading-[22px] text-[#4d5156]">{description}</p>
    </div>
  );
}
