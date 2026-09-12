import Card from "@/components/ui/Card";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import DeleteAccountForm from "@/components/auth/DeleteAccountForm";
import UsageMeter from "@/components/app/UsageMeter";
import { getCurrentProfile } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";

export default async function AccountPage() {
  const viewer = await getCurrentProfile();
  const fullName = viewer?.profile?.full_name;
  const email = viewer?.user.email;
  const entitlements = viewer?.user
    ? await getEntitlements(viewer.user.id)
    : null;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="label-mono text-ink-faint">settings / account</p>
        <h1 className="mt-2 text-title-32 text-ink">Account</h1>
        <p className="mt-1 text-body-15 text-ink-secondary">
          Manage your profile, password, and account access.
        </p>
      </div>

      {/* Usage */}
      {entitlements && <UsageMeter entitlements={entitlements} className="mb-2" />}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Profile */}
        <Card variant="plate" className="p-5 sm:p-6">
          <p className="label-mono text-ink-faint">profile</p>
          <h2 className="mt-3 text-title-24 text-ink">Current access</h2>

          <div className="mt-5 grid gap-3">
            <div className="border border-hairline p-4">
              <p className="label-mono text-ink-faint">name</p>
              <p className="mt-2 text-body-15 text-ink">
                {fullName ?? (
                  <span className="text-ink-muted">Not set</span>
                )}
              </p>
            </div>

            <div className="border border-hairline p-4">
              <p className="label-mono text-ink-faint">email</p>
              <p className="mt-2 text-body-15 text-ink">
                {email ?? <span className="text-ink-muted">Unknown</span>}
              </p>
            </div>
          </div>
        </Card>

        {/* Change password */}
        <Card variant="plate" className="p-5 sm:p-6">
          <p className="label-mono text-ink-faint">change password</p>
          <h2 className="mt-3 text-title-24 text-ink">Set a new password</h2>
          <p className="mt-2 text-body-15 text-ink-secondary">
            Keep account access clean and up to date.
          </p>
          <div className="mt-5">
            <ChangePasswordForm />
          </div>
        </Card>
      </div>

      {/* Danger zone */}
      <Card variant="plate" className="mt-4 border-danger/30 p-5 sm:p-6">
        <p className="label-mono text-danger">danger zone</p>
        <h2 className="mt-3 text-title-24 text-ink">Delete account</h2>
        <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
          Removes authentication access for this user. Existing scan rows stay
          in the database but are detached from the account.
        </p>
        <div className="mt-5 max-w-md">
          <DeleteAccountForm />
        </div>
      </Card>
    </div>
  );
}
