import Link from "next/link";
import EarlyAccessButton from "@/components/ui/EarlyAccessButton";

const LOCKED = [
  {
    title: "Weekly tracking",
    body: "This scan is one moment. The movement is the signal.",
    feature: "tracking",
  },
  {
    title: "Sentiment",
    body: "Being named isn't the same as being recommended.",
    feature: "sentiment",
  },
  {
    title: "Fix playbooks",
    body: "How to get listed on each source — who to contact, what to send.",
    feature: "playbooks",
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

export default function UnlockCta({
  isDemo,
  isAuthenticated,
}: {
  isDemo?: boolean;
  isAuthenticated?: boolean;
}) {
  return (
    <div className="flex h-full flex-col">
      <ul className="flex flex-col">
        {LOCKED.map((l) => (
          <li
            key={l.title}
            className="flex items-start gap-3 border-b border-hairline px-4 py-3 sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-body-13 font-[590] text-ink-secondary">
                <Lock />
                {l.title}
              </p>
              <p className="mt-0.5 pl-4 text-body-13 text-ink-muted">
                {l.body}
              </p>
            </div>
            {isAuthenticated && (
              <EarlyAccessButton
                feature={l.feature}
                className="mt-0.5 shrink-0"
              />
            )}
          </li>
        ))}
      </ul>

      <div className="mt-auto px-4 py-4 sm:px-5">
        {isAuthenticated ? (
          <>
            <p className="text-center text-body-13 text-ink-muted">
              These features are in development.{" "}
              <Link
                href="/app/upgrade"
                className="text-accent underline-offset-4 hover:underline"
              >
                See what&apos;s coming →
              </Link>
            </p>
          </>
        ) : (
          <>
            <Link
              href="/auth/sign-up"
              className="btn-primary block rounded-field px-5 py-2.5 text-center text-body-13 font-[590]"
            >
              {isDemo ? "Create account" : "Save this report"}
            </Link>
            <p className="mt-2.5 text-center text-body-13 text-ink-muted">
              Free during beta. No card required.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
