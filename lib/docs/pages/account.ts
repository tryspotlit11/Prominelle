import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "account",
  group: "manage",
  title: "Account, plan and data",
  lead: "Manage your profile and password, check your plan usage, and delete your account.",
  icon: "docs",
  updated: "2026-10-01",
  appPath: "/app/settings",
  achieve: [
    "Know what the free scan and Pro include, and what fair use means.",
    "Change your password or sign out.",
    "Understand exactly what deleting your account does.",
  ],
  sections: [
    {
      id: "plan-and-fair-use",
      title: "Plan and fair use",
      blocks: [
        { t: "p", text: "Your first scan is free, with no card: one brand and the full report. Spotlit Pro adds weekly tracking, up to 5 brands, 100 scans and 30 written pages a month. See [Pricing](/pricing)." },
        {
          t: "kv",
          rows: [
            ["Scans", "1 a month on the free scan, 100 on Pro. Weekly re-scans count toward it."],
            ["Resets", "On the 1st of each month. The meter shows the date."],
            ["Fixes and brands", "Also shown on the meter. Their limits are set high while we build."],
            ["Not counted", "Site checks, AI search predictions and the free tools at [/tools](/tools)."],
          ],
        },
        { t: "callout", tone: "warn", title: "When you reach the limit", text: "New scans stop with a message that you've used this month's scans. Your existing reports stay available. Scans start again when the month resets, or right away on Pro." },
        { t: "p", text: "Why a limit at all? Every question in a scan is asked in the real ChatGPT app, and that is our one real cost. See [Pricing](/pricing)." },
      ],
    },
    {
      id: "where-to-find-it",
      title: "Where to find your account",
      blocks: [
        {
          t: "kv",
          rows: [
            ["Settings", "Click **Settings** at the foot of the sidebar, or your name and then **Settings**."],
            ["Sign out", "Same menu, **Sign out**."],
            ["Plan usage", "In [Settings → Plan & usage](/app/settings/plan)."],
          ],
        },
      ],
    },
    {
      id: "profile-and-password",
      title: "Profile and password",
      blocks: [
        { t: "p", text: "**Profile** shows your name and email. Under **Password**, choose a new password of at least 8 characters. Forgot it? Use the reset link on the sign-in page." },
      ],
    },
    {
      id: "delete-account",
      title: "Delete your account",
      time: "under 1 minute",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Open Security", body: "Go to [Settings → Security](/app/settings/security) and open **Delete account** under Danger zone." },
            { title: "Confirm", body: "Type `DELETE` in **Type DELETE to confirm**, then press **Delete account**." },
          ],
        },
        { t: "callout", tone: "warn", title: "What deletion does", text: "It removes your sign-in and can't be undone. Your saved scans stay in our database but are no longer linked to any account. To ask about removing them, [contact us](/contact)." },
      ],
    },
    {
      id: "your-data",
      title: "Your data",
      blocks: [
        { t: "p", text: "A scan stores your website, brand details, questions, the answers, and the pages they cited. Your scans are only shown inside your own signed-in dashboard; there are no public report links. For the full policy, read the [Privacy policy](/privacy)." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Will Spotlit always be free?", a: "Paid plans are planned for later. Today there are none, and nothing is charged." },
            { q: "Can I sign in with Google?", a: "Yes. Sign-up and sign-in support Google as well as email and password." },
            { q: "Does a failed scan count?", a: "A scan counts once it is saved. If a scan fails before it finishes, it isn't saved." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["brands", "tracking", "faq"],
};
