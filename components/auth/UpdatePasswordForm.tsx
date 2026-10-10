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

export default function UpdatePasswordForm({
  hasSession,
  next = "/app",
}: {
  hasSession: boolean;
  next?: string;
}) {
  const [state, formAction] = useActionState(
    updatePasswordAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  if (!hasSession) {
    return (
      <div>
        <h1 className="text-title-24 text-ink">This reset link has expired</h1>
        <p className="mt-2 text-body-15 text-ink-secondary">
          Reset links only work once and for a limited time. Ask for a new one
          and use it straight away.
        </p>
        <Link
          href={`/auth/forgot-password?next=${encodeURIComponent(next)}`}
          className="btn-primary mt-7 inline-flex min-h-11 w-full items-center justify-center rounded-[12px] px-5 py-3 text-body-15 font-[500]"
        >
          Send me a new link
        </Link>
        <p className="mt-6 border-t border-white/[0.06] pt-5 text-center text-body-13 text-ink-muted">
          <Link
            href="/auth/sign-in"
            className="rounded-md font-[500] text-ink underline-offset-4 hover:text-accent hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-title-24 text-ink">Choose a new password</h1>
      <p className="mt-2 text-body-15 text-ink-secondary">
        You&apos;ll use it to sign in from now on.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <input type="hidden" name="next" value={next} />
        <PasswordField
          id="password"
          name="password"
          label="New password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters."
          describedBy="update-status"
        />

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Type it again"
          describedBy="update-status"
        />

        <AuthStatusMessage state={state} id="update-status" />

        <SubmitButton pendingLabel="Updating…" className="w-full">
          Update password
        </SubmitButton>
      </form>

    </div>
  );
}
