"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  signInAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import GoogleAuthButton from "./GoogleAuthButton";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";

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
      <p className="label-mono text-ink-faint">sign in</p>
      <h2 className="mt-3 text-title-24 text-ink">Welcome back</h2>
      <p className="mt-2 text-body-15 text-ink-secondary">
        Use the same account you use for saved scans and dashboard access.
      </p>

      {notice ? (
        <div className="mt-4 border border-accent-medium bg-accent-soft px-4 py-3 text-body-13 text-ink-secondary">
          {notice}
        </div>
      ) : null}

      <div className="mt-6">
        <GoogleAuthButton
          href={`/auth/google?next=${encodeURIComponent(next)}`}
          label="Continue with Google"
        />
      </div>

      <div className="my-5 rule-fade" />

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <label className="block">
          <span className="label-mono mb-2 block text-ink-muted">email</span>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={defaultEmail}
            placeholder="you@company.com"
            className="w-full appearance-none border border-hairline-strong bg-bg px-4 py-3 text-body-15 text-ink shadow-none transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-accent focus:outline-none focus:ring-0"
          />
        </label>

        <PasswordField
          id="password"
          name="password"
          label="password"
          autoComplete="current-password"
          placeholder="At least 8 characters"
        />

        <AuthStatusMessage state={state} />

        <SubmitButton pendingLabel="Signing in..." className="w-full">
          Sign in
        </SubmitButton>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-body-13">
        <Link href="/auth/forgot-password" className="text-accent hover:underline">
          Forgot password?
        </Link>
        <p className="text-ink-muted">
          New here?{" "}
          <Link
            href={`/auth/sign-up?next=${encodeURIComponent(next)}`}
            className="text-ink hover:text-accent"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
