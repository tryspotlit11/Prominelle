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
    <AuthShell
      variant="centered"
      eyebrow="auth / error"
      title="This auth step could not be completed"
      description="When a link expires or a callback breaks, the product should explain it plainly and point the user to the next correct move."
      points={[
        {
          label: "expired links happen",
          body: "Verification and reset links can time out, especially after a delay or multiple opens.",
        },
        {
          label: "clear recovery path",
          body: "The right fix is usually simple: sign in again or request a fresh email.",
        },
        {
          label: "no dead end",
          body: "Auth errors should still feel like part of the product, not a generic crash page.",
        },
      ]}
    >
      <div>
        <p className="label-mono text-danger">authentication error</p>
        <h2 className="mt-3 text-title-24 text-ink">Link could not be used</h2>
        <p className="mt-2 text-body-15 text-ink-secondary">{message}</p>
        {isGoogleSetupError ? (
          <div className="mt-4 border border-hairline bg-surface-alt px-4 py-3 text-body-13 text-ink-secondary">
            ReachRadar email/password access still works. To use Google, enable the Google provider and redirect URLs in your Supabase project settings.
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="/auth/sign-in"
            className="btn-primary rounded-field px-4 py-3 text-body-15 font-[590]"
          >
            Go to sign in
          </a>
          <a
            href={isGoogleSetupError ? "/auth/sign-up" : "/auth/forgot-password"}
            className="btn-ghost rounded-field px-4 py-3 text-body-15 font-[510]"
          >
            {isGoogleSetupError ? "Use email signup" : "Reset password"}
          </a>
        </div>
      </div>
    </AuthShell>
  );
}
