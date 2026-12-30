import type { Metadata } from "next";
import CalcPage from "@/components/calc/CalcPage";
import VisibilityCost from "@/components/calc/VisibilityCost";
import { TOOLS } from "@/lib/calc/visibility";

const PATH = "/tools/ai-visibility-cost-calculator";
const DESCRIPTION = `What does AI visibility tracking cost? Pick your questions, AI apps and daily or weekly checks. See the monthly price of ${TOOLS.length} tools, cheapest first.`;

export const metadata: Metadata = {
  title: `AI Visibility Tool Cost Calculator: Compare ${TOOLS.length} Prices`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
};

export default function Page() {
  return (
    <CalcPage
      tool="cost-calculator"
      path={PATH}
      title="AI visibility tool cost calculator"
      lede={`Say what you need. See what ${TOOLS.length} tools charge for it, cheapest first. We make one of them, and it is not always the cheapest.`}
      description={DESCRIPTION}
      checked="Prices read December 30 and 31, 2026"
      method={[
        ["Fits", "The tool has a public plan with enough questions, every AI app you ticked and your check frequency. We show the cheapest plan that fits."],
        ["Daily and weekly", "Daily is 30 checks a month. Weekly is 4.3. If a tool only checks daily, a weekly need still gets its daily plan."],
        ["Tools sold by volume", "We multiply questions, apps and checks, then pick the plan that holds that many. For OtterlyAI and Ahrefs, Claude uses more credits, and we count that."],
        ["AI apps", "We count an app only if the tool’s own page lists it for that plan. If the page does not say, we treat it as not covered."],
        ["Order", "Price only. Ours gets no boost, and in a tie it goes last."],
      ]}
      limits={[
        "Quality. A cheap tool may only show charts. Check if it also tells you what to fix.",
        "Tax, extra seats, extra brands and discounts for paying yearly.",
        "Profound and enterprise plans, because their price depends on a quote.",
        "OtterlyAI and ZipTie prices are our estimate from their credit or check rate.",
      ]}
      sources={TOOLS.filter((t) => !t.ours).map((t) => [t.name, t.url])}
      faq={[
        { q: "How much does an AI visibility tool cost?", a: "Public plans start around $29 a month and most small teams pay $29 to $99. Daily checks, more AI apps and more questions raise the price, up to about $500 before you need a quote." },
        { q: "What is the cheapest AI visibility tool?", a: "It depends on what you track. For raw numbers, ZipTie’s pay-per-check price is often the lowest. OtterlyAI and Prominelle both start at $29 a month. Set your own need above to see the order." },
        { q: "How many questions should I track?", a: "Start with 20 to 30 real buyer questions. That is enough to see who AI names in your category. Add more only when you act on the ones you have." },
        { q: "Do I need daily checks?", a: "Usually not. AI answers change from chat to chat, but your position moves slowly. Weekly is enough for most small teams. Pick daily if you run campaigns or report every week." },
        { q: "Is this calculator neutral?", a: "We make Prominelle, so check us. The order is by price only, each tool links to its price page, and the tools that do not fit show the reason." },
      ]}
      reading={[
        ["AI visibility tool pricing, explained", "/blog/ai-visibility-tool-pricing"],
        ["Affordable AI visibility tools", "/blog/affordable-ai-visibility-tools"],
        ["Prominelle compared one to one", "/compare"],
        ["Which AI visibility tools ChatGPT names", "/shortlists/best-ai-visibility-tools-for-saas"],
      ]}
      closing={{ title: "Look before you pay for anything.", sub: "Our first scan is free, with no card. See who AI names in your category and the pages it reads." }}
    >
      <VisibilityCost />
    </CalcPage>
  );
}
