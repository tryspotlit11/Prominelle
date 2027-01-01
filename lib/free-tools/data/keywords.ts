import type { FreeTool, Field } from "../types";

const COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "India", "Pakistan", "Germany", "France", "Spain", "Italy", "Netherlands", "Brazil", "Mexico", "United Arab Emirates", "Singapore"];
const kw = (placeholder: string): Field => ({ name: "keyword", label: "Your word or phrase", type: "text", placeholder, max: 80 });
const country: Field = { name: "country", label: "Country", type: "select", options: COUNTRIES };

export const KEYWORD_TOOLS: FreeTool[] = [
  {
    slug: "keyword-generator", name: "Keyword generator", category: "keywords", mode: "server", cta: "Find keywords",
    title: "Free Keyword Generator: 100+ Ideas From Google Searches",
    description: "Enter one word and get keyword ideas that people really type into Google. Sorted into buyers, questions and ideas. Free CSV, no signup.",
    line: "Get keyword ideas people really type into Google.",
    lede: "Enter one word. Get the phrases people really type into Google, sorted into buyers, questions and other ideas.",
    fields: [kw("email marketing"), country],
    steps: [["Enter a short phrase", "One to three words work best. Use your buyer's word, not your own."], ["Start with \"People who may buy\"", "They search for the best, the price or an alternative."], ["Search it yourself", "Open Google and look at the first page. If small sites rank there, you have a chance."]],
    sections: [
      { h: "Where the ideas come from", p: ["When you type in Google, it suggests endings. Those suggestions come from real searches. We ask for your phrase with every letter and many small words, such as \"for\", \"vs\" and \"how\", and put the answers together."] },
      { h: "How to choose without search volume", p: [], list: ["Pick phrases of three words or more. They are clearer and often easier.", "Pick what you can answer better than the pages on page one.", "Pick phrases that lead to your product.", "Check your own numbers later in Google Search Console. They are free and real."] },
    ],
    limits: "We show no search volume or difficulty. That data is sold by a few companies, and we would rather show none than invent it.",
    faq: [["Why is there no search volume?", "Exact volumes are not public. With a Google Ads account, Keyword Planner shows you free ranges."], ["In which order are they?", "We keep Google's own order, which usually puts common searches first. It is a hint, not a number."], ["Can I use other languages?", "Yes. Choose the country and type your word in its language."]],
    related: ["question-keyword-tool", "youtube-keyword-tool", "google-location-changer", "on-page-seo-checker"],
  },
  {
    slug: "question-keyword-tool", name: "Question keyword tool", category: "keywords", mode: "server", cta: "Find questions",
    title: "Question Keyword Tool: Find What People Ask on Google",
    description: "Find the how, what, why and which questions people type into Google about your topic. Good for blog posts, FAQs and AI answers. Free.",
    line: "Find the questions people ask about a topic.",
    lede: "See the questions people type into Google about your subject, grouped by how, what, why, which and more.",
    fields: [kw("solar panels"), country],
    steps: [["Enter a topic", "Use a thing or a task, like \"solar panels\" or \"invoice\"."], ["Read the groups", "\"How\" wants a guide. \"Which\" and \"can\" often come before buying."], ["Answer them on one page", "Use the question as the heading and answer it in the first two sentences below."]],
    sections: [
      { h: "Why questions are worth more now", p: ["People ask AI apps in full questions. A page that answers a question clearly can be shown in Google, in AI Overviews and in chat answers. Write the short answer first, then the details."] },
      { h: "Is this \"People also ask\"?", p: ["Not exactly. That box on Google's results page is its own list. We use Google's typing suggestions, which are open and come from real searches. The two lists are often close."] },
    ],
    limits: "Google suggests only some of all questions. A rare question can be missing and still be worth a page.",
    faq: [["How many questions should one page answer?", "As many as belong together. Five to eight good answers are better than thirty thin ones."], ["Should I add FAQ schema?", "It does no harm, but Google removed FAQ results for most sites in 2023. Do it for clarity, not for extra space in Google."], ["Why do I get few results?", "The phrase is too exact. Try one or two words."]],
    related: ["keyword-generator", "buyer-question-finder", "query-fan-out-generator", "ai-content-checker"],
  },
  {
    slug: "youtube-keyword-tool", name: "YouTube keyword tool", category: "keywords", mode: "server", cta: "Find keywords",
    title: "YouTube Keyword Tool: Free Ideas From YouTube Search",
    description: "See what people type into YouTube's search box about your topic. Free keyword ideas for titles, descriptions and new videos, with CSV.",
    line: "See what people search for on YouTube.",
    lede: "People search differently on YouTube than on Google. See what they type there about your topic, and plan your next videos.",
    fields: [kw("meal prep"), country],
    steps: [["Enter your topic", "Use the words a viewer would use."], ["Look for clear wishes", "\"meal prep for beginners\" tells you exactly what the video must show."], ["Use one in your title", "Say the same words early in the video and in the first line of the description."]],
    sections: [
      { h: "Choose a phrase you can win", p: ["Search it on YouTube. If all results come from huge channels, add a detail: for whom, how long, which tool. If results are old or off topic, that is your gap."] },
      { h: "Keywords are only the start", p: ["YouTube watches if people click and if they stay. The phrase helps the right viewer find you. The title, the thumbnail and the first 30 seconds do the rest."] },
    ],
    limits: "We show what YouTube suggests, without search volume. Nobody outside YouTube has exact numbers.",
    faq: [["Do YouTube tags still matter?", "Very little. YouTube says that tags help mostly when a word is often misspelled. Put your effort in the title."], ["Can a video rank in Google too?", "Yes, often for \"how to\" searches. Clear chapters and a good description help."], ["Should I use the exact phrase as my title?", "Start with it, then add a reason to click. Our YouTube title generator gives you versions."]],
    related: ["keyword-generator", "blog-title-generator", "content-idea-generator", "amazon-keyword-tool"],
  },
  {
    slug: "amazon-keyword-tool", name: "Amazon keyword tool", category: "keywords", mode: "server", cta: "Find keywords",
    title: "Amazon Keyword Tool: Free Ideas From Amazon Search",
    description: "See what shoppers type into Amazon's search box. Free keyword ideas for product titles, bullet points and ads on Amazon.com, with CSV.",
    line: "See what shoppers type into Amazon.",
    lede: "People on Amazon want to buy. See what they type into its search box, and use those words in your listing.",
    fields: [kw("water bottle")],
    steps: [["Enter your product", "Use the plain name, without your brand."], ["Collect the details", "Sizes, colors, materials and \"for\" phrases show what shoppers care about."], ["Use them where they are true", "Main words in the title, the rest in bullet points and the hidden search terms."]],
    sections: [
      { h: "Good even if you don't sell on Amazon", p: ["These are the words of buyers. They show which features matter, and they make good headings, filters and product names in your own store."] },
      { h: "Where keywords go in a listing", p: [], list: ["Title: what it is, the main feature, size or count.", "Bullet points: one benefit each, with the detail shoppers search.", "Backend search terms: other names, without repeating words."] },
    ],
    limits: "The ideas come from Amazon.com in the United States. Other Amazon shops can differ. No search volume is shown.",
    faq: [["Do I need to repeat a keyword?", "No. Once in the listing is enough for Amazon to find it."], ["Can I use a competitor's brand name?", "No. Amazon does not allow it in your listing, and it can get your product removed."], ["Why are some brands in the list?", "Because shoppers search for them. Skip them in your text and use them only to know your rivals."]],
    related: ["product-description-generator", "keyword-generator", "bing-keyword-tool", "image-alt-text-generator"],
  },
  {
    slug: "bing-keyword-tool", name: "Bing keyword tool", category: "keywords", mode: "server", cta: "Find keywords",
    title: "Bing Keyword Tool: Free Keyword Ideas From Bing Search",
    description: "See what people type into Bing about your topic. Free keyword ideas with questions and buying phrases, for a less crowded search engine.",
    line: "Find ideas from Bing, with less competition.",
    lede: "Bing has fewer visitors than Google, and far fewer sites that work for it. See what people type there.",
    fields: [kw("accounting software"), country],
    steps: [["Enter your topic", "Short phrases give the most ideas."], ["Compare with Google", "Run the same word in our keyword generator. What is only on Bing is your extra."], ["Get your site into Bing", "Add it in Bing Webmaster Tools. You can import it from Search Console."]],
    sections: [
      { h: "Why Bing is worth an hour", p: ["Bing is the standard search on many Windows work computers, so it often reaches office workers. Its index is also used by Microsoft Copilot and by other search engines.", "The same good page works for both. You don't need a separate site, only to be indexed."] },
    ],
    limits: "We show Bing's suggestions, without volume. Bing Webmaster Tools has a free keyword report with numbers, after you add your site.",
    faq: [["Is Bing SEO different?", "Mostly the same. Bing gives a little more weight to exact words in titles and headings."], ["How do I tell Bing about new pages?", "Use IndexNow. Many site systems and plugins have it built in."], ["Does ChatGPT use Bing?", "OpenAI has said that ChatGPT search uses several providers, Bing among them, next to its own bot. Being in Bing is a cheap safety step."]],
    related: ["keyword-generator", "question-keyword-tool", "seo-checker", "ai-crawler-check"],
  },
  {
    slug: "google-location-changer", name: "Google location changer", category: "keywords", mode: "widget",
    title: "Google Location Changer: Search Google From Any City",
    description: "See Google results as if you were in New York, London, Dubai or 30 other cities. Free, no VPN. Good for checking local rankings and ads.",
    line: "See Google results from another city, no VPN.",
    lede: "Google changes its results for each place. Choose a city and open Google as if you were there. No VPN needed.",
    steps: [["Write your search", "Use what a customer there would type."], ["Choose a city", "And a language, if it should differ from the local one."], ["Open Google", "A new tab shows the results for that place."]],
    sections: [
      { h: "When this is useful", p: [], list: ["You serve a city where you don't live.", "You want to see local rivals and their ads.", "A client says \"I don't see us in Google\" and sits somewhere else."] },
      { h: "How it works", p: ["Google accepts a place inside the address of a search. We write that part for you, with the country and the language, and turn off personal results. Use a private window if you are signed in to Google."] },
    ],
    limits: "Google decides how closely it follows the place. Map results can still lean toward your real location.",
    faq: [["Is this allowed?", "Yes. You open a normal Google page with a special link."], ["Why do I see other results than my customer?", "Time, device and history also change results. Two people are rarely shown the same page."], ["My city is not in the list.", "Choose the nearest big city. Most results are the same within a region."]],
    related: ["keyword-generator", "serp-snippet-generator", "question-keyword-tool", "on-page-seo-checker"],
  },
];
