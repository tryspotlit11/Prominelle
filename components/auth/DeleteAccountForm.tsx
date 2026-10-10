"use client";

import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  deleteAccountAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";
import TextField from "./TextField";

export default function DeleteAccountForm() {
  const [state, formAction] = useActionState(
    deleteAccountAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <TextField
        id="confirmation"
        name="confirmation"
        label="Type DELETE to confirm"
        type="text"
        required
        autoComplete="off"
        placeholder="DELETE"
        describedBy="delete-account-status"
      />

      <AuthStatusMessage state={state} id="delete-account-status" />

      <SubmitButton
        pendingLabel="Deleting…"
        variant="danger"
        className="w-full sm:w-auto"
      >
        Delete account
      </SubmitButton>
    </form>
  );
}
