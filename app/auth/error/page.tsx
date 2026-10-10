import AuthShell from "@/components/auth/AuthShell";

type Props = {
  searchParams: Promise<{
    message?: string;
  }>;
};

export default async function AuthErrorPage({ searchParams }: Props) {
  const params = await searchParams;
  const message = params.message ?? "This authentication link is invalid or expired.";
  const isGoogleSetupError = message.toLowerCase().includes("google sign-in is not enabled");

  return (
    <AuthShell variant="centered">
      <div>
        <span
          className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white/[0.06] text-ink"
          aria-hidden
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1" />
            <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1" />
            <path d="M4 4l16 16" />
          </svg>
        </span>
        <h1 className="mt-5 text-title-24 text-ink">That link didn&apos;t work</h1>
        <p className="mt-2 text-body-15 text-ink-secondary">
          Sign-in and reset links expire, and each one works only once. Here&apos;s
          what we got back:
        </p>
        <p
          role="alert"
          className="mt-4 rounded-[12px] border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-body-13 text-ink"
        >
          {message}
        </p>
        {isGoogleSetupError ? (
          <p className="mt-3 text-body-13 text-ink-muted">
            Email and password sign-in still works. To use Google, enable the
            Google provider and redirect URLs in your Supabase project settings.
          </p>
        ) : null}

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <a
            href="/auth/sign-in"
            className="btn-primary inline-flex min-h-11 items-center justify-center rounded-[12px] px-5 py-3 text-body-15 font-[500]"
          >
            Go to sign in
          </a>
          <a
            href={isGoogleSetupError ? "/auth/sign-up" : "/auth/forgot-password"}
            className="btn-ghost inline-flex min-h-11 items-center justify-center rounded-[12px] px-5 py-3 text-body-15 font-[500]"
          >
            {isGoogleSetupError ? "Sign up with email" : "Reset password"}
          </a>
        </div>
      </div>
    </AuthShell>
  );
}
