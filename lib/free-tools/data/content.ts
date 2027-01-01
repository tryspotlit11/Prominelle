import type { FreeTool } from "../types";

export const CONTENT_TOOLS: FreeTool[] = [
  {
    slug: "word-counter", name: "Word counter", category: "content", mode: "widget",
    title: "Word Counter: Count Words, Characters and Reading Time",
    description: "Count words, characters, sentences and reading time while you type. See if your text fits X, LinkedIn, Instagram and Google. Free and private.",
    line: "Words, characters and reading time as you type.",
    lede: "Paste or type your text. Words, characters, sentences and reading time update while you write, and nothing leaves your device.",
    steps: [["Paste your text", "It is counted in your browser. We never receive it."], ["Check the limits", "See at once if it fits a post, a caption or a meta description."], ["Look at repeated words", "The list of most used words shows what to replace."]],
    sections: [
      { h: "How we count", p: ["A word is letters or numbers in a row. \"Don't\" and \"well-known\" count as one. Reading time uses 238 words a minute, an average for adults who read silently in English. Speaking time uses 140."] },
      { h: "Common lengths", p: [], list: ["A page title: about 60 characters.", "A meta description: about 155 characters.", "An X post: 280 characters on a free account.", "A LinkedIn post: up to 3,000 characters.", "A five-minute talk: about 700 words."] },
    ],
    limits: "Chinese, Japanese and Thai don't put spaces between words, so the word count is wrong there. Use the character count.",
    faq: [["Is my text saved?", "No. The counting happens on your device. If you close the page, the text is gone."], ["How many words should a blog post have?", "As many as the answer needs. There is no number that Google wants."], ["Do spaces count as characters?", "Yes, on most platforms. We show both numbers."]],
    related: ["keyword-density-checker", "summarizer", "grammar-checker", "ai-content-detector"],
  },
  {
    slug: "keyword-density-checker", name: "Keyword density checker", category: "content", mode: "server", cta: "Check density",
    title: "Keyword Density Checker: For Any Page or Text, Free",
    description: "See which words and phrases a page or text uses most, with counts and percent. Check up to 10 keywords of your own. Free, with CSV.",
    line: "See which words a page or text uses most.",
    lede: "Enter a page address or paste your text. See the words and phrases it uses most, and how often your own keywords appear.",
    fields: [{ name: "text", label: "Page address or text", type: "textarea", placeholder: "yourdomain.com/page, or paste your text here", max: 60_000 }, { name: "keywords", label: "Your keywords", type: "text", placeholder: "crm, sales pipeline", optional: true, help: "Up to 10, with commas.", max: 400 }],
    steps: [["Enter an address or a text", "From an address we count the main text, without menus and footer."], ["Look at the phrases", "Two and three word phrases say more about the subject than single words."], ["Check if they match your goal", "If your topic is not near the top, the page talks about something else."]],
    sections: [
      { h: "How density is calculated", p: ["Times used ÷ all words × 100. A word used 10 times in 500 words has a density of 2%."] },
      { h: "Is there a perfect density?", p: ["No. Google has no target number. Very high numbers are a warning, because the text sounds unnatural and Google treats stuffed keywords as spam. Use this tool to find what you repeat too much and what you forgot."] },
    ],
    limits: "Small words such as \"the\" and \"and\" are left out of the lists, in English only. Text that loads with JavaScript can't be counted from an address.",
    faq: [["What density is too high?", "If one phrase is over 3 or 4%, read the text aloud. You will hear if it is too much."], ["Should I count my competitors' pages?", "It is a good way to see what they write about. For several pages at once, use our TF*IDF tool."], ["Is my text stored?", "No. We count it and forget it."]],
    related: ["tf-idf-tool", "word-counter", "on-page-seo-checker", "paraphrasing-tool"],
  },
  {
    slug: "tf-idf-tool", name: "TF*IDF tool", category: "content", mode: "server", cta: "Compare words",
    title: "TF*IDF Tool: Find the Words Your Page Is Missing, Free",
    description: "Compare your page with 2 to 8 competing pages. See the words and topics they share and you lack. Free content gap tool, no signup.",
    line: "Find topics that competing pages cover and you don't.",
    lede: "Compare your page with the ones that rank. We list the words most of them use and you don't, so you see which topics are missing.",
    fields: [{ name: "url", label: "Your page", type: "url", placeholder: "yourdomain.com/page" }, { name: "rivals", label: "Competing pages", type: "textarea", placeholder: "competitor-one.com/page\ncompetitor-two.com/page\ncompetitor-three.com/page", help: "Two to eight, one per line.", max: 4000 }],
    steps: [["Search your keyword", "Copy the addresses of the pages on page one that are like yours."], ["Compare", "We count words in the main text of each page, per 1,000 words, so length does not matter."], ["Think in topics", "If most pages mention \"warranty\" and yours doesn't, readers probably want to know about it."]],
    sections: [
      { h: "What TF*IDF means", p: ["Term frequency is how often a word is on a page. Document frequency is how many pages use it. Put together, they separate words that describe a topic from words that are everywhere.", "We turn it around on purpose: we raise words that many of the ranking pages share, because those are the topics readers expect."] },
      { h: "Don't paste the list into your text", p: ["Google does not reward a list of words. Answer the missing topic in a sentence or a section, and the words come by themselves."] },
    ],
    limits: "You choose the pages, because we don't read Google's results for you. Some sites refuse tools, and then we say which ones we could not read.",
    faq: [["How many pages should I add?", "Three to five good ones are enough. With only two, chance plays a bigger role."], ["Which pages should I leave out?", "Big stores, forums and Wikipedia, if yours is an article. Compare the same kind of page."], ["Do I need this for every page?", "No. Use it for pages that are stuck on page two, or before you renew an old article."]],
    related: ["keyword-density-checker", "seo-compare", "on-page-seo-checker", "outline-generator"],
  },
];
