"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import {
  signUpAction,
} from "@/app/auth/actions";
import AuthStatusMessage from "./AuthStatusMessage";
import GoogleAuthButton, { AuthDivider } from "./GoogleAuthButton";
import PasswordField from "./PasswordField";
import SubmitButton from "./SubmitButton";
import TextField, { FIELD_INPUT, FIELD_LABEL } from "./TextField";
import { HEARD_FROM } from "@/lib/heard-from";

export default function SignUpForm({
  next,
  scanDomain = null,
}: {
  next: string;
  /** Set when the scan flow sent the visitor here; the scan runs next. */
  scanDomain?: string | null;
}) {
  const [state, formAction] = useActionState(
    signUpAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  return (
    <div>
      <h1 className="text-title-24 text-ink">Create your account</h1>
      <p className="mt-2 text-body-15 text-ink-secondary">
        {scanDomain ? `Then we scan ${scanDomain}.` : "Takes 10 seconds."}
      </p>

      <div className="mt-6">
        <GoogleAuthButton
          href={`/auth/google?next=${encodeURIComponent(next)}`}
          label="Continue with Google"
        />
      </div>

      <AuthDivider />

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={next} />

        <TextField
          id="name"
          name="name"
          label="Name"
          type="text"
          autoComplete="name"
          required
          maxLength={80}
        />

        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          describedBy="sign-up-status"
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters."
          describedBy="sign-up-status"
        />

        {/* optional: the only way to see visits that AI apps hide from analytics */}
        <div>
          <label htmlFor="heardFrom" className={FIELD_LABEL}>
            How did you hear about us? <span className="font-[400] text-ink-muted">Optional</span>
          </label>
          <select id="heardFrom" name="heardFrom" defaultValue="" className={FIELD_INPUT}>
            <option value="" className="bg-surface">Choose one</option>
            {HEARD_FROM.map((x) => (
              <option key={x} value={x} className="bg-surface">{x}</option>
            ))}
          </select>
        </div>

        <AuthStatusMessage state={state} id="sign-up-status" />

        <SubmitButton pendingLabel="Creating account…" className="w-full">
          Create account
        </SubmitButton>

        <p className="text-center text-body-13 text-ink-muted">
          We’ll email you a link to confirm. Google skips this.
        </p>
      </form>

      <p className="mt-6 border-t border-white/[0.06] pt-5 text-center text-body-13 text-ink-muted">
        Already have an account?{" "}
        <Link
          href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
          className="rounded-md font-[500] text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
