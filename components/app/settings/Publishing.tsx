"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Favicon from "@/components/home/Favicon";
import { CheckIcon, ExternalIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, LINK } from "@/components/app/features/ui";
import type { Choice, PublishConnection, PublishGroup, PublishKindInfo } from "@/lib/publish";

/* Settings → Connections → Publishing (18 Dec; easier connect 30 Dec).
   Pick the app, follow two or three steps with a button to the exact page,
   paste one key. We check it, find the blog, and ask only when there is more
   than one. Where the app has its own Allow screen there is no key at all:
   WordPress asks for the address first; Notion, Webflow and WordPress.com
   open straight from the tile. */

const INPUT = `h-10 w-full rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-3 text-body-13 text-ink placeholder:text-ink-muted ${FOCUS}`;
const GROUPS: PublishGroup[] = ["Website builders and blogs", "Stores", "Site built in code", "Anything else"];
const EMPTY = { siteUrl: "", secret: "", username: "", target: "" };

type Reply = { connection?: PublishConnection; ask?: string; choices?: Choice[]; url?: string; error?: string };

async function post(path: string, body: object): Promise<Reply> {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const data = (res ? await res.json().catch(() => ({})) : {}) as Reply;
  return res?.ok ? data : { error: data.error ?? "Couldn't connect. Try again." };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-[500] text-ink-secondary">{label}</span>
      {children}
    </label>
  );
}

export default function Publishing({ initial, kinds, note, choose }: { initial: PublishConnection[]; kinds: PublishKindInfo[]; note?: { ok: boolean; text: string } | null; choose?: string | null }) {
  const [list, setList] = useState(initial);
  const [k, setK] = useState<PublishKindInfo | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [pick, setPick] = useState<{ ask: string; choices: Choice[] } | null>(null);
  const [byKey, setByKey] = useState(false);
  /* back from an Allow screen: signed in, only the blog is missing */
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState(note ?? null);
  const top = useRef<HTMLDivElement>(null);

  function open(x: PublishKindInfo | null) {
    setK(x);
    setForm(EMPTY);
    setPick(null);
    setByKey(false);
    setSignedIn(false);
    setErr(null);
    if (x) setMsg(null);
  }
  const edit = (patch: Partial<typeof EMPTY>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErr(null);
  };

  const added = useCallback((x: PublishKindInfo, c: PublishConnection) => {
    setList((l) => [...l, c]);
    setMsg({ ok: true, text: `${x.label} is connected. Articles arrive ${x.id === "github" || x.id === "nextjs" ? "as pull requests" : "as drafts"}.` });
    setK(null);
    setPick(null);
    setSignedIn(false);
    top.current?.scrollIntoView({ block: "nearest" });
  }, []);

  /* once: ask which blog, right after the Allow screen */
  const asked = useRef(false);
  useEffect(() => {
    const x = kinds.find((y) => y.id === choose);
    if (!x || asked.current) return;
    asked.current = true;
    void post("/api/publish", { kind: x.id, signedIn: true }).then((d) => {
      window.history.replaceState(null, "", window.location.pathname);
      if (d.connection) return added(x, d.connection);
      if (!d.choices?.length) return setMsg({ ok: false, text: d.error ?? "Couldn't connect. Try again." });
      setK(x);
      setSignedIn(true);
      setPick({ ask: d.ask ?? "Pick one", choices: d.choices });
    });
  }, [choose, kinds, added]);

  /** Straight to the app's Allow screen. */
  async function signIn(x: PublishKindInfo) {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const d = await post("/api/publish/oauth", { kind: x.id });
    if (d.url) {
      window.location.assign(d.url);
      return;
    }
    setBusy(false);
    setMsg({ ok: false, text: d.error ?? "Couldn't connect. Try again." });
  }

  const oneClick = k?.oneClick === "site" && !byKey;
  const ready = k
    ? signedIn
      ? form.target !== ""
      : oneClick
        ? form.siteUrl.trim() !== ""
        : (!k.site || form.siteUrl.trim() !== "") && (k.secret.optional || form.secret.trim() !== "") && (!pick || form.target !== "")
    : false;

  async function connect() {
    if (!k || !ready || busy) return;
    setBusy(true);
    setErr(null);
    if (oneClick) {
      const d = await post("/api/publish/wordpress", { siteUrl: form.siteUrl });
      if (d.url) {
        window.location.assign(d.url);
        return;
      }
      setBusy(false);
      setErr(d.error ?? "Couldn't connect. Try again.");
      return;
    }
    const d = await post("/api/publish", signedIn ? { kind: k.id, signedIn: true, target: form.target } : { kind: k.id, ...form });
    setBusy(false);
    if (d.connection) {
      added(k, d.connection);
    } else if (d.choices?.length) {
      setPick({ ask: d.ask ?? "Pick one", choices: d.choices });
      setForm((f) => ({ ...f, target: "" }));
    } else {
      setErr(d.error ?? "Couldn't connect. Try again.");
    }
  }

  async function remove(id: string) {
    const res = await fetch("/api/publish", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    if (res?.ok) setList((l) => l.filter((c) => c.id !== id));
    else setMsg({ ok: false, text: "Couldn't remove it. Try again." });
  }

  /* publish from here: their switch, per WordPress site, off by default */
  const [switching, setSwitching] = useState<string | null>(null);
  async function toggle(c: PublishConnection) {
    setSwitching(c.id);
    setMsg(null);
    const on = !c.config.allowPublish;
    const res = await fetch("/api/publish", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, allowPublish: on }) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as Reply;
    setSwitching(null);
    if (!res?.ok || !d.connection) return setMsg({ ok: false, text: d.error ?? "Couldn't save that. Try again." });
    setList((l) => l.map((x) => (x.id === c.id ? d.connection! : x)));
  }

  /* links with {site} need the address first */
  const site = form.siteUrl.trim().replace(/^https?:\/\//i, "").replace(/\/(ghost|wp-admin)(\/.*)?$/i, "").replace(/\/+$/, "");
  const openUrl = k?.open ? (k.open.url.includes("{site}") ? (/^[\w-]+(\.[\w-]+)+(\/[\w./-]*)?$/.test(site) ? k.open.url.replace("{site}", `https://${site}`) : null) : k.open.url) : null;

  return (
    <div ref={top} className="flex w-full scroll-mt-24 flex-col gap-5">
      {msg && (
        <p role="status" className={`text-body-13 ${msg.ok ? "text-[#4fd1a5]" : "text-danger"}`}>
          {msg.text}
        </p>
      )}

      {list.length > 0 && (
        <ul className="flex flex-col divide-y divide-white/[0.06] rounded-[12px] border border-white/[0.07]">
          {list.map((c) => (
            <li key={c.id} className="px-4 py-3">
              <div className="flex items-center gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4fd1a5]/15 text-[#4fd1a5]">
                <CheckIcon size={10} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-13 text-ink">{c.label}</span>
                <span className="block truncate text-[12px] text-ink-muted">{c.lastUsedAt ? `Last draft sent ${new Date(c.lastUsedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : c.config.allowPublish ? "Ready. You can send drafts or publish." : "Ready. Articles arrive as drafts."}</span>
              </span>
              <button type="button" onClick={() => remove(c.id)} aria-label={`Remove ${c.label}`} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                Remove
              </button>
              </div>
              {c.kind === "wordpress" && (
                <div className="mt-2.5 flex items-start justify-between gap-4 border-t border-white/[0.06] pt-2.5 pl-8">
                  <span id={`pub-${c.id}`} className="text-[12px] leading-5 text-ink-secondary">
                    Let me publish from Prominelle
                    <span className="block text-ink-muted">Only when you press Publish on a page. Undo for 30 days.</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(c.config.allowPublish)}
                    aria-labelledby={`pub-${c.id}`}
                    disabled={switching === c.id}
                    onClick={() => void toggle(c)}
                    className={`relative mt-0.5 h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors disabled:opacity-50 ${c.config.allowPublish ? "bg-[#4fd1a5]" : "bg-white/[0.16]"} ${FOCUS}`}
                  >
                    <span aria-hidden className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-[left] ${c.config.allowPublish ? "left-[18px]" : "left-0.5"}`} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {!k ? (
        GROUPS.map((g) => (
          <div key={g} className="flex flex-col gap-2">
            <p className="text-[12px] text-ink-muted">{g}</p>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-3">
              {kinds
                .filter((x) => x.group === g)
                .map((x) => (
                  <button key={x.id} type="button" disabled={busy} onClick={() => (x.oneClick === "signin" ? void signIn(x) : open(x))} className={`flex min-h-12 items-center gap-3 rounded-[12px] border border-white/[0.07] bg-white/[0.02] px-3.5 text-left transition-colors duration-150 hover:border-white/[0.14] hover:bg-white/[0.04] ${FOCUS}`}>
                    <Favicon domain={x.domain} size={20} />
                    <span className="min-w-0 flex-1 truncate text-body-13 font-[500] text-ink">{x.label}</span>
                    {(x.oneClick || x.id === "webhook") && <span className="shrink-0 text-[11.5px] text-ink-muted">{x.oneClick ? "One click" : "Zapier, Make, n8n"}</span>}
                  </button>
                ))}
            </div>
          </div>
        ))
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void connect();
          }}
          className="flex flex-col gap-4 rounded-[12px] border border-white/[0.09] bg-white/[0.02] p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <Favicon domain={k.domain} size={22} />
            <p className="text-body-15 font-[550] text-ink">Connect {k.label}</p>
          </div>

          {oneClick ? (
            <>
              <p className="text-body-13 text-ink-muted">Type your address. WordPress opens and asks if you allow Prominelle. Press Yes and you are done.</p>
              <Field label={k.site!.label}>
                <input className={INPUT} placeholder={k.site!.placeholder} value={form.siteUrl} onChange={(e) => edit({ siteUrl: e.target.value })} autoComplete="url" autoFocus />
              </Field>
            </>
          ) : (
            <>
              {!signedIn && (
              <>
              <ol className="flex flex-col gap-2">
                {k.steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-body-13 text-ink-secondary">
                    <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[11px] font-[550] text-ink">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              {k.site && (
                <Field label={k.site.label}>
                  <input className={INPUT} placeholder={k.site.placeholder} value={form.siteUrl} onChange={(e) => edit({ siteUrl: e.target.value })} autoComplete="off" autoFocus />
                </Field>
              )}
              {openUrl && (
                <a href={openUrl} target="_blank" rel="noopener noreferrer" className={`${BTN_SECONDARY} min-h-9 self-start`}>
                  {k.open!.label}
                  <ExternalIcon size={12} />
                </a>
              )}
              {k.user && (
                <Field label={k.user.label}>
                  <input className={INPUT} placeholder={k.user.placeholder} value={form.username} onChange={(e) => edit({ username: e.target.value })} autoComplete="off" />
                </Field>
              )}
              <Field label={k.secret.label}>
                <input
                  className={INPUT}
                  type="password"
                  placeholder={k.secret.placeholder}
                  value={form.secret}
                  onChange={(e) => {
                    /* another key can open other blogs */
                    setPick(null);
                    edit({ secret: e.target.value, target: "" });
                  }}
                  autoComplete="new-password"
                />
              </Field>
              </>
              )}
              {pick && (
                <Field label={pick.ask}>
                  <select className={`${INPUT} bg-[#161616]`} value={form.target} onChange={(e) => edit({ target: e.target.value })} autoFocus>
                    <option value="">Choose…</option>
                    {pick.choices.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </>
          )}

          {err && (
            <p role="alert" className="text-body-13 text-danger">
              {err}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={busy || !ready} className={`${BTN_PRIMARY} min-h-9 disabled:opacity-50`}>
              {busy ? "Checking…" : oneClick ? "Continue to WordPress" : pick ? "Connect" : "Check and connect"}
            </button>
            <button type="button" onClick={() => open(null)} className={`${BTN_QUIET} min-h-9`}>
              Cancel
            </button>
            {k.oneClick === "site" && (
              <button
                type="button"
                onClick={() => {
                  setByKey((v) => !v);
                  setErr(null);
                }}
                className={`${LINK} ml-auto text-[12px]`}
              >
                {byKey ? "Use one click instead" : "Use a password instead"}
              </button>
            )}
          </div>
          <p className="text-[12px] text-ink-muted">Stored encrypted. Articles arrive as drafts. Nothing is published unless you turn it on and press Publish.</p>
        </form>
      )}
    </div>
  );
}
