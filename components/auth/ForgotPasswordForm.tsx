"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  forgotPasswordAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";

export default function ForgotPasswordForm() {
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <div>
      <p className="label-mono text-ink-faint">password reset</p>
      <h2 className="mt-3 text-title-24 text-ink">Reset your password</h2>
      <p className="mt-2 text-body-15 text-ink-secondary">
        We will send a secure link that lands you back in ReachRadar.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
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

        <AuthStatusMessage state={state} />

        <SubmitButton pendingLabel="Sending link..." className="w-full">
          Send reset link
        </SubmitButton>
      </form>

      <p className="mt-5 text-body-13 text-ink-muted">
        Remembered it?{" "}
        <Link href="/auth/sign-in" className="text-ink hover:text-accent">
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
