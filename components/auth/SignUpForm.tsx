"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  signUpAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import GoogleAuthButton from "./GoogleAuthButton";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";

export default function SignUpForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(
    signUpAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <div>
      <p className="label-mono text-ink-faint">create account</p>
      <h2 className="mt-3 text-title-24 text-ink">Create your ReachRadar account</h2>
      <p className="mt-2 text-body-15 text-ink-secondary">
        Clean access for saved reports, locked insights, and the dashboard that comes next.
      </p>

      <div className="mt-6">
        <GoogleAuthButton
          href={`/auth/google?next=${encodeURIComponent(next)}`}
          label="Continue with Google"
        />
      </div>

      <div className="my-5 rule-fade" />

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label-mono mb-2 block text-ink-muted">first name</span>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              required
              maxLength={80}
              placeholder="First name"
              className="w-full appearance-none border border-hairline-strong bg-bg px-4 py-3 text-body-15 text-ink shadow-none transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-accent focus:outline-none focus:ring-0"
            />
          </label>

          <label className="block">
            <span className="label-mono mb-2 block text-ink-muted">last name</span>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              required
              maxLength={80}
              placeholder="Last name"
              className="w-full appearance-none border border-hairline-strong bg-bg px-4 py-3 text-body-15 text-ink shadow-none transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-accent focus:outline-none focus:ring-0"
            />
          </label>
        </div>

        <label className="block">
          <span className="label-mono mb-2 block text-ink-muted">email</span>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="w-full appearance-none border border-hairline-strong bg-bg px-4 py-3 text-body-15 text-ink shadow-none transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-accent focus:outline-none focus:ring-0"
          />
        </label>

        <PasswordField
          id="password"
          name="password"
          label="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />

        <p className="text-body-13 text-ink-muted">
          We will send a verification link before first access.
        </p>

        <AuthStatusMessage state={state} />

        <SubmitButton pendingLabel="Creating account..." className="w-full">
          Create account
        </SubmitButton>
      </form>

      <p className="mt-5 text-body-13 text-ink-muted">
        Already have an account?{" "}
        <Link
          href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
          className="text-ink hover:text-accent"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
