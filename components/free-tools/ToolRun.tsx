"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Field, ToolResult } from "@/lib/free-tools/types";
import Results from "./Results";
import { AreaField, Labelled, SelectField, TextField } from "./ui";

/** A phone photo is many MB. 1024 px is plenty to describe a picture. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k));
  c.height = Math.max(1, Math.round(bmp.height * k));
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL("image/jpeg", 0.82);
}

const TRUST = ["Free", "No signup"];

export default function ToolRun({ slug, fields, cta, ai, slow, tries = [] }: { slug: string; fields: Field[]; cta: string; ai: boolean; slow: boolean; tries?: { label: string; values: Record<string, string> }[] }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.type === "select" ? (f.options?.[0] ?? "") : ""])));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult | null>(null);
  const out = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const set = (name: string) => (v: string) => setValues((s) => ({ ...s, [name]: v }));

  /* /tools/seo-checker?url=example.com opens with the box filled in */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const given = fields.filter((f) => f.type === "url" || f.type === "text").flatMap((f) => (q.get(f.name) ? [[f.name, q.get(f.name)!.slice(0, 300)]] : []));
    if (given.length) setValues((s) => ({ ...s, ...Object.fromEntries(given) }));
  }, [fields]);

  const ready = fields.every((f) => f.optional || values[f.name]?.trim());

  const run = async (input: Record<string, string>) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/tools/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool: slug, values: input }) });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) setError(data?.error ?? "This took too long or went wrong. Please try again.");
      else {
        setResult(data);
        requestAnimationFrame(() => out.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
      }
    } catch {
      setError("No connection. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  const big = fields.filter((f) => f.type === "textarea" || f.type === "image");
  const small = fields.filter((f) => !big.includes(f));

  const draw = (f: Field) => {
    const label = f.optional ? (
      <>
        {f.label} <span className="font-[400] text-ink-muted">(optional)</span>
      </>
    ) : (
      f.label
    );
    const common = { label, help: f.help, value: values[f.name], onChange: set(f.name) };
    if (f.type === "select") return <SelectField key={f.name} {...common} options={f.options ?? []} />;
    if (f.type === "textarea") return <AreaField key={f.name} {...common} placeholder={f.placeholder} max={f.max ?? 4000} rows={f.max && f.max > 4000 ? 9 : 5} />;
    if (f.type === "image")
      return (
        <Labelled key={f.name} label={label} help={f.help}>
          {(id) => (
            <>
              <input
                id={id}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  setError(null);
                  if (!file) return set(f.name)("");
                  try {
                    set(f.name)(await shrink(file));
                  } catch {
                    set(f.name)("");
                    setError("We could not open that picture. Use a JPG, PNG or WebP file.");
                  }
                }}
                className="block w-full cursor-pointer rounded-[12px] border border-dashed border-white/20 bg-white/[0.02] p-4 text-body-15 text-ink-secondary file:mr-4 file:min-h-10 file:cursor-pointer file:rounded-[9px] file:border-0 file:bg-white/10 file:px-4 file:text-body-13 file:font-[500] file:text-ink"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- a picture from the visitor's own device */}
              {values[f.name] && <img src={values[f.name]} alt="The picture you chose" className="mt-3 max-h-48 rounded-[12px]" />}
            </>
          )}
        </Labelled>
      );
    return <TextField key={f.name} {...common} placeholder={f.placeholder} url={f.type === "url"} max={f.max ?? 500} />;
  };

  return (
    <div className="grid gap-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) run(values);
        }}
        className="surface-premium mx-auto w-full max-w-3xl rounded-[22px] p-5 text-left sm:p-7">
        <div className="grid gap-5">
          {small.filter((f) => f.type === "url" || !f.optional).filter((f) => f.type !== "select").map(draw)}
          {big.map(draw)}
          {small.some((f) => f.type === "select" || (f.optional && f.type !== "url")) && (
            <div className="grid gap-5 sm:grid-cols-2">{small.filter((f) => f.type === "select" || (f.optional && f.type !== "url")).map(draw)}</div>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" disabled={!ready || loading} aria-describedby={error ? errorId : undefined} className="btn-primary inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[12px] px-7 text-body-15 font-[550] sm:w-auto">
            {loading ? (ai ? "Writing…" : "Checking…") : cta}
          </button>
          <p className="text-body-13 text-ink-muted">{TRUST.join(" · ")}</p>
        </div>
        {tries.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
            <span className="text-body-15 text-ink-muted">Try an example:</span>
            {tries.map((t) => (
              <button
                key={t.label}
                type="button"
                disabled={loading}
                onClick={() => {
                  const next = { ...Object.fromEntries(fields.map((f) => [f.name, f.type === "select" ? (f.options?.[0] ?? "") : ""])), ...t.values };
                  setValues(next);
                  run(next);
                }}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/[0.12] px-4 text-left text-body-15 text-ink-secondary transition-colors hover:border-white/30 hover:text-ink disabled:cursor-default disabled:opacity-60"
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </form>

      <p className="sr-only" aria-live="polite">
        {loading ? "Working" : result ? `Result ready. ${result.headline}` : ""}
      </p>

      {error && (
        <p id={errorId} role="alert" className="mx-auto w-full max-w-3xl rounded-[16px] border border-danger/25 bg-danger/[0.06] px-5 py-4 text-left text-body-15 text-danger">
          {error}
        </p>
      )}

      {loading && (
        <div className="surface-premium mx-auto w-full max-w-3xl rounded-[20px] p-6 text-left" aria-hidden>
          <p className="text-body-15 font-[500] text-ink">{ai ? "Writing your text" : "Reading the live data"}</p>
          <p className="mt-1 text-body-13 text-ink-muted">{slow ? "This opens many pages. It can take up to a minute." : "Usually a few seconds."}</p>
          <div className="mt-4 grid animate-pulse gap-2.5">
            {["w-11/12", "w-4/5", "w-2/3"].map((w) => (
              <span key={w} className={`h-3.5 rounded-full bg-white/[0.07] ${w}`} />
            ))}
          </div>
        </div>
      )}

      <div ref={out} className="scroll-mt-28 empty:hidden">
        {result && <Results result={result} />}
      </div>
    </div>
  );
}
