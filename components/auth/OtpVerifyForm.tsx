"use client";

import { useRef, useState, useActionState, useEffect } from "react";
import { verifyOtpAction, resendVerificationAction } from "@/app/auth/actions";
import { INITIAL_AUTH_ACTION_STATE } from "./action-state";
import AuthStatusMessage from "./AuthStatusMessage";
import SubmitButton from "./SubmitButton";

const LEN = 6;

export default function OtpVerifyForm({
  email,
  next,
}: {
  email: string;
  next: string;
}) {
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(""));
  const [verifyState, verifyAction] = useActionState(
    verifyOtpAction,
    INITIAL_AUTH_ACTION_STATE,
  );
  const [resendState, resendAction] = useActionState(
    resendVerificationAction,
    INITIAL_AUTH_ACTION_STATE,
  );

  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(LEN).fill(null));
  const formRef = useRef<HTMLFormElement>(null);

  const token = digits.join("");
  const complete = /^\d{6}$/.test(token);

  /* Auto-submit once all 6 digits are entered */
  useEffect(() => {
    if (complete) {
      formRef.current?.requestSubmit();
    }
  }, [complete]);

  const focus = (i: number) => inputRefs.current[Math.max(0, Math.min(i, LEN - 1))]?.focus();

  const handleChange = (i: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;

    if (clean.length >= LEN) {
      /* Full paste into any box — fill from the start */
      setDigits(clean.slice(0, LEN).split(""));
      focus(LEN - 1);
      return;
    }

    if (clean.length > 1) {
      /* Partial paste starting at box i */
      setDigits((prev) => {
        const next = [...prev];
        clean.split("").forEach((c, j) => { if (i + j < LEN) next[i + j] = c; });
        return next;
      });
      focus(i + clean.length);
      return;
    }

    /* Single digit typed */
    setDigits((prev) => {
      const next = [...prev];
      next[i] = clean;
      return next;
    });
    if (i < LEN - 1) focus(i + 1);
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) {
        setDigits((prev) => { const n = [...prev]; n[i] = ""; return n; });
      } else if (i > 0) {
        setDigits((prev) => { const n = [...prev]; n[i - 1] = ""; return n; });
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      focus(i + 1);
    }
  };

  return (
    <div>
      <p className="label-mono text-ink-faint">verify email</p>
      <h2 className="mt-3 text-title-24 text-ink">Enter the 6-digit code</h2>
      <p className="mt-2 text-body-15 text-ink-secondary">
        We sent a verification code to{" "}
        <span className="font-[510] text-ink">{email}</span>. Enter it below to
        activate your account.
      </p>

      <form ref={formRef} action={verifyAction} className="mt-7 space-y-5">
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="next" value={next} />

        {/* 6-digit boxes */}
        <div className="flex gap-2 sm:gap-3">
          {Array.from({ length: LEN }).map((_, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={digits[i]}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoFocus={i === 0}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              className={[
                "h-14 w-full border bg-bg text-center text-title-24 text-ink transition-colors duration-150 focus:outline-none focus:ring-0",
                digits[i]
                  ? "border-accent text-accent"
                  : "border-hairline-strong focus:border-accent",
              ].join(" ")}
            />
          ))}
        </div>

        <AuthStatusMessage state={verifyState} />

        <SubmitButton
          pendingLabel="Verifying…"
          className="w-full"
          disabled={!complete}
        >
          Verify and continue
        </SubmitButton>
      </form>

      {/* Resend */}
      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-hairline pt-5">
        <p className="text-body-13 text-ink-muted">Didn't receive it?</p>
        <form action={resendAction}>
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="text-body-13 text-accent underline-offset-4 hover:underline"
          >
            Resend code
          </button>
        </form>
      </div>
      <AuthStatusMessage state={resendState} />
    </div>
  );
}
