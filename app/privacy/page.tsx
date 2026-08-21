import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import { Section, SpecTable } from "@/components/page/Spec";

export const metadata: Metadata = {
  title: "Privacy Policy — ReachRadar",
  description:
    "What ReachRadar collects, who it goes to, how long it is kept, and how to get it deleted — in plain language.",
};

const EMAIL = "11reachradar@gmail.com";

function Mailto({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={`mailto:${EMAIL}`}
      className="text-accent transition-colors hover:text-accent-hover"
    >
      {children}
    </a>
  );
}

/* A privacy policy is read by someone trying to answer one specific
   question — "what happens to X?" — so the page opens with the answers in
   a table instead of making them read to find out. The prose sections
   underneath are the detail for anyone who wants it, not the entry point. */
const COLLECTED: [string, React.ReactNode][] = [
  [
    "account data",
    "Email address and name, when you sign in with Google or create an account. Stored in Supabase. Optional — scans run without an account.",
  ],
  [
    "scan data",
    "The domain, brand, category and competitors you provide, plus the full report we generate from them: source list, gap analysis and AI answers.",
  ],
  [
    "server logs",
    "Standard request logs from Vercel, our host: IP address, browser type and pages visited.",
  ],
  [
    "cookies",
    "One session cookie, to keep you signed in. No advertising cookies, no third-party tracking cookies.",
  ],
  [
    "what we never collect",
    "Payment details, and anything from tracking pixels or third-party analytics — we run none.",
  ],
];

const SHARED: [string, React.ReactNode][] = [
  ["Supabase", "Stores your account and scan data"],
  ["Google", "Sign-in via OAuth; Gemini API for the AI answers themselves"],
  ["Groq · Cerebras · Mistral", "Fallback AI providers when the primary is unavailable"],
  ["Tavily", "Web search API used during a scan"],
  ["Vercel", "Hosts the application and collects the server logs above"],
];

const RIGHTS: [string, React.ReactNode][] = [
  [
    "delete your account",
    "Account settings inside the dashboard. Immediate, and it removes your profile.",
  ],
  [
    "delete one report",
    <>
      Email the report URL to <Mailto>{EMAIL}</Mailto> and we remove it
      manually. Self-serve deletion is on the roadmap.
    </>,
  ],
  [
    "export your data",
    <>
      Email <Mailto>{EMAIL}</Mailto>. Actioned within 30 days, usually the
      same week.
    </>,
  ],
  [
    "retention",
    "Scan and account data are kept until you ask us to delete them. There is no automatic expiry today.",
  ],
];

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="privacy policy"
      title="What we collect and why."
      subtitle="Written to be read. The tables answer the common questions; the notes below cover the detail."

    >
      <div className="flex flex-col gap-14">
        <Reveal>
          <p className="label-mono text-ink-faint">last updated · august 2026</p>
        </Reveal>

        {/* Not a section — this is the one thing on the page that can catch
            somebody out, so it sits above the numbered list rather than
            waiting its turn inside it. */}
        <Reveal delay={60}>
          <div className="ticks border border-hairline-strong bg-surface p-6 sm:p-7">
            <p className="label-mono mb-3 text-accent">read this one first</p>
            <p className="text-body-17 text-ink">
              Reports are public to anyone holding the link.
            </p>
            <p className="mt-3 max-w-[64ch] text-body-15 text-ink-secondary">
              Opening a report URL requires no login and no permission. Treat a
              report link exactly as you would treat a public page — if you
              share it, it is shared. Email <Mailto>{EMAIL}</Mailto> if you need
              one taken down.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <Section n={1} title="What we collect">
            <SpecTable rows={COLLECTED} />
          </Section>
        </Reveal>

        <Reveal delay={100}>
          <Section
            n={2}
            title="Who it goes to"
            lede="Running a scan means sending your inputs to the services that do the work. This is the complete list. We do not sell data, we do not run ads, and we do not share anything with anyone not named here."
          >
            <SpecTable rows={SHARED} />
          </Section>
        </Reveal>

        <Reveal delay={120}>
          <Section n={3} title="Your rights, and how to use them">
            <SpecTable rows={RIGHTS} />
          </Section>
        </Reveal>

        <Reveal delay={140}>
          <Section
            n={4}
            title="Questions about this policy"
            lede="They go to the same inbox as everything else, and are answered by the person who wrote it."
          >
            <p className="font-mono text-body-15">
              <Mailto>{EMAIL}</Mailto>
            </p>
          </Section>
        </Reveal>
      </div>
    </PageShell>
  );
}
