import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";
import { getAuthNextParam, redirectIfAuthenticated } from "@/lib/auth";

type Props = {
  searchParams: Promise<{
    next?: string;
    email?: string;
    reset?: string;
    deleted?: string;
  }>;
};

export default async function SignInPage({ searchParams }: Props) {
  await redirectIfAuthenticated("/app");

  const params = await searchParams;
  const next = getAuthNextParam(params.next);

  const notice = params.reset
    ? "Password updated. Sign in with your new password."
    : params.deleted
      ? "Your account has been removed."
      : undefined;

  return (
    <AuthShell
      variant="centered"
      eyebrow="auth / sign in"
      title="ReachRadar account access"
      description="Clean sign-in now, protected reports and dashboard access next. The experience should feel simple, fast, and trustworthy."
      points={[
        {
          label: "saved ownership",
          body: "Any scan you create on this device can attach to your account after sign-in.",
        },
        {
          label: "secure sessions",
          body: "Cookies are refreshed on the server, not trusted blindly in the browser.",
        },
        {
          label: "premium simplicity",
          body: "Minimal inputs, clear states, and the same product language as your landing and report screens.",
        },
      ]}
    >
      <SignInForm
        next={next}
        defaultEmail={params.email ?? ""}
        notice={notice}
      />
    </AuthShell>
  );
}
