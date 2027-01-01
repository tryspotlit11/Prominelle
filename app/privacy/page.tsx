import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { SpecTable } from "@/components/page/Spec";
import {
  LegalCallout,
  LegalLayout,
  LegalSection,
  MailButton,
} from "@/components/resources/Legal";

export const metadata: Metadata = {
  title: "Privacy policy — Prominelle",
  description:
    "What Prominelle collects, who it goes to, how long it is kept, and how to get it deleted — in plain language.",
};

const EMAIL = "hello@prominelle.com";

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
    "Email address and name, when you sign in with Google or create an account. Stored in Supabase. Needed to run a scan, so the report is saved to your account. If you answer “How did you hear about us?” when you sign up, we save that too. The free tools work without one.",
  ],
  [
    "free tools",
    "What you type into a free tool, only for as long as it takes to answer. To look something up, we send the website, address or word you entered to the public service that knows it, such as a domain registry, Google or Bing search suggestions, Wikipedia, Wikidata, Hacker News, Tranco, the Internet Archive or Common Crawl. We do not send who you are, and we do not save the result.",
  ],
  [
    "scan data",
    "The domain, brand, category and competitors you provide, plus the full report we generate from them: source list, gap analysis and AI answers.",
  ],
  [
    "Google data, if you connect it",
    "Read-only numbers from your own Search Console and Google Analytics: searches, clicks and visits for your website. We use them only to show you your reports, never change anything in Google, and never sell them. Disconnect any time in Settings → Connections.",
  ],
  [
    "server logs",
    "Standard request logs from Vercel, our host: IP address, browser type and pages visited.",
  ],
  [
    "how the website is used",
    "Google Analytics counts visits and key steps, such as starting a scan or a checkout. Microsoft Clarity shows how public pages are used: clicks, scrolling and replays of visits. It runs without cookies, hides what you type, and is not loaded on sign-in, scan, report or dashboard pages. If you move from a public page into a scan, report or dashboard, Clarity stops recording, and the text there is hidden from it as well.",
  ],
  [
    "cookies",
    "One session cookie, to keep you signed in. Google Analytics also sets its own cookies to count visits, except for visitors from the EEA, the UK and Switzerland, where they stay off. No advertising cookies.",
  ],
  [
    "what we never collect",
    "Card numbers. Polar takes the payment; we only receive your plan, its status and a customer ID. We run no advertising pixels.",
  ],
];

const SHARED: [string, React.ReactNode][] = [
  ["Supabase", "Stores your account and scan data"],
  ["Google", "Sign-in via OAuth; Gemini API to read and summarise AI answers, and to write the answer when you use a free writing tool (we do not save what you enter there); your Search Console and Analytics, only if you connect them; Google Analytics on our own website"],
  ["Microsoft Clarity", "Shows us how public pages of our website are used, without cookies"],
  ["Groq · GitHub Models", "Fallback AI providers when Gemini is unavailable"],
  ["Bright Data", "Asks ChatGPT your tracked questions and returns its answers and sources"],
  ["Polar", "Payments and subscriptions, as our merchant of record"],
  ["Resend", "Sends account and report emails"],
  ["Pexels · Openverse", "Stock photos, only when you add an image in Content"],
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
      Email the domain and scan date to <Mailto>{EMAIL}</Mailto> and we
      remove it manually. Self-serve deletion is on the roadmap.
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

/* Presentation only below: the wording above and in each section is the
   policy itself and is kept exactly as written. */
const TOC = [
  { id: "read-first", label: "Read this one first" },
  { id: "collect", label: "What we collect" },
  { id: "shared", label: "Who it goes to" },
  { id: "rights", label: "Your rights" },
  { id: "questions", label: "Questions" },
];

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="privacy policy"
      title="What we collect and why."
      subtitle="Written to be read. The tables answer the common questions; the notes below cover the detail."
      planet={false}
      closing={false}
    >
      <LegalLayout updated="Last updated · 30 December 2026" toc={TOC}>
        {/* Not a section — this is the one thing on the page that can catch
            somebody out, so it sits above the numbered list rather than
            waiting its turn inside it. */}
        <LegalCallout
          id="read-first"
          label="Read this one first"
          statement="Your reports are only shown inside your signed-in dashboard, unless you share one."
        >
          Until 8 October 2026 anyone holding a report link could open it.
          Those public report pages are gone: old links now ask you to sign in
          and only show a scan to the account that ran it. Since 9 November
          2026 you can press Share report to make a public, read-only link to
          one scan. Anyone with that link can see that scan&apos;s report (not
          your email or your other brands), search engines are told not to
          list it, and you can turn it off at any time. Email{" "}
          <Mailto>{EMAIL}</Mailto> if you have a question about an old link.
        </LegalCallout>

        <LegalSection id="collect" n={1} title="What we collect">
          <SpecTable rows={COLLECTED} />
        </LegalSection>

        <LegalSection
          id="shared"
          n={2}
          title="Who it goes to"
          lede="Running a scan means sending your inputs to the services that do the work. This is the complete list. We do not sell data, we do not run ads, and we do not share anything with anyone not named here."
        >
          <SpecTable rows={SHARED} />
        </LegalSection>

        <LegalSection id="rights" n={3} title="Your rights, and how to use them">
          <SpecTable rows={RIGHTS} />
        </LegalSection>

        <LegalSection
          id="questions"
          n={4}
          title="Questions about this policy"
          lede="They go to the same inbox as everything else, and are answered by the person who wrote it."
        >
          <MailButton email={EMAIL} />
        </LegalSection>
      </LegalLayout>
    </PageShell>
  );
}
