"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  signInAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import GoogleAuthButton, { AuthDivider } from "./GoogleAuthButton";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";
import TextField from "./TextField";

export default function SignInForm({
  next,
  defaultEmail = "",
  notice,
}: {
  next: string;
  defaultEmail?: string;
  notice?: string;
}) {
  const [state, formAction] = useActionState(
    signInAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <div>
      <h1 className="text-title-24 text-ink">Sign in</h1>

      {notice ? (
        <p
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-accent/25 bg-accent/[0.08] px-3.5 py-3 text-body-13 text-ink"
        >
          <span className="mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent" aria-hidden>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </span>
          {notice}
        </p>
      ) : null}

      <div className="mt-6">
        <GoogleAuthButton
          href={`/auth/google?next=${encodeURIComponent(next)}`}
          label="Continue with Google"
        />
      </div>

      <AuthDivider />

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={next} />

        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          defaultValue={defaultEmail}
          placeholder="you@company.com"
          describedBy="sign-in-status"
        />

        <div>
          <PasswordField
            id="password"
            name="password"
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            describedBy="sign-in-status"
          />
          <div className="mt-2 flex justify-end">
            <Link
              href={`/auth/forgot-password?next=${encodeURIComponent(next)}`}
              className="rounded-md text-body-13 font-[500] text-accent underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <AuthStatusMessage state={state} id="sign-in-status" />

        <SubmitButton pendingLabel="Signing in…" className="w-full">
          Sign in
        </SubmitButton>
      </form>

      <p className="mt-6 border-t border-white/[0.06] pt-5 text-center text-body-13 text-ink-muted">
        New to Prominelle?{" "}
        {/* accounts are created inside the scan flow; mid-flow, keep the
            visitor on it, otherwise start them at the domain box */}
        <Link
          href={next.startsWith("/scan?") ? `/auth/sign-up?next=${encodeURIComponent(next)}` : "/#checker"}
          className="rounded-md font-[500] text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          {next.startsWith("/scan?") ? "Create a free account" : "Scan your site free"}
        </Link>
      </p>
    </div>
  );
}
