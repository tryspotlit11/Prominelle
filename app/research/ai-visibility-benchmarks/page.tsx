import type { Metadata } from "next";
import Link from "next/link";
import Study, { Advice, Bar, CsvLink, Findings, textLink } from "@/components/research/Study";
import { Block, ToolLogo } from "@/components/shortlists/parts";
import { longDate } from "@/lib/shortlists";
import { BENCH_PATH as PATH, BENCH_PUBLISHED, benchmarks } from "@/lib/shortlists/benchmarks";

const b = benchmarks();
const rate = (p: number) => b.places.find((x) => x.place === p)!.rate;
const TITLE = "AI Visibility Benchmarks: What Is a Good Mention Rate?";
const DESCRIPTION = `How often ChatGPT names the top tools in ${b.topics.length} software categories, counted from ${b.answers} real answers. Compare your own rate. Free data.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: PATH, publishedTime: BENCH_PUBLISHED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const ORDINAL: Record<number, string> = { 1: "1st", 3: "3rd", 5: "5th", 8: "8th", 10: "10th" };

const LEVELS: [string, string, string][] = [
  ["Every answer", "You are on the shortlist", "Protect it. Keep your facts right, and watch who else joins."],
  ["More than half", "You are close", "Look at the answers that left you out. See which pages they used."],
  ["Some answers", "ChatGPT knows you, but does not rely on you", "Get named on more of the lists it reads in your category."],
  ["No answers", "Normal for a new product", "Start with one narrow question, such as “for small agencies”. Broad ones are the hardest."],
];

export default function BenchmarksPage() {
  return (
    <Study
      path={PATH}
      crumb="AI visibility benchmarks"
      title="What is a good AI visibility score?"
      lead={
        <>
          For ChatGPT, it is close to all or nothing. In {b.topics.length} software categories, the tool in 5th place was usually named in {rate(5)}% of answers. The
          tool in 8th place was named in {rate(8)}%. A short list of about six names takes almost everything.
        </>
      }
      published={BENCH_PUBLISHED}
      period={`${b.answers} ChatGPT answers, ${longDate(b.from)} to ${longDate(b.to)}, United States.`}
      contents={[["places", "By place"], ["levels", "Read your score"], ["categories", "By category"], ["use", "What to do"], ["data", "Get the data"], ["method", "Method and limits"]]}
      description={DESCRIPTION}
      dataset={{ name: "How often ChatGPT names software tools, by category", description: `Mention rate of ${b.tools} tools in ${b.topics.length} software categories, from ${b.answers} ChatGPT answers.`, from: b.from, to: b.to, files: ["benchmarks.csv"] }}
      closing={{ title: "What is your mention rate?", sub: "Enter your website. We ask ChatGPT, Google AI Mode and Gemini your buyers’ questions and count how often you are named. The first scan is free." }}
      inputId="domain-benchmarks"
    >
      <Findings
        items={[
          { n: String(b.perAnswer), title: "tools named in a usual answer", body: "The middle of all categories. Smaller than most “best of” articles." },
          { n: `${b.always} of ${b.tools}`, title: "tools were in every single answer", body: "Once a tool is on the list, it tends to stay there." },
          { n: `${b.once} of ${b.tools}`, title: "tools were named only once", body: "One lucky answer is common. It does not mean you are on the list." },
        ]}
      />

      <Block id="places" title="How often each place is named" sub="The middle result of all categories. We ranked the tools in each category by how often ChatGPT named them.">
        <dl className="max-w-2xl">
          {b.places.map((p) => (
            <div key={p.place} className="grid grid-cols-[5rem_1fr] items-center gap-5 border-t border-white/[0.07] py-4">
              <dt className="text-body-15 font-[500] text-ink">{ORDINAL[p.place]} place</dt>
              <dd><Bar pct={p.rate} strong={p.rate > 50} /></dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-[64ch] text-body-15 text-ink-secondary">
          The drop is sudden. There is not much middle ground between “always named” and “hardly named”. In most categories there was no 10th tool at all.
        </p>
      </Block>

      <Block id="levels" title="What your score means" sub="Mention rate is the share of answers that name you. Ask one buyer question five times in new chats, then find your row.">
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
          <table className="w-full min-w-[36rem] text-left text-body-15">
            <thead className="bg-white/[0.04] text-ink">
              <tr>{["You are named in", "What it means", "What to do"].map((h) => <th key={h} scope="col" className="px-5 py-3 font-[550]">{h}</th>)}</tr>
            </thead>
            <tbody className="text-ink-secondary">
              {LEVELS.map(([a, m, t]) => (
                <tr key={a} className="border-t border-white/[0.07]">
                  <th scope="row" className="px-5 py-4 font-[500] text-ink">{a}</th>
                  <td className="px-5 py-4">{m}</td>
                  <td className="px-5 py-4">{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 max-w-[64ch] text-body-15 text-ink-secondary">
          Do not compare scores from two different tools. Each one counts in its own way, and a score also depends on which questions you track.
        </p>
      </Block>

      <Block id="categories" title="Benchmarks by category" sub="Settled categories are at the top. Open ones, where tools come and go, are at the bottom.">
        <ul>
          {b.topics.map((t) => (
            <li key={t.slug} className="grid gap-4 border-t border-white/[0.07] py-6 lg:grid-cols-[15rem_1fr]">
              <div>
                <h3 className="text-body-17 font-[500] text-ink">
                  <Link href={`/shortlists/${t.slug}`} className="hover:underline hover:underline-offset-4">{t.name}</Link>
                </h3>
                <p className="numeric mt-1.5 text-body-13 text-ink-muted">
                  {t.always.length} of {t.tools.length} tools in all {t.answers} answers
                </p>
                {t.topSite && <p className="mt-1 text-body-13 text-ink-muted">Most used site: {t.topSite.domain} ({t.topSite.n} of {t.answers})</p>}
              </div>
              <ul className="flex flex-wrap content-start gap-2">
                {t.tools.map((x) => (
                  <li key={x.name} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-body-13 ${x.rate === 100 ? "border-white/20 bg-white/[0.06] text-ink" : "border-white/[0.07] text-ink-muted"}`}>
                    <ToolLogo domain={x.domain} name={x.name} size={16} />
                    {x.name}
                    <span className="numeric text-ink-muted">{x.rate}%</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="use" title="What to do with this">
        <Advice
          items={[
            ["Measure per question", "An average hides a lot. You can be at 100% on one question and zero on nine."],
            ["Go narrow first", "Broad lists are full. “Best CRM for two-person agencies” has more room than “best CRM”."],
            ["Choose open categories", "Where tools come and go, ChatGPT has not settled. A new name may have a better chance there."],
          ]}
        />
        <p className="mt-6 max-w-[64ch] text-body-15 text-ink-secondary">
          Next: <Link href="/blog/how-often-to-check-ai-visibility" className={textLink}>how often to check your AI visibility</Link>, or{" "}
          <Link href="/research/chatgpt-first-pick" className={textLink}>which tool ChatGPT names first</Link>.
        </p>
      </Block>

      <Block id="data" title="Get the data" sub="Free to use and quote. Please link to this page as the source.">
        <CsvLink href={`${PATH}/benchmarks.csv`}>Mention rate of {b.tools} tools (CSV)</CsvLink>
      </Block>

      <Block id="method" title="Method and limits">
        <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
          <li>One broad buyer question per category, asked 4 to 7 times in the real ChatGPT app, logged out, in a new chat each time, from the United States.</li>
          <li>With so few answers, 100% means “every time we asked”, not “always”. One more answer could change it.</li>
          <li>Software only, and ChatGPT only. Google AI Mode and Gemini <Link href="/research/chatgpt-vs-gemini-vs-ai-mode" className={textLink}>behave differently</Link>.</li>
          <li>This page shows how things are. It does not prove why a tool is named.</li>
          <li>We sell an AI visibility tool. ChatGPT did not name us in any of these answers.</li>
        </ul>
      </Block>
    </Study>
  );
}
