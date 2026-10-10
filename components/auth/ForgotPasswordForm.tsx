"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  forgotPasswordAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";
import TextField from "./TextField";

/* `next` rides through the reset email, so someone who forgot their
   password mid-scan lands back on the scan after choosing a new one. */
export default function ForgotPasswordForm({ next = "/app" }: { next?: string }) {
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <div>
      <h1 className="text-title-24 text-ink">Reset your password</h1>
      <p className="mt-2 text-body-15 text-ink-secondary">
        Enter the email you signed up with. We&apos;ll send you a secure link to
        choose a new password.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <input type="hidden" name="next" value={next} />
        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          describedBy="forgot-status"
        />

        <AuthStatusMessage state={state} id="forgot-status" />

        <SubmitButton pendingLabel="Sending link…" className="w-full">
          Send reset link
        </SubmitButton>
      </form>

      <p className="mt-6 border-t border-white/[0.06] pt-5 text-center text-body-13 text-ink-muted">
        Remembered it?{" "}
        <Link
          href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
          className="rounded-md font-[500] text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
