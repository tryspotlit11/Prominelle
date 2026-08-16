/* The conversion mechanic, copied from Trakkr: don't hide what's paid — show
   it in place, greyed, so the missing data is felt rather than guessed at.
   Their dashboard leaves CITATIONS / AI TRAFFIC / CONVERSATIONS as "—
   Upgrade" right in the hero row, and it works because an empty slot asks a
   question a marketing page can't.

   Everything listed here is genuinely gated behind an account rather than
   invented scarcity: none of it can exist in a one-shot scan. */

const SCAN_HREF = "/auth/sign-up";

const LOCKED = [
  {
    title: "Weekly tracking",
    body: "This scan is one moment. The movement is the signal.",
  },
  {
    title: "Sentiment",
    body: "Being named isn't the same as being recommended.",
  },
  {
    title: "Fix playbooks",
    body: "How to get listed on each source — who to contact, what to send.",
  },
];

function Lock() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-ink-faint"
      aria-hidden
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function UnlockCta({ isDemo }: { isDemo?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <ul className="flex flex-col">
        {LOCKED.map((l) => (
          <li key={l.title} className="border-b border-hairline px-4 py-3 sm:px-5">
            <p className="flex items-center gap-2 text-body-13 font-[590] text-ink-secondary">
              <Lock />
              {l.title}
            </p>
            <p className="mt-0.5 pl-4 text-body-13 text-ink-muted">{l.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-auto px-4 py-4 sm:px-5">
        <a
          href={SCAN_HREF}
          className="btn-primary block rounded-field px-5 py-2.5 text-center text-body-13 font-[590]"
        >
          {isDemo ? "Create account" : "Save this report"}
        </a>
        <p className="mt-2.5 text-center text-body-13 text-ink-muted">
          Create an account to unlock tracking, sentiment and playbooks.
        </p>
      </div>
    </div>
  );
}
