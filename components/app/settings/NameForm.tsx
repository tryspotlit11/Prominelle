"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "@/components/auth/action-state";
import SubmitButton from "@/components/auth/SubmitButton";
import { FOCUS } from "@/components/app/features/ui";
import { updateNameAction } from "@/app/app/settings/actions";

/* Inline name editor: the field and Save on one line; Save wakes up only
   once the name actually changed. */
export default function NameForm({ initial }: { initial: string }) {
  const [state, action] = useActionState(updateNameAction, INITIAL_AUTH_ACTION_STATE);
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const sent = useRef(initial);
  useEffect(() => {
    if (state.status === "success") setSaved(sent.current);
  }, [state]);
  const dirty = value.trim() !== saved.trim() && value.trim().length > 0;

  return (
    <form
      action={action}
      onSubmit={() => {
        sent.current = value.trim();
      }}
      className="flex flex-col gap-2"
    >
      <label htmlFor="settings-name" className="text-[12px] text-ink-muted">
        Name
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="settings-name"
          name="name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={80}
          autoComplete="name"
          aria-describedby="settings-name-status"
          className={`min-h-10 w-full max-w-sm rounded-[10px] border border-white/[0.1] bg-white/[0.03] px-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-white/[0.25] ${FOCUS}`}
        />
        <SubmitButton pendingLabel="Saving…" disabled={!dirty} className="min-h-10 rounded-[10px] px-4 text-body-13 disabled:opacity-40">
          Save
        </SubmitButton>
      </div>
      <p id="settings-name-status" role="status" aria-live="polite" className={`min-h-4 text-[12px] ${state.status === "error" ? "text-danger" : "text-ink-muted"}`}>
        {state.status === "idle" || (dirty && state.status === "success") ? "" : state.message}
      </p>
    </form>
  );
}
