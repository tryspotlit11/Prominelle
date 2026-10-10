"use client";

import { useState, type ReactNode } from "react";
import { CheckIcon, CopyIcon, LifebuoyIcon, MailIcon, ShieldIcon, SparkIcon } from "@/components/marketing/icons";

/* One inbox, three subject lines — shown as the email you are about to
   write. Picking a topic fills the subject and a one-line hint; the button
   opens the visitor's mail app with that subject, and the address can be
   copied for anyone without one. Subjects are unchanged from the old page. */

export type ContactRoute = {
  id: string;
  title: string;
  body: string;
  subject: string;
  cta: string;
  hint: string;
};

const ICONS: Record<string, ReactNode> = {
  support: <LifebuoyIcon size={18} />,
  data: <ShieldIcon size={18} />,
  partner: <SparkIcon size={18} />,
};

export default function ContactComposer({ email, routes }: { email: string; routes: ContactRoute[] }) {
  const [active, setActive] = useState(routes[0].id);
  const [copied, setCopied] = useState(false);
  const route = routes.find((r) => r.id === active) ?? routes[0];
  const href = `mailto:${email}?subject=${encodeURIComponent(route.subject)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the address is visible and selectable */
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="rounded-[20px] bg-bg">
        <fieldset className="surface-premium h-full rounded-[20px] p-3 sm:p-4">
          <legend className="sr-only">Pick a topic</legend>
          <p className="px-2 pb-3 pt-1 text-body-13 font-[500] text-ink-muted">Pick a topic</p>
          <div className="flex flex-col gap-1.5">
            {routes.map((r) => {
              const on = r.id === active;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(r.id)}
                  className={`flex cursor-pointer gap-3.5 rounded-[14px] border p-3.5 text-left transition-colors duration-200 ${
                    on
                      ? "border-accent/35 bg-accent/[0.07]"
                      : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.03]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                      on ? "bg-accent/15 text-accent" : "bg-white/[0.05] text-ink-secondary"
                    }`}
                  >
                    {ICONS[r.id]}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-body-15 font-[500] text-ink">{r.title}</span>
                    <span className="mt-0.5 block text-body-13 text-ink-secondary">{r.body}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="px-2 pb-1 pt-4 text-body-13 text-ink-muted">
            It&apos;s one inbox either way. The subject just gets your email to the right place faster.
          </p>
        </fieldset>
      </div>

      <div className="rounded-[20px] bg-bg">
        <div className="window flex h-full flex-col">
          <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
            </span>
            <span className="text-[12px] font-[500] text-ink-secondary">New message</span>
          </div>
          <dl className="divide-y divide-white/[0.06] text-body-15">
            <div className="flex items-center gap-3 px-5 py-3.5">
              <dt className="w-16 shrink-0 text-body-13 text-ink-muted">To</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="min-w-0 break-all font-mono text-[14px] text-ink">{email}</span>
                <button
                  type="button"
                  onClick={copy}
                  aria-label={`Copy email address, ${email}`}
                  className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-body-13 font-[500] transition-colors ${
                    copied ? "bg-accent/15 text-accent" : "bg-white/[0.05] text-ink-secondary hover:bg-white/[0.09] hover:text-ink"
                  }`}
                >
                  {copied ? <CheckIcon size={11} /> : <CopyIcon size={13} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </dd>
            </div>
            <div className="flex items-center gap-3 px-5 py-3.5">
              <dt className="w-16 shrink-0 text-body-13 text-ink-muted">Subject</dt>
              <dd key={route.id} className="rr-fade min-w-0 truncate text-ink">
                {route.subject}
              </dd>
            </div>
          </dl>
          <div className="flex flex-1 flex-col px-5 py-5">
            <p key={route.id} className="rr-fade text-body-15 text-ink-secondary">
              {route.hint}
              <span aria-hidden className="ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-accent motion-safe:animate-pulse" />
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              <a
                href={href}
                className="btn-primary group inline-flex min-h-11 items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
              >
                <MailIcon size={16} />
                {route.cta}
              </a>
              <span className="text-body-13 text-ink-muted">Opens your email app</span>
            </div>
          </div>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? "Email address copied" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
