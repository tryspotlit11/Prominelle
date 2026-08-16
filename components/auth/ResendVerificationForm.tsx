"use client";

import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  resendVerificationAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";

export default function ResendVerificationForm({
  email,
  next,
}: {
  email: string;
  next: string;
}) {
  const [state, formAction] = useActionState(
    resendVerificationAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="next" value={next} />

      <div className="border border-hairline bg-surface-alt px-4 py-3">
        <p className="label-mono text-ink-faint">verification email</p>
        <p className="mt-2 text-body-15 text-ink-secondary">{email}</p>
      </div>

      <AuthStatusMessage state={state} />

      <SubmitButton pendingLabel="Sending..." className="w-full">
        Resend verification link
      </SubmitButton>
    </form>
  );
}
