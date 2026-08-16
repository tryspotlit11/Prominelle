import AuthShell from "@/components/auth/AuthShell";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import { redirectIfAuthenticated } from "@/lib/auth";

export default async function ForgotPasswordPage() {
  await redirectIfAuthenticated("/app");

  return (
    <AuthShell
      variant="centered"
      eyebrow="auth / reset"
      title="Recover access without friction"
      description="Password reset should feel calm and obvious. One email, one secure link, back into the product."
      points={[
        {
          label: "safe by default",
          body: "Reset links return through the same server callback path as every other auth flow.",
        },
        {
          label: "single destination",
          body: "The reset lands you back inside ReachRadar instead of sending you through a detached third-party screen.",
        },
        {
          label: "clean support flow",
          body: "If the link expires, the user immediately knows the next step: request another one.",
        },
      ]}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
