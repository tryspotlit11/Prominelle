"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { FOCUS } from "@/components/app/features/ui";
import { htmlToMd, mdToEditorHtml } from "@/lib/content/htmlmd";
import { mdToHtml } from "@/lib/content/markdown";
import { PROSE } from "./shared";

/* The article editor (RadarKit's): rich text with a toolbar, block labels
   in the gutter (h1 · p · h2), and a bubble menu on any selection with
   "Improve" (AI rewrites just that text) and the formatting buttons.
   Stored as markdown; edited as rich text. */

export interface RichEditorHandle {
  setMarkdown: (md: string) => void;
  getMarkdown: () => string;
  scrollToBlock: (i: number) => void;
  insertImage: (img: { src: string; alt: string; title?: string }) => void;
}

const GUTTER = `
.rk-doc .ProseMirror, .rk-doc .ProseMirror:focus, .rk-doc .ProseMirror:focus-visible { outline: none !important; box-shadow: none !important; }
.rk-doc .ProseMirror > * { position: relative; }
.rk-doc .ProseMirror > :is(p,h1,h2,h3,h4,ul,ol,blockquote)::before {
  position: absolute; left: -2.6rem; top: .45em; width: 1.7rem; text-align: center;
  font: 600 9.5px/1.6 ui-sans-serif, system-ui; letter-spacing: .04em; text-transform: lowercase;
  color: rgb(255 255 255 / .28); border: 1px solid rgb(255 255 255 / .08); border-radius: 5px; background: rgb(255 255 255 / .02);
}
.rk-doc .ProseMirror > p::before { content: "p"; }
.rk-doc .ProseMirror > h1::before { content: "h1"; color: var(--spot); border-color: rgb(236 208 140 / .3); }
.rk-doc .ProseMirror > h2::before { content: "h2"; color: var(--spot); border-color: rgb(236 208 140 / .3); }
.rk-doc .ProseMirror > h3::before { content: "h3"; }
.rk-doc .ProseMirror > h4::before { content: "h4"; }
.rk-doc .ProseMirror > ul::before { content: "ul"; }
.rk-doc .ProseMirror > ol::before { content: "ol"; }
.rk-doc .ProseMirror > blockquote::before { content: "q"; }
.rk-doc .ProseMirror img { max-width: 100%; height: auto; border-radius: 14px; margin: 1.4rem 0; border: 1px solid rgb(255 255 255 / .08); }
.rk-doc .ProseMirror img.ProseMirror-selectednode { outline: 2px solid var(--spot); }
.rk-doc .ProseMirror p.is-editor-empty:first-child::after { content: attr(data-placeholder); color: rgb(255 255 255 / .3); pointer-events: none; }
.rk-doc .ProseMirror table td, .rk-doc .ProseMirror table th { min-width: 4rem; }
.rk-doc .ProseMirror .selectedCell { background: rgb(236 208 140 / .08); }
.rk-flash { animation: rk-flash 1.6s ease-out; }
@keyframes rk-flash { 0%, 30% { background: rgb(236 208 140 / .14); } 100% { background: transparent; } }
@media (max-width: 640px) { .rk-doc .ProseMirror > ::before { display: none; } }
`;

type Improve = (text: string, action: string, instruction?: string) => Promise<string>;

/* stable on purpose: BubbleMenu re-sends its options whenever these change
   identity, and every send re-renders the editor (an endless loop) */
const BUBBLE_OPTIONS = { placement: "top" as const, offset: 8 };
const bubbleShows = ({ editor: e, from, to }: { editor: Editor; from: number; to: number }) => from !== to && !e.isActive("image");

const RichEditor = forwardRef<
  RichEditorHandle,
  {
    initialMd: string;
    onChange: (md: string) => void;
    onImprove: Improve;
    onImage: () => void;
    /** shown at the end of the toolbar (word counts) */
    status?: ReactNode;
  }
>(function RichEditor({ initialMd, onChange, onImprove, onImage, status }, ref) {
  const changed = useRef(onChange);
  changed.current = onChange;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: mdToEditorHtml(initialMd),
    editorProps: { attributes: { class: `${PROSE} min-h-[60vh]`, spellcheck: "true", "aria-label": "Article" } },
    onUpdate: ({ editor: e }) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => changed.current(htmlToMd(e.getHTML())), 700);
    },
  });

  useImperativeHandle(
    ref,
    () => ({
      setMarkdown: (md) => editor?.commands.setContent(mdToEditorHtml(md), { emitUpdate: false }),
      getMarkdown: () => (editor ? htmlToMd(editor.getHTML()) : initialMd),
      scrollToBlock: (i) => {
        const el = editor?.view.dom.children[i] as HTMLElement | undefined;
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.remove("rk-flash");
        void el.offsetWidth;
        el.classList.add("rk-flash");
      },
      insertImage: ({ src, alt, title }) => {
        if (!editor) return;
        /* after the block the cursor is in, never splitting a paragraph */
        const { $from } = editor.state.selection;
        const at = $from.depth > 0 ? $from.after(1) : editor.state.doc.content.size;
        editor.chain().focus().insertContentAt(at, { type: "image", attrs: { src, alt, ...(title ? { title } : {}) } }).run();
      },
    }),
    [editor, initialMd],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!editor) return <div className={`${PROSE} min-h-[60vh] animate-pulse`} />;

  /* a space between blocks and table cells, so "Feature" + "VEJA" stay two words */
  const words = editor.getText({ blockSeparator: " " }).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const { from, to } = editor.state.selection;
  const selWords = from === to ? 0 : editor.state.doc.textBetween(from, to, " ").split(/\s+/).filter(Boolean).length;

  return (
    <div className="rk-doc">
      <style>{GUTTER}</style>
      <Toolbar editor={editor} onImage={onImage}>
        <span className="numeric whitespace-nowrap px-2 text-[11px] text-ink-muted">
          {selWords ? `${selWords} selected · ` : ""}
          {words.toLocaleString("en-US")} words
        </span>
        {status}
      </Toolbar>
      <BubbleMenu editor={editor} options={BUBBLE_OPTIONS} shouldShow={bubbleShows}>
        <Bubble editor={editor} onImprove={onImprove} />
      </BubbleMenu>
      <div className="pl-0 sm:pl-12">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
});

export default RichEditor;

/* ── toolbar ─────────────────────────────────────────────────────── */

function blockValue(e: Editor): string {
  for (const l of [1, 2, 3, 4]) if (e.isActive("heading", { level: l })) return `h${l}`;
  return "p";
}

function setBlock(e: Editor, v: string) {
  const c = e.chain().focus();
  if (v === "p") c.setParagraph().run();
  else c.setHeading({ level: Number(v[1]) as 1 | 2 | 3 | 4 }).run();
}

function Btn({ on, label, onClick, children, disabled }: { on?: boolean; label: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[8px] px-1.5 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${FOCUS} ${
        on ? "bg-white/[0.1] text-ink" : "text-ink-secondary hover:bg-white/[0.05] hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

const Ico = ({ d, size = 15 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

function LinkButton({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  return (
    <span className="relative">
      <Btn
        on={editor.isActive("link")}
        label="Link"
        onClick={() => {
          setUrl((editor.getAttributes("link").href as string) ?? "");
          setOpen((v) => !v);
        }}
      >
        <Ico d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </Btn>
      {open && (
        <form
          className="absolute left-0 top-10 z-30 flex w-72 gap-1.5 rounded-[12px] border border-white/[0.1] bg-[#181818] p-2 shadow-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            const href = url.trim();
            if (!href) editor.chain().focus().extendMarkRange("link").unsetLink().run();
            else editor.chain().focus().extendMarkRange("link").setLink({ href: /^https?:\/\//i.test(href) || href.startsWith("/") ? href : `https://${href}` }).run();
            setOpen(false);
          }}
        >
          <input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            aria-label="Link address"
            className="h-8 min-w-0 flex-1 rounded-[8px] border border-white/[0.1] bg-transparent px-2 text-[12px] text-ink focus:border-accent/50 focus:outline-none"
          />
          <button type="submit" className="rounded-[8px] bg-accent px-2.5 text-[12px] font-[550] text-accent-ink">
            {url.trim() ? "Apply" : "Remove"}
          </button>
        </form>
      )}
    </span>
  );
}

function Toolbar({ editor, onImage, children }: { editor: Editor; onImage: () => void; children: ReactNode }) {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="sticky top-0 z-20 -mx-1 mb-4 flex flex-wrap items-center gap-0.5 rounded-[14px] border border-white/[0.08] bg-[rgb(14_14_15/0.92)] px-1.5 py-1.5 backdrop-blur-md"
    >
      <select
        value={blockValue(editor)}
        onChange={(e) => setBlock(editor, e.target.value)}
        aria-label="Text style"
        className={`h-8 cursor-pointer rounded-[8px] border border-white/[0.08] bg-[#141414] px-2 text-[12px] text-ink-secondary ${FOCUS}`}
      >
        <option value="p">Paragraph</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="h4">Heading 4</option>
      </select>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/[0.08]" />
      <Btn on={editor.isActive("bold")} label="Bold" onClick={() => editor.chain().focus().toggleBold().run()}>
        <b>B</b>
      </Btn>
      <Btn on={editor.isActive("italic")} label="Italic" onClick={() => editor.chain().focus().toggleItalic().run()}>
        <i className="font-serif">I</i>
      </Btn>
      <Btn on={editor.isActive("strike")} label="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()}>
        <s>S</s>
      </Btn>
      <Btn on={editor.isActive("code")} label="Code" onClick={() => editor.chain().focus().toggleCode().run()}>
        <Ico d="m8 8-4 4 4 4M16 8l4 4-4 4" />
      </Btn>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/[0.08]" />
      <Btn on={editor.isActive("bulletList")} label="Bulleted list" onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <Ico d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
      </Btn>
      <Btn on={editor.isActive("orderedList")} label="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <Ico d="M10 6h10M10 12h10M10 18h10M4 6h1v4M4 10h2M4 14h2l-2 3h2" />
      </Btn>
      <Btn on={editor.isActive("blockquote")} label="Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Ico d="M7 7h4v6H5V9a2 2 0 0 1 2-2Zm10 0h-4v6h6V9a2 2 0 0 0-2-2ZM5 13c0 2 1 4 3 4M13 13c0 2 1 4 3 4" />
      </Btn>
      <LinkButton editor={editor} />
      <Btn label="Add image" onClick={onImage}>
        <Ico d="M4 5h16v14H4V5Zm0 11 4-4 3 3 3-3 6 6M15 9h.01" />
      </Btn>
      <Btn label="Insert table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <Ico d="M3 5h18v14H3V5Zm0 5h18M3 15h18M9 5v14M15 5v14" />
      </Btn>
      <span aria-hidden className="mx-1 h-5 w-px bg-white/[0.08]" />
      <Btn label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
        <Ico d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
      </Btn>
      <Btn label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
        <Ico d="m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3" />
      </Btn>
      <span className="flex-1" />
      {children}
    </div>
  );
}

/* ── the bubble menu on a selection ──────────────────────────────── */

const IMPROVE: { id: string; label: string }[] = [
  { id: "improve", label: "Improve writing" },
  { id: "shorter", label: "Make shorter" },
  { id: "longer", label: "Make longer" },
  { id: "simpler", label: "Simpler words" },
  { id: "grammar", label: "Fix grammar" },
];

function Bubble({ editor, onImprove }: { editor: Editor; onImprove: Improve }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");

  const run = async (action: string, instruction?: string) => {
    const { from, to } = editor.state.selection;
    const text = editor.state.doc.textBetween(from, to, "\n");
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const out = await onImprove(text, action, instruction);
      let html = mdToHtml(out).trim();
      /* one paragraph replaces inline; more becomes blocks */
      const single = html.match(/^<p>([\s\S]*)<\/p>$/);
      if (single && !single[1].includes("<p>")) html = single[1];
      editor.chain().focus().insertContentAt({ from, to }, html).run();
      setOpen(false);
      setCustom("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't improve that.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-start">
      <div className="flex items-center gap-0.5 rounded-[12px] border border-white/[0.12] bg-[#1a1a1a] p-1 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.95)]">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setOpen((v) => !v)}
          disabled={busy}
          className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-spot px-2.5 text-[12px] font-[600] text-[#1a1408] ${FOCUS}`}
        >
          {busy ? "Improving…" : "✦ Improve"}
        </button>
        <select
          value={blockValue(editor)}
          onChange={(e) => setBlock(editor, e.target.value)}
          aria-label="Text style"
          className="h-8 cursor-pointer rounded-[8px] bg-transparent px-1.5 text-[12px] text-ink-secondary"
        >
          <option value="p">Paragraph</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
        </select>
        <Btn on={editor.isActive("bold")} label="Bold" onClick={() => editor.chain().focus().toggleBold().run()}>
          <b>B</b>
        </Btn>
        <Btn on={editor.isActive("italic")} label="Italic" onClick={() => editor.chain().focus().toggleItalic().run()}>
          <i className="font-serif">I</i>
        </Btn>
        <Btn on={editor.isActive("strike")} label="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()}>
          <s>S</s>
        </Btn>
        <Btn on={editor.isActive("code")} label="Code" onClick={() => editor.chain().focus().toggleCode().run()}>
          <Ico d="m8 8-4 4 4 4M16 8l4 4-4 4" size={14} />
        </Btn>
        <LinkButton editor={editor} />
      </div>
      {open && (
        <div className="mt-1.5 w-64 rounded-[12px] border border-white/[0.12] bg-[#1a1a1a] p-1 shadow-2xl">
          {IMPROVE.map((a) => (
            <button
              key={a.id}
              type="button"
              disabled={busy}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(a.id)}
              className={`flex w-full cursor-pointer rounded-[8px] px-3 py-2 text-left text-body-13 text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink ${FOCUS}`}
            >
              {a.label}
            </button>
          ))}
          <form
            className="flex gap-1 p-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (custom.trim()) void run("custom", custom.trim());
            }}
          >
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Or say what to change…"
              aria-label="Custom instruction"
              className="h-8 min-w-0 flex-1 rounded-[8px] border border-white/[0.1] bg-transparent px-2 text-[12px] text-ink placeholder:text-ink-faint focus:border-accent/50 focus:outline-none"
            />
            <button type="submit" disabled={busy} className="rounded-[8px] bg-accent px-2.5 text-[12px] font-[600] text-accent-ink">
              Go
            </button>
          </form>
          {error && <p className="px-3 pb-2 text-[12px] text-danger">{error}</p>}
        </div>
      )}
    </div>
  );
}
