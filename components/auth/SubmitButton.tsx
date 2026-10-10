"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";

const VARIANT = {
  primary: "btn-primary font-[500]",
  ghost: "btn-ghost font-[500]",
  /* destructive: no .btn-* class, since those beat utility colours */
  danger:
    "border border-danger/40 bg-transparent font-[500] text-danger transition-colors hover:border-danger/70 hover:bg-danger/10",
} as const;

export default function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  pendingLabel: string;
  /** Secondary actions (resend, etc.) use the hairline ghost style. */
  variant?: keyof typeof VARIANT;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      {...props}
      disabled={pending || props.disabled}
      aria-busy={pending || undefined}
      className={`${VARIANT[variant]} inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-5 py-3 text-body-15 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {pending && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {pending ? pendingLabel : children}
    </button>
  );
}
