import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import OtpVerifyForm from "@/components/auth/OtpVerifyForm";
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
        {email ? (
          /* The signup email carries a 6-digit code (Supabase template
             "Confirm sign up" → {{ .Token }}, see supabase/templates). */
          <OtpVerifyForm email={email} next={next} />
        ) : (
          /* No email in the URL: nothing to verify against, so point them
             back to their inbox. */
          <>
            <h1 className="text-title-24 text-ink">Check your inbox</h1>
            <p className="mt-2 text-body-15 text-ink-secondary">
              We sent a 6-digit code to your email address. Sign up again to
              get a new code, or sign in if you already confirmed.
            </p>
          </>
        )}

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
