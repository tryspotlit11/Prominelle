import { redirect } from "next/navigation";
import AppChrome from "@/components/app/AppChrome";
import { getCurrentProfile } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await getCurrentProfile();

  if (!viewer?.user) {
    redirect("/auth/sign-in?next=/app");
  }

  return (
    <AppChrome
      email={viewer.user.email ?? "Account"}
      fullName={viewer.profile?.full_name ?? null}
    >
      {children}
    </AppChrome>
  );
}
