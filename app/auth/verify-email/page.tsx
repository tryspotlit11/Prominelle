import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import ResendVerificationForm from "@/components/auth/ResendVerificationForm";
import { getAuthNextParam } from "@/lib/auth";

type Props = {
  searchParams: Promise<{
    email?: string;
    next?: string;
  }>;
};

export default async function VerifyEmailPage({ searchParams }: Props) {
  const params = await searchParams;
  const email = params.email ?? "";
  const next = getAuthNextParam(params.next);

  return (
    <AuthShell
      variant="centered"
      footnote="Can't find it? Check your spam or promotions folder. It can take a minute to arrive."
    >
      <div>
        <span
          className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-accent/15 text-accent"
          aria-hidden
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="M3.5 7l8.5 6 8.5-6" />
          </svg>
        </span>
        <h1 className="mt-5 text-title-24 text-ink">Check your inbox</h1>
        <p className="mt-2 text-body-15 text-ink-secondary">
          We sent a confirmation link to{" "}
          {email ? (
            <span className="font-[500] break-all text-ink">{email}</span>
          ) : (
            "your email address"
          )}
          . Open it to finish creating your account. It brings you straight back
          to Spotlit.
        </p>

        {email ? <ResendVerificationForm email={email} next={next} /> : null}

        <p className="mt-6 border-t border-white/[0.06] pt-5 text-center text-body-13 text-ink-muted">
          Already confirmed?{" "}
          <Link
            href={`/auth/sign-in?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`}
            className="rounded-md font-[500] text-ink underline-offset-4 hover:text-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
