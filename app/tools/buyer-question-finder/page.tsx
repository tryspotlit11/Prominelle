import type { Metadata } from "next";
import CalcPage from "@/components/calc/CalcPage";
import QuestionFinder from "@/components/calc/QuestionFinder";

const PATH = "/tools/buyer-question-finder";
const DESCRIPTION = "Enter your website and get buyer questions to ask ChatGPT, plus real searches from Google’s suggestions. Free, no account. Copy the list and start tracking.";

export const metadata: Metadata = {
  title: "Free Buyer Question Finder: What to Ask ChatGPT",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
};

export default function Page() {
  return (
    <CalcPage
      tool="question-finder"
      path={PATH}
      title="Buyer question finder"
      lede="Enter your website. Get the questions buyers may ask AI before they choose a tool like yours."
      description={DESCRIPTION}
      checked="Takes about 10 seconds"
      heading="Where the questions come from"
      method={[
        ["Your website", "We read your homepage to learn what you sell and who it is for."],
        ["Suggested questions", "We write these from your homepage. They are good starting points, not a record of what people typed."],
        ["Real searches", "These come from Google’s own suggestion box for your category, United States, English. People do search them."],
      ]}
      limits={[
        "Search volume. Google’s suggestion box does not give numbers, and we do not invent them.",
        "What people type into ChatGPT. OpenAI does not publish it.",
        "Your answers. This tool finds questions. The free scan asks them.",
      ]}
      faq={[
        { q: "What is a buyer question?", a: "A question someone asks before they buy, like “best help desk for a small SaaS”. It does not include your brand name. If AI names you there, you reach people who do not know you yet." },
        { q: "How many should I track?", a: "Start with 20 to 30. Mix “best” questions, problems, comparisons and prices." },
        { q: "Can I trust the suggested questions?", a: "Read them first. You know your buyers better than we do. Keep the ones a real customer would say, and change the rest.", link: { href: "/blog/check-if-chatgpt-recommends-your-saas", label: "How to check them by hand" } },
        { q: "Do you save my website?", a: "We do not save your list. We read your public homepage once to write it." },
      ]}
      reading={[
        ["Check if ChatGPT recommends your SaaS", "/blog/check-if-chatgpt-recommends-your-saas"],
        ["How AI picks brands", "/blog/how-ai-picks-brands"],
        ["Get your SaaS recommended by ChatGPT", "/blog/get-your-saas-recommended-by-chatgpt"],
        ["ChatGPT visibility checker", "/tools/chatgpt-visibility-checker"],
      ]}
      closing={{ title: "Now see who gets named.", sub: "The free scan asks your questions in ChatGPT, Google AI Mode and Gemini, and shows every answer." }}
    >
      <QuestionFinder />
    </CalcPage>
  );
}
