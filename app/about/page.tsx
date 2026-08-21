import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import {
  Section,
  SpecTable,
  ContrastTable,
  StatBand,
} from "@/components/page/Spec";
import { getLedgerStats } from "@/lib/store";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "About — ReachRadar",
  description:
    "ReachRadar tracks which websites AI engines cite when answering questions about your category — live URLs, not a vague score.",
};

/* The honesty section is the most valuable thing on this page, so it is the
   most checkable thing on it. Each row is a claim a reader can verify
   against the product in about a minute — which is the only reason a
   sentence about honesty is worth printing at all. */
const HONESTY: [React.ReactNode, React.ReactNode][] = [
  [
    "Track every AI engine",
    "One engine, tracked properly: Gemini with live Google Search grounding.",
  ],
  [
    "Hand you a score and stop",
    "The score is a caption. The source list is the product.",
  ],
  [
    "Show trend lines we don't have",
    "Every report is a point-in-time snapshot, labelled as one.",
  ],
  [
    "Invent social proof",
    "Every scan in the public counter is a real scan someone ran.",
  ],
  [
    "Guess at training data",
    "Citations come from a live query, not from what a model might remember.",
  ],
];

const METHOD: [string, React.ReactNode][] = [
  ["engine", "Gemini, with Google Search grounding enabled"],
  ["what runs", "A fan-out of real category questions, executed live per scan"],
  [
    "what we capture",
    "The exact URLs cited in each answer, the domain behind each one, and where your brand does and doesn't appear",
  ],
  ["freshness", "Generated at request time — nothing is served from cache"],
  [
    "what we can't see",
    "Engines we don't query, and any answer personalised to a specific user's history",
  ],
];

export default async function AboutPage() {
  const stats = await getLedgerStats();

  return (
    <PageShell
      eyebrow="about"
      title="We track where AI gets its information."
      subtitle="Not a score out of a hundred. The actual list of websites an AI reads before it answers a question about your category."
    >
      <div className="flex flex-col gap-14">
        <Reveal>
          <Section
            n={1}
            title="The shift"
            lede="A growing share of search now starts with an AI answer. Those answers don't come from nowhere — they are assembled from specific websites, directories and roundup articles the model has learned to trust. Most brands have no idea which sites those are, or whether they appear on the list at all."
          >
            <ContrastTable
              left="what SEO tools measure"
              right="what actually decides the answer"
              rows={[
                ["Your position on a results page", "Whether you appear in the answer at all"],
                ["Keywords you rank for", "The dozen domains the answer was assembled from"],
                ["Your own site's authority", "Third-party pages you don't control"],
                ["Traffic you already receive", "Recommendations made before a click exists"],
              ]}
            />
          </Section>
        </Reveal>

        <Reveal delay={80}>
          <Section
            n={2}
            title="How a scan works"
            lede="No configuration and no account. You give a domain; we detect the brand, the category and the competitors from it, then go and ask."
          >
            <SpecTable rows={METHOD} />
          </Section>
        </Reveal>

        <Reveal delay={100}>
          <Section
            n={3}
            title="What we don't do"
            lede="Every tool in this category claims to be honest. Here is ours as a list you can check, line by line, against the product."
          >
            <ContrastTable
              left="we don't"
              right="instead"
              rows={HONESTY}
            />
          </Section>
        </Reveal>

        {stats && stats.scanCount > 0 && (
          <Reveal delay={120}>
            <Section
              n={4}
              title="Where we are"
              lede="Beta, built in the open. These numbers are read live from the database on every page load — if they look small, that is because they are real."
            >
              <StatBand
                items={[
                  { k: "scans run", v: stats.scanCount.toLocaleString() },
                  { k: "categories mapped", v: String(stats.categoryCount) },
                  { k: "engine", v: "Gemini" },
                  { k: "price", v: "Free" },
                ]}
              />
            </Section>
          </Reveal>
        )}

        <Reveal delay={140}>
          <Section
            n={stats && stats.scanCount > 0 ? 5 : 4}
            title="Part of ReachFlow"
            lede="ReachRadar is the first tool in ReachFlow — a set of products built around one thesis: in an AI-first world, the brands that get cited by the right sources win. Placement on other people's pages now matters more than publishing volume on your own."
          />
        </Reveal>
      </div>
    </PageShell>
  );
}
