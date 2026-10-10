import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";
import { getAuthNextParam, redirectIfAuthenticated } from "@/lib/auth";
import { scanDomainFromNext } from "@/lib/scan-setup";

type Props = {
  searchParams: Promise<{
    next?: string;
    email?: string;
    reset?: string;
    deleted?: string;
  }>;
};

export default async function SignInPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = getAuthNextParam(params.next);
  await redirectIfAuthenticated(next);

  const scanDomain = scanDomainFromNext(next);

  const notice = params.reset
    ? "Password updated. Sign in with your new password."
    : params.deleted
      ? "Your account has been removed."
      : undefined;

  return (
    <AuthShell
      variant="split"
      scanDomain={scanDomain}
      title="Welcome back."
      subtitle={scanDomain ? "Sign in and your scan starts." : "Your reports are where you left them."}
    >
      <SignInForm next={next} defaultEmail={params.email ?? ""} notice={notice} />
    </AuthShell>
  );
}
