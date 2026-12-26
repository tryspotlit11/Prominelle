import type { Metadata } from "next";
import Link from "next/link";
import NameForm from "@/components/app/settings/NameForm";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { signOutAction } from "@/app/auth/actions";
import { getCurrentProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };

/* Settings → Profile: who you are, how you sign in, and the two everyday
   exits (feedback, sign out). */
export default async function ProfileSettingsPage() {
  const viewer = await getCurrentProfile();
  const user = viewer?.user;
  const name = viewer?.profile?.full_name?.trim() || "";
  const providers = ((user?.app_metadata?.providers as string[] | undefined) ?? [user?.app_metadata?.provider]).filter(Boolean);
  const google = providers.includes("google");
  const password = providers.includes("email");

  return (
    <>
      <SettingsCard id="profile" title="Profile" description="How you appear in Prominelle.">
        <SettingsRow title="Your name">
          <NameForm initial={name && name !== user?.email ? name : ""} />
        </SettingsRow>
        <SettingsRow
          title="Email"
          description={
            google && !password
              ? "Managed by your Google sign-in."
              : "Your sign-in email. To change it, contact us."
          }
          control={<span className="max-w-[16rem] truncate text-body-13 text-ink">{user?.email}</span>}
        />
        <SettingsRow
          title="Sign-in method"
          description={google && password ? "Google, or email and password." : google ? "Google" : "Email and password"}
          control={
            <Link href="/app/settings/security" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
              Security
              <ArrowRightIcon size={13} />
            </Link>
          }
        />
      </SettingsCard>

      <SettingsCard id="more" title="More">
        <SettingsRow
          title="Send feedback"
          description="Ideas, bugs or something missing. A real person reads every message."
          control={
            <Link href="/contact" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
              Open
              <ArrowRightIcon size={13} />
            </Link>
          }
        />
        <SettingsRow
          title="Sign out"
          description="End this session on this device."
          control={
            <form action={signOutAction}>
              <button type="submit" className={`${BTN_SECONDARY} min-h-9 cursor-pointer text-body-13`}>
                Sign out
              </button>
            </form>
          }
        />
      </SettingsCard>
    </>
  );
}
