import AuthShell from "@/components/auth/AuthShell";
import SignUpForm from "@/components/auth/SignUpForm";
import { getAuthNextParam, redirectIfAuthenticated } from "@/lib/auth";

type Props = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  await redirectIfAuthenticated("/app");

  const params = await searchParams;
  const next = getAuthNextParam(params.next);

  return (
    <AuthShell
      variant="centered"
      eyebrow="auth / create account"
      title="Save the report, then open the real app"
      description="This is the bridge from one-time scan to owned dashboard. We keep the first release tight: account, verification, saved report, protected app."
      points={[
        {
          label: "claim this scan",
          body: "A free scan created before signup can attach automatically once your account is live.",
        },
        {
          label: "unlock the missing layer",
          body: "Tracking, sentiment, and playbooks belong to authenticated product space, not the public report.",
        },
        {
          label: "ready for scale",
          body: "The same auth foundation supports future billing, roles, and product expansion without redoing the basics.",
        },
      ]}
    >
      <SignUpForm next={next} />
    </AuthShell>
  );
}
