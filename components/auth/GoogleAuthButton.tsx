"use client";

export default function GoogleAuthButton({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      className="btn-ghost flex min-h-11 w-full items-center justify-center gap-3 rounded-[12px] px-4 py-3 text-body-15 font-[500]"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
      >
        <path
          d="M17.64 9.2045C17.64 8.56631 17.5827 7.95268 17.4764 7.36359H9V10.8454H13.8436C13.635 11.9704 13.0009 12.9236 12.0477 13.5618V15.8209H14.9564C16.6582 14.2545 17.64 11.9459 17.64 9.2045Z"
          fill="#4285F4"
        />
        <path
          d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.8209L12.0477 13.5618C11.2418 14.1018 10.2109 14.4209 9 14.4209C6.65591 14.4209 4.67182 12.8372 3.96409 10.71H0.957275V13.0427C2.43818 15.9845 5.48182 18 9 18Z"
          fill="#34A853"
        />
        <path
          d="M3.96409 10.71C3.78409 10.17 3.68182 9.59318 3.68182 9C3.68182 8.40682 3.78409 7.83 3.96409 7.29V4.95727H0.957273C0.347727 6.17182 0 7.54409 0 9C0 10.4559 0.347727 11.8282 0.957273 13.0427L3.96409 10.71Z"
          fill="#FBBC05"
        />
        <path
          d="M9 3.57955C10.3214 3.57955 11.5077 4.03409 12.4405 4.92545L15.0218 2.34409C13.4632 0.888182 11.4259 0 9 0C5.48182 0 2.43818 2.01545 0.957275 4.95727L3.96409 7.29C4.67182 5.16273 6.65591 3.57955 9 3.57955Z"
          fill="#EA4335"
        />
      </svg>
      <span>{label}</span>
    </a>
  );
}

/* "or continue with email" rule between the Google button and the form. */
export function AuthDivider({ label = "or use your email" }: { label?: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-body-13 text-ink-muted" role="separator" aria-label={label}>
      <span className="h-px flex-1 bg-white/[0.08]" aria-hidden />
      <span aria-hidden>{label}</span>
      <span className="h-px flex-1 bg-white/[0.08]" aria-hidden />
    </div>
  );
}
