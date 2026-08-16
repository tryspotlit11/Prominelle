import AuthShell from "@/components/auth/AuthShell";
import UpdatePasswordForm from "@/components/auth/UpdatePasswordForm";
import { getCurrentUser } from "@/lib/auth";

export default async function UpdatePasswordPage() {
  const user = await getCurrentUser();

  return (
    <AuthShell
      variant="centered"
      eyebrow="auth / update password"
      title="Finish the reset inside ReachRadar"
      description="The same premium, low-noise interface carries through even when the user enters through an email recovery link."
      points={[
        {
          label: "server verified",
          body: "This screen only works with an active authenticated reset session.",
        },
        {
          label: "fast recovery",
          body: "A successful reset immediately restores access to saved scans and the app shell.",
        },
        {
          label: "no loose ends",
          body: "Expired links fail clearly instead of leaving the user stuck on a broken form.",
        },
      ]}
    >
      <UpdatePasswordForm hasSession={Boolean(user)} />
    </AuthShell>
  );
}
