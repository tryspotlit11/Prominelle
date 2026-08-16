"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  updatePasswordAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";

export default function UpdatePasswordForm({ hasSession }: { hasSession: boolean }) {
  const [state, formAction] = useActionState(
    updatePasswordAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  if (!hasSession) {
    return (
      <div>
        <p className="label-mono text-ink-faint">reset link</p>
        <h2 className="mt-3 text-title-24 text-ink">This reset link is inactive</h2>
        <p className="mt-2 text-body-15 text-ink-secondary">
          Request a new password email to continue.
        </p>
        <Link
          href="/auth/forgot-password"
          className="btn-primary mt-6 inline-block rounded-field px-4 py-3 text-body-15 font-[590]"
        >
          Request new link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="label-mono text-ink-faint">new password</p>
      <h2 className="mt-3 text-title-24 text-ink">Choose a new password</h2>
      <p className="mt-2 text-body-15 text-ink-secondary">
        This updates the same account you use for saved scans and dashboard access.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <PasswordField
          id="password"
          name="password"
          label="new password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="confirm password"
          autoComplete="new-password"
          placeholder="Repeat the same password"
        />

        <AuthStatusMessage state={state} />

        <SubmitButton pendingLabel="Updating..." className="w-full">
          Update password
        </SubmitButton>
      </form>

      {state.status === "success" ? (
        <Link
          href="/app"
          className="mt-5 inline-block text-body-13 text-accent hover:underline"
        >
          Continue to dashboard
        </Link>
      ) : null}
    </div>
  );
}
