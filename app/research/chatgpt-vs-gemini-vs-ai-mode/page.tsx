import type { Metadata } from "next";
import Link from "next/link";
import Study, { Advice, CsvLink, Findings, textLink } from "@/components/research/Study";
import { EngineName, EngineTable, ToolShares, TopSites } from "@/components/research/EngineParts";
import { Block } from "@/components/shortlists/parts";
import { longDate } from "@/lib/shortlists";
import { ENGINE_KEYS, ENGINE_STUDY as d, ENGINE_STUDY_PATH as PATH, ENGINE_STUDY_PUBLISHED, engineData } from "@/lib/engine-study";

const TITLE = "ChatGPT vs Gemini vs Google AI Mode: Who Gets Recommended?";
const DESCRIPTION = `We asked the three AI apps the same ${d.questions} buyer questions and saved ${d.answers} answers. They share some tools but few sources. Free data.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: PATH, publishedTime: ENGINE_STUDY_PUBLISHED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const gpt = engineData("chatgpt");
const mode = engineData("google_ai_mode");
const gem = engineData("gemini");

const READ: Record<(typeof ENGINE_KEYS)[number], string> = {
  chatgpt: "Goes to the tools’ own websites. The five sites it linked most all sell a tool in this category.",
  google_ai_mode: "Leans on lists and forums. Zapier’s “best AI visibility tools” article was behind a large part of its answers.",
  gemini: "Reddit first, then long guides on company blogs. It links to exact pages, so you can see which article it used.",
};

export default function EngineStudyPage() {
  return (
    <Study
      path={PATH}
      crumb="ChatGPT vs Gemini vs AI Mode"
      title="Do ChatGPT, Gemini and Google AI Mode recommend the same tools?"
      lead={
        <>
          Partly. We asked all three the same {d.questions} buyer questions. Of the tools named in a side-by-side check, {d.brandSpread.one}% were
          named by only one app and {d.brandSpread.three}% by all three. They agree even less on where to look.
        </>
      }
      published={ENGINE_STUDY_PUBLISHED}
      period={`${d.answers} answers, ${longDate(d.from)} to ${longDate(d.to)}.`}
      contents={[["differences", "The differences"], ["sites", "Sites they use"], ["tools", "Tools they name"], ["use", "What to do"], ["data", "Get the data"], ["method", "Method and limits"]]}
      description={DESCRIPTION}
      dataset={{ name: "Same buyer questions in ChatGPT, Google AI Mode and Gemini", description: `Sites linked and tools named in ${d.answers} saved answers to ${d.questions} questions about AI visibility tools.`, from: d.from, to: d.to, files: ["sites.csv", "tools.csv"] }}
      closing={{ title: "See who each AI names in your market.", sub: "Enter your website. We ask the real apps your buyers’ questions and show every answer. The first scan is free." }}
      inputId="domain-engine-study"
    >
      <Findings
        items={[
          { n: `${d.brandSpread.one}%`, title: "of named tools came from one app only", body: `Counted in ${d.sets} checks where all three apps got the same question.` },
          { n: `${d.pairs["chatgpt|gemini"].page} of ${d.sets}`, title: "times ChatGPT and Gemini shared a page", body: "In the other checks they did not link to a single page in common." },
          { n: `${gpt.listShare}% vs ${mode.listShare}%`, title: "of links were “best” or “top” lists", body: `ChatGPT on the left, Google AI Mode on the right. Gemini was at ${gem.listShare}%.` },
        ]}
      />

      <Block id="differences" title="The three apps, side by side" sub="Same questions, same weeks. The last two rows compare an app with itself.">
        <EngineTable />
        <p className="mt-6 max-w-[68ch] text-body-15 text-ink-secondary">
          Those last two rows matter. Ask one app the same question again and only {mode.sameTools} to {gpt.sameTools}% of the tools stay the same. Two different
          apps share {d.pairs["chatgpt|google_ai_mode"].brandOverlap} to {d.pairs["chatgpt|gemini"].brandOverlap}%. So part of the gap is normal change from one answer to the next. The rest is the app.
        </p>
      </Block>

      <Block id="sites" title="Where each app looks" sub="The share of its answers that linked to each site.">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] lg:grid-cols-3">
          {ENGINE_KEYS.map((k) => (
            <div key={k} className="bg-bg p-6">
              <h3 className="text-title-20 text-ink"><EngineName k={k} size={22} /></h3>
              <p className="mt-3 text-body-15 text-ink-secondary lg:min-h-[7.5rem]">{READ[k]}</p>
              <div className="mt-6"><TopSites k={k} /></div>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-[68ch] text-body-15 text-ink-secondary">
          Only {d.siteInAllThree} of {d.sets} checks had one website that all three apps used.
        </p>
      </Block>

      <Block id="tools" title="Who each app names" sub="The share of answers that named each tool. The best-known names are safe everywhere. Below them, it depends on the app.">
        <ToolShares />
        <p className="mt-6 max-w-[68ch] text-body-15 text-ink-secondary">
          ZipTie is a good example. Google AI Mode named it in {mode.topTools.find((t) => t.name === "ZipTie")?.pct}% of answers, and it did not make
          ChatGPT’s twelve most named tools. Someone who checks only ChatGPT would think ZipTie is hardly there.
        </p>
      </Block>

      <Block id="use" title="What to do with this">
        <Advice
          items={[
            ["Check each app on its own", "One score for “AI” hides the story. Write down your result for each app."],
            ["Lists first for Google", <>More than half of the links in AI Mode and Gemini went to lists. Find the ones in your category and <Link key="l" href="/blog/get-on-the-pages-ai-cites" className={textLink}>ask to be added</Link>.</>],
            ["Your own site for ChatGPT", "It opened the sites of the tools it named. Keep your price, features and category clear on your home page and pricing page."],
          ]}
        />
        <p className="mt-6 max-w-[64ch] text-body-15 text-ink-secondary">
          Next: <Link href="/blog/how-to-show-up-in-google-ai-mode" className={textLink}>how to show up in Google AI Mode</Link> and{" "}
          <Link href="/blog/how-to-get-recommended-by-gemini" className={textLink}>how to get recommended by Gemini</Link>.
        </p>
      </Block>

      <Block id="data" title="Get the data" sub="Free to use and quote. Please link to this page as the source.">
        <div className="flex flex-wrap gap-3">
          <CsvLink href={`${PATH}/sites.csv`}>Sites linked, by app and question (CSV)</CsvLink>
          <CsvLink href={`${PATH}/tools.csv`}>Tools named, by app and question (CSV)</CsvLink>
        </div>
        <details className="mt-8 rounded-2xl border border-white/[0.08]">
          <summary className="min-h-12 cursor-pointer px-5 py-3.5 text-body-15 font-[500] text-ink">The {d.questions} questions</summary>
          <ul className="list-disc space-y-2 px-5 pb-5 pl-10 text-body-15 text-ink-secondary">
            {d.questionList.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </details>
      </Block>

      <Block id="method" title="Method and limits">
        <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
          <li>We asked in the real apps, not through an API. Each answer came from a new chat, in English, from the United States or with no country set.</li>
          <li>All {d.questions} questions are about one category: AI visibility tools. Other markets may look different.</li>
          <li>Google AI Mode gives us the site and the page title, not the full address. So we compare pages only between ChatGPT and Gemini.</li>
          <li>AI Mode also hides some sources behind a “+1”. Its real number of sources is higher than we show.</li>
          <li>We looked for 34 known tools by name. A tool outside that list was not counted.</li>
          <li>We sell an AI visibility tool. We left out questions with our own name in them.</li>
        </ul>
        <p className="mt-6 text-body-15 text-ink-secondary">
          Found a mistake? <Link href="/contact" className={textLink}>Tell us</Link> and we will correct it here with a date.
        </p>
      </Block>
    </Study>
  );
}
