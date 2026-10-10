import AuthShell from "@/components/auth/AuthShell";
import UpdatePasswordForm from "@/components/auth/UpdatePasswordForm";
import { getAuthNextParam, getCurrentUser } from "@/lib/auth";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function UpdatePasswordPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  const next = getAuthNextParam((await searchParams).next);

  return (
    <AuthShell variant="centered">
      <UpdatePasswordForm hasSession={Boolean(user)} next={next} />
    </AuthShell>
  );
}
