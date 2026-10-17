"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/app/report/Modal";
import { BTN_PRIMARY, FOCUS } from "@/components/app/features/ui";
import type { PhotoResult } from "@/lib/content/images";

/* Add an image: a free photo (with its credit), a branded cover, an AI
   illustration, your own upload, or a link. Everything lands in our
   bucket so the page keeps its images wherever it is published. */

type Tab = "photos" | "cover" | "ai" | "upload" | "link";
type Picked = { src: string; alt: string; title?: string };

export default function ImageDialog({
  pieceId,
  query,
  title,
  onClose,
  onPick,
}: {
  pieceId: string;
  /** the starting photo search (the page's search phrase) */
  query: string;
  title: string;
  onClose: () => void;
  onPick: (img: Picked) => void;
}) {
  const [tab, setTab] = useState<Tab>("photos");
  const [q, setQ] = useState(query);
  const [photos, setPhotos] = useState<PhotoResult[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [prompt, setPrompt] = useState(title);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");

  const search = async (term: string) => {
    if (term.trim().length < 2) return;
    setBusy("search");
    setError("");
    try {
      const res = await fetch(`/api/content/photos?q=${encodeURIComponent(term.trim())}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Photo search failed.");
      setPhotos(data.photos ?? []);
      /* show the words that found them (a long phrase falls back to two) */
      if (typeof data.query === "string" && data.query) setQ(data.query);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo search failed.");
      setPhotos([]);
    } finally {
      setBusy(null);
    }
  };
  useEffect(() => {
    void search(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const post = async (label: string, body: BodyInit, json = true): Promise<{ url: string; alt?: string; credit?: string } | null> => {
    setBusy(label);
    setError("");
    try {
      const res = await fetch(`/api/content/${pieceId}/image`, {
        method: "POST",
        ...(json ? { headers: { "Content-Type": "application/json" } } : {}),
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't add the image.");
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add the image.");
      return null;
    } finally {
      setBusy(null);
    }
  };

  const done = (img: Picked) => {
    onPick(img);
    onClose();
  };

  return (
    <Modal title="Add an image" onClose={onClose} size="lg">
      <div className="flex flex-col gap-4">
        <div role="tablist" className="inline-flex flex-wrap gap-1 self-start rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-1">
          {(
            [
              ["photos", "Free photos"],
              ["cover", "Cover"],
              ["ai", "AI image"],
              ["upload", "Upload"],
              ["link", "Link"],
            ] as const
          ).map(([t, label]) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                setError("");
              }}
              className={`min-h-8 cursor-pointer rounded-[9px] px-3 text-[12px] font-[550] transition-colors ${FOCUS} ${tab === t ? "bg-white/[0.09] text-ink" : "text-ink-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "photos" && (
          <div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void search(q);
              }}
            >
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search free photos"
                aria-label="Search free photos"
                className="h-10 min-w-0 flex-1 rounded-[10px] border border-white/[0.1] bg-white/[0.02] px-3 text-body-13 text-ink focus:border-accent/50 focus:outline-none"
              />
              <button type="submit" disabled={busy === "search"} className={BTN_PRIMARY}>
                {busy === "search" ? "Searching…" : "Search"}
              </button>
            </form>
            <p className="mt-2 text-[11px] text-ink-faint">Free photos you may use commercially. Check the picture fits your brand; the photographer’s credit becomes the caption.</p>
            <div className="mt-3 grid max-h-[50vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
              {(photos ?? []).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={async () => {
                    const r = await post(`photo-${p.id}`, JSON.stringify({ kind: "photo", url: p.url, credit: p.credit, alt: p.title }));
                    if (r) done({ src: r.url, alt: r.alt || p.title, title: r.credit || p.credit });
                  }}
                  className={`group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[12px] border border-white/[0.08] bg-white/[0.03] ${FOCUS}`}
                  title={p.credit}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.thumb} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-4 text-left text-[10px] text-white/80">
                    {busy === `photo-${p.id}` ? "Adding…" : p.title}
                  </span>
                </button>
              ))}
              {photos && photos.length === 0 && !error && <p className="col-span-full py-6 text-center text-body-13 text-ink-muted">No photos found. Try simpler words.</p>}
              {!photos && <p className="col-span-full py-6 text-center text-body-13 text-ink-muted">Searching…</p>}
            </div>
          </div>
        )}

        {tab === "cover" && (
          <div className="rounded-[14px] border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="aspect-[1200/630] w-full rounded-[12px] bg-[radial-gradient(120%_90%_at_85%_0%,#2a2414_0%,#111_45%,#0a0a0a_100%)] p-6">
              <p className="text-[10px] tracking-[0.2em] text-spot uppercase">Your page</p>
              <p className="mt-3 line-clamp-3 text-[22px] leading-tight font-[600] text-ink">{title}</p>
              <span className="mt-4 block h-1 w-16 rounded-full bg-spot" />
            </div>
            <p className="mt-3 text-[12px] text-ink-muted">A clean cover with your title and logo, 1200×630. Also works as the social preview image.</p>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={async () => {
                const r = await post("cover", JSON.stringify({ kind: "cover" }));
                if (r) done({ src: r.url, alt: r.alt || title });
              }}
              className={`${BTN_PRIMARY} mt-3`}
            >
              {busy === "cover" ? "Making it…" : "Add the cover"}
            </button>
          </div>
        )}

        {tab === "ai" && (
          <div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] text-ink-muted">Describe the picture (no text in images)</span>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                maxLength={400}
                className="w-full resize-y rounded-[12px] border border-white/[0.1] bg-white/[0.02] px-3 py-2.5 text-body-13 text-ink focus:border-accent/50 focus:outline-none"
              />
            </label>
            <button
              type="button"
              disabled={Boolean(busy) || prompt.trim().length < 4}
              onClick={async () => {
                const r = await post("ai", JSON.stringify({ kind: "ai", prompt }));
                if (r) done({ src: r.url, alt: r.alt || prompt.slice(0, 100) });
              }}
              className={`${BTN_PRIMARY} mt-3`}
            >
              {busy === "ai" ? "Painting… (up to a minute)" : "✦ Generate image"}
            </button>
          </div>
        )}

        {tab === "upload" && (
          <label
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-white/[0.16] bg-white/[0.015] px-6 py-10 text-center transition-colors hover:border-white/[0.28]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (!f) return;
              const fd = new FormData();
              fd.append("file", f);
              const r = await post("upload", fd, false);
              if (r) done({ src: r.url, alt: r.alt || f.name });
            }}
          >
            <span className="text-body-15 text-ink">{busy === "upload" ? "Uploading…" : "Drop an image here, or click to choose"}</span>
            <span className="text-[12px] text-ink-muted">PNG, JPG, WebP or GIF, up to 5 MB</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const fd = new FormData();
                fd.append("file", f);
                const r = await post("upload", fd, false);
                if (r) done({ src: r.url, alt: r.alt || f.name });
              }}
            />
          </label>
        )}

        {tab === "link" && (
          <form
            className="flex flex-col gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!/^https?:\/\//i.test(url.trim())) return setError("Paste a full image address (https://…).");
              const r = await post("link", JSON.stringify({ kind: "photo", url: url.trim(), alt }));
              if (r) done({ src: r.url, alt: alt || "Image" });
            }}
          >
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/image.jpg" aria-label="Image address" className="h-10 rounded-[10px] border border-white/[0.1] bg-white/[0.02] px-3 text-body-13 text-ink focus:border-accent/50 focus:outline-none" />
            <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="What it shows (alt text, helps search and AI)" aria-label="Alt text" className="h-10 rounded-[10px] border border-white/[0.1] bg-white/[0.02] px-3 text-body-13 text-ink focus:border-accent/50 focus:outline-none" />
            <button type="submit" disabled={Boolean(busy)} className={`${BTN_PRIMARY} self-start`}>
              {busy === "link" ? "Adding…" : "Add image"}
            </button>
          </form>
        )}

        {error && (
          <p role="alert" className="rounded-[10px] border border-danger/30 bg-danger/[0.06] px-3 py-2 text-body-13 text-danger">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
