"use client";

import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  deleteAccountAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";

export default function DeleteAccountForm() {
  const [state, formAction] = useActionState(
    deleteAccountAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="label-mono mb-2 block text-ink-muted">
          type DELETE to confirm
        </span>
        <input
          id="confirmation"
          name="confirmation"
          type="text"
          required
          placeholder="DELETE"
          className="w-full appearance-none border border-hairline-strong bg-bg px-4 py-3 text-body-15 text-ink shadow-none transition-colors duration-200 placeholder:text-ink-faint hover:border-hairline-loud focus:border-danger focus:outline-none focus:ring-0"
        />
      </label>

      <AuthStatusMessage state={state} />

      <SubmitButton
        pendingLabel="Deleting..."
        className="w-full bg-danger text-black hover:bg-[#f29a88] sm:w-auto"
      >
        Delete account
      </SubmitButton>
    </form>
  );
}
