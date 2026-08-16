import Card from "@/components/ui/Card";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import DeleteAccountForm from "@/components/auth/DeleteAccountForm";
import { getCurrentProfile } from "@/lib/auth";

export default async function AccountPage() {
  const viewer = await getCurrentProfile();

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">account</p>
        <h1 className="mt-3 text-title-32 text-ink">Authentication settings</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          This is the first protected account surface for ReachRadar. Password updates and deletion live here so the app already feels real before the bigger dashboard ships.
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card variant="plate" className="p-5 sm:p-6">
          <p className="label-mono text-ink-faint">profile</p>
          <h2 className="mt-3 text-title-24 text-ink">Current access</h2>
          <div className="mt-5 grid gap-4">
            <div className="border border-hairline bg-surface-alt p-4">
              <p className="label-mono text-ink-faint">name</p>
              <p className="mt-2 text-body-15 text-ink-secondary">
                {viewer?.profile?.full_name ?? "Not set yet"}
              </p>
            </div>

            <div className="border border-hairline bg-surface-alt p-4">
              <p className="label-mono text-ink-faint">email</p>
              <p className="mt-2 text-body-15 text-ink-secondary">
                {viewer?.user.email ?? "Unknown"}
              </p>
            </div>
          </div>
        </Card>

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

      <Card variant="plate" className="border-danger/40 p-5 sm:p-6">
        <p className="label-mono text-danger">danger zone</p>
        <h2 className="mt-3 text-title-24 text-ink">Delete account</h2>
        <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
          This removes authentication access for this user. Existing scan rows stay in the database but are detached from the account.
        </p>
        <div className="mt-5 max-w-md">
          <DeleteAccountForm />
        </div>
      </Card>
    </div>
  );
}
