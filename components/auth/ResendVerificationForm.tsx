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

      <AuthStatusMessage state={state} id="resend-status" />

      <SubmitButton
        pendingLabel="Sending…"
        variant="ghost"
        className="w-full"
        aria-describedby="resend-status"
      >
        Resend the email
      </SubmitButton>
    </form>
  );
}
