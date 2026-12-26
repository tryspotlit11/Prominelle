import type { Metadata } from "next";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import DeleteAccountForm from "@/components/auth/DeleteAccountForm";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Security" };

/* Settings → Security: password (only for people who have one) and the
   danger zone, folded shut so it is never hit by accident. */
export default async function SecuritySettingsPage() {
  const user = await getCurrentUser();
  const providers = ((user?.app_metadata?.providers as string[] | undefined) ?? [user?.app_metadata?.provider]).filter(Boolean);
  const hasPassword = providers.includes("email");

  return (
    <>
      <SettingsCard id="password" title="Password">
        {hasPassword ? (
          <SettingsRow title="Change password" description="At least 8 characters.">
            <div className="max-w-md">
              <ChangePasswordForm />
            </div>
          </SettingsRow>
        ) : (
          <SettingsRow title="You sign in with Google" description="There's no Prominelle password to change. Your Google account keeps your sign-in safe." />
        )}
      </SettingsCard>

      <SettingsCard id="danger" title="Danger zone">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-body-13 font-[550] text-danger">Delete account</span>
              <span className="mt-0.5 block text-body-13 text-ink-muted">Removes your sign-in for good. This can't be undone.</span>
            </span>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden className="shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="max-w-md px-5 pb-5 sm:px-6">
            <p className="mb-4 text-body-13 text-ink-secondary">
              Your saved scans stay in our database but are no longer linked to any account.
            </p>
            <DeleteAccountForm />
          </div>
        </details>
      </SettingsCard>
    </>
  );
}
