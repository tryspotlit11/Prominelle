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

      <SubmitButton pendingLabel="Saving..." className="w-full sm:w-auto">
        Change password
      </SubmitButton>
    </form>
  );
}
