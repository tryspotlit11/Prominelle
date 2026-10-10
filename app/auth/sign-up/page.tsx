import AuthShell from "@/components/auth/AuthShell";
import SignUpForm from "@/components/auth/SignUpForm";
import { getAuthNextParam, redirectIfAuthenticated } from "@/lib/auth";
import { scanDomainFromNext } from "@/lib/scan-setup";

type Props = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = getAuthNextParam(params.next);
  /* already signed in: carry on to wherever they were going (e.g. the
     scan they just confirmed), not always the dashboard */
  await redirectIfAuthenticated(next);

  const scanDomain = scanDomainFromNext(next);

  return (
    <AuthShell
      variant="split"
      scanDomain={scanDomain}
      title={scanDomain ? "Your scan is ready." : "See what AI says about you."}
      subtitle={scanDomain ? "Create a free account and it starts." : "Free account. No card."}
    >
      <SignUpForm next={next} scanDomain={scanDomain} />
    </AuthShell>
  );
}
