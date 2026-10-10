"use client";

import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  changePasswordAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";

export default function ChangePasswordForm() {
  const [state, formAction] = useActionState(
    changePasswordAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <PasswordField
        id="password"
        name="password"
        label="New password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint="At least 8 characters."
        describedBy="change-password-status"
      />

      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm new password"
        autoComplete="new-password"
        placeholder="Type it again"
      />

      <AuthStatusMessage state={state} id="change-password-status" />

      <SubmitButton pendingLabel="Saving…" className="w-full sm:w-auto">
        Change password
      </SubmitButton>
    </form>
  );
}
