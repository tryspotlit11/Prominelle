import AuthShell from "@/components/auth/AuthShell";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import { getAuthNextParam, redirectIfAuthenticated } from "@/lib/auth";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const next = getAuthNextParam((await searchParams).next);
  await redirectIfAuthenticated(next);

  return (
    <AuthShell
      variant="centered"
      footnote="The link opens back inside Prominelle. If it expires, you can ask for another."
    >
      <ForgotPasswordForm next={next} />
    </AuthShell>
  );
}
