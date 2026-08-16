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
      eyebrow="auth / verify email"
      title="Check your inbox to unlock the app"
      description="Email verification is the last public step before dashboard access. Once the link is opened, we route the user straight back into ReachRadar."
      points={[
        {
          label: "clean handoff",
          body: "Verification returns to the app callback route, so the next screen is still yours.",
        },
        {
          label: "report continuity",
          body: "If this account was created after a free scan, that scan can be claimed automatically on return.",
        },
        {
          label: "trust signal",
          body: "Branded verification and a predictable redirect make the flow feel legitimate and safe.",
        },
      ]}
    >
      <div>
        <p className="label-mono text-ink-faint">verify email</p>
        <h2 className="mt-3 text-title-24 text-ink">Open the link we sent</h2>
        <p className="mt-2 text-body-15 text-ink-secondary">
          We sent a verification email to your address. After you confirm it, we will bring you straight into the app.
        </p>

        {email ? <ResendVerificationForm email={email} next={next} /> : null}

        <div className="mt-5 text-body-13 text-ink-muted">
          Already verified?{" "}
          <Link
            href={`/auth/sign-in?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`}
            className="text-ink hover:text-accent"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
