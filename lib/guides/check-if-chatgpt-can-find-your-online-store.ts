import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "January 1, 2027";

export const guide: Guide = {
  slug: "check-if-chatgpt-can-find-your-online-store",
  title: "Can ChatGPT find your online store? 5 free checks, tested on real shops",
  seoTitle: "Can ChatGPT find your online store? 5 free checks",
  description: "Five free checks for Shopify and other online stores: crawlers, policies, product data, feed, and whether ChatGPT names you. We ran them on real shops.",
  excerpt: "Before you pay for an AI visibility tool, find out if ChatGPT can read your shop at all. These five checks are free. We ran them on Brooklinen, Chubbies and Etsy and checked the results by hand.",
  category: "How-to",
  cover: "crawler",
  published: "2027-01-01",
  author: AUTHOR,
  basis: `We ran each tool on ${READ} and compared the results with the stores' own public files. Rules come from OpenAI, Shopify and Google pages read the same day. Three of the tools belong to [AI Seller Lab](https://aisellerlab.com/). The question finder in check 5 is ours.`,
  verdict: [
    { label: "Start here", text: "Run a **crawler check**. If `OAI-SearchBot` is blocked, fix that first." },
    { label: "On Shopify", text: "You do not need a separate product feed. You do need **three filled-in policies**." },
    { label: "Not on Shopify or Etsy", text: "Test your product feed before you send it to OpenAI." },
    { label: "The check people skip", text: "Ask ChatGPT what your buyers ask. Being readable does not mean being recommended." },
  ],
  sections: [
    {
      id: "five-checks",
      title: "The five checks at a glance",
      blocks: [
        { t: "table", head: ["Question", "Free tool", "Who needs it"], rows: [
          ["Can AI crawlers open my store?", "[AI Crawler Checker](https://aisellerlab.com/tools/ai-crawler-checker/) by AI Seller Lab", "Every store"],
          ["Are my policies and store files ready?", "[Agentic Commerce Readiness Checker](https://aisellerlab.com/tools/agentic-commerce-readiness-checker/) by AI Seller Lab", "Shopify stores"],
          ["Is my product data readable?", "[Rich Results Test](https://search.google.com/test/rich-results) by Google", "Every store"],
          ["Will OpenAI accept my feed?", "[ChatGPT Product Feed Checker](https://aisellerlab.com/tools/chatgpt-product-feed-checker/) by AI Seller Lab", "Stores that build their own feed"],
          ["Does ChatGPT name my store?", "[Buyer question finder](/tools/buyer-question-finder), ours, then ChatGPT itself", "Every store"],
        ] },
        { t: "p", text: "The first four tell you if AI **can** read your shop. Only the last one tells you if it **recommends** you." },
      ],
    },
    {
      id: "crawlers",
      title: "Check 1: can AI crawlers open your store?",
      time: "1 minute",
      blocks: [
        { t: "p", text: "ChatGPT uses a crawler called `OAI-SearchBot` to find pages for its search answers. OpenAI says a site that blocks it [will not be shown in those answers](https://developers.openai.com/api/docs/bots), though a plain link to it can still appear. `GPTBot` is a different crawler, for training. Blocking that one does not take you out of search." },
        { t: "p", text: "Type your address into AI Seller Lab's crawler checker. It reads your robots.txt, then asks your home page for a reply under each crawler's name. We tried two shops:" },
        { t: "table", head: ["Store", "robots.txt", "Live request", "Our own check"], rows: [
          ["brooklinen.com", "All ten allowed", "OK for all nine it can test", "Same for the three AI crawlers we tried"],
          ["etsy.com", "All ten allowed", "Inconclusive. Etsy refused the tool", "Same. Etsy refused our normal request too"],
        ] },
        shot("aisellerlab-crawlers", "AI Seller Lab's crawler checker showing that all search crawlers can reach brooklinen.com", `AI Seller Lab's crawler checker on brooklinen.com, ${READ}.`),
        { t: "p", text: "The Etsy row is why we like this tool. A simpler checker would have shouted “blocked”. This one saw that Etsy also refused an ordinary browser request, and said it could not tell." },
        { t: "callout", tone: "tip", title: "If a crawler is blocked", text: "Look at your robots.txt first, then at any bot-blocking app or firewall. OpenAI says a robots.txt change can take about 24 hours to count." },
      ],
    },
    {
      id: "readiness",
      title: "Check 2: are your policies and store files ready?",
      time: "2 minutes",
      blocks: [
        { t: "p", text: "Products from Shopify stores reach ChatGPT through Shopify Catalog. [Shopify's rules](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt) are short:" },
        { t: "list", items: [
          "Your store sells to customers in the United States. It can be based anywhere.",
          "Your products are eligible for Shopify Catalog.",
          "Your terms of service, privacy policy, and return and refund policy are filled in under Settings > Policies.",
          "You have accepted Shopify's extra terms for agentic storefronts.",
        ] },
        { t: "p", text: "The readiness checker looks at 11 public signs of this. It cannot see inside your Shopify admin, and it says so." },
        shot("aisellerlab-readiness", "Agentic Commerce Readiness Checker result for brooklinen.com with 2 items to fix and 8 passed", `The readiness checker on brooklinen.com, ${READ}: 8 of 11 passed.`),
        { t: "h3", text: "A red row is a question, not a verdict" },
        { t: "p", text: "On chubbiesshorts.com the tool found three gaps, including missing policies. We looked by hand. Chubbies does have a privacy policy and terms, but at `/pages/privacy` and `/pages/terms-of-use`. The tool only looks at Shopify's standard `/policies/` addresses. It also timed out on a sitemap that opened for us in under three seconds." },
        { t: "p", text: "So open the page yourself before you change anything. If you use Shopify's standard setup, the result should be closer to the truth. Large stores with a custom front end will see more false alarms." },
      ],
    },
    {
      id: "product-data",
      title: "Check 3: is your product data readable?",
      time: "3 minutes",
      blocks: [
        { t: "p", text: "Product structured data is a small block of code that states the name, price and stock of an item. It saves a crawler from guessing." },
        { t: "p", text: "The readiness checker said one Brooklinen towel page had none. We opened the page's code and found out why. The data is there, but JavaScript adds it after the page loads. A crawler that does not run JavaScript would miss it." },
        { t: "steps", items: [
          { title: "Test one product page", body: "Paste its address into Google's [Rich Results Test](https://search.google.com/test/rich-results). Google itself [recommends it](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing) for product pages." },
          { title: "Look at the raw page", body: "In your browser, choose “View page source” and search for `application/ld+json`. You want a block there that says `Product`." },
          { title: "If only the first test passes", body: "Ask your developer to put the data in the page itself instead of adding it with JavaScript." },
        ] },
      ],
    },
    {
      id: "feed",
      title: "Check 4: do you need a ChatGPT product feed?",
      time: "5 minutes",
      blocks: [
        { t: "p", text: "Probably not, if you are on Shopify or Etsy. [OpenAI says](https://chatgpt.com/merchants) those catalogs are already connected. On other platforms a feed is optional, but it gives you more control over what ChatGPT shows." },
        { t: "p", text: "If you build one, run it through the feed checker first. We used its built-in sample. It flagged eight errors and one warning in a tiny file, and they were the sort anyone makes:" },
        { t: "table", head: ["In the file", "What the spec wants"], rows: [
          ["`$18.00`", "`18.00 USD`"],
          ["`In Stock`", "`in_stock`"],
          ["`USA`", "`US`"],
          ["A barcode with dashes", "Digits only"],
          ["A sale price equal to the normal price", "A lower price, or leave it empty"],
        ] },
        { t: "p", text: "The page says your file is read in your browser and not uploaded. It does not open your product links, so click a few yourself." },
      ],
    },
    {
      id: "recommended",
      title: "Check 5: does ChatGPT actually name your store?",
      time: "10 minutes",
      blocks: [
        { t: "p", text: "A shop can pass all four checks and never be mentioned. Crawlers and feeds open the door. They do not make anyone choose you." },
        { t: "steps", items: [
          { title: "Get your questions", time: "1 minute", body: "Put your address into our [buyer question finder](/tools/buyer-question-finder). For Brooklinen it gave nine, such as “Alternatives to Quince for master bedrooms”. One was poor: nobody asks which sheets are “easiest to set up”. Drop the ones your buyers would never say." },
          { title: "Ask ChatGPT", time: "7 minutes", body: "Use a logged-out window, so your own history does not help you. Ask five to ten questions." },
          { title: "Write down two things", time: "2 minutes", body: "Which shops were named, and which pages were linked as sources. Those pages are where you want to be mentioned." },
        ] },
        { t: "p", text: "Answers change from day to day, so repeat it before you decide anything. If rivals keep showing up and you do not, read [how AI picks which brands to name](/blog/how-ai-picks-brands) and [how to get on the pages it cites](/blog/get-on-the-pages-ai-cites)." },
      ],
    },
    {
      id: "about-ai-seller-lab",
      title: "Who is behind AI Seller Lab?",
      blocks: [
        { t: "p", text: "[AI Seller Lab](https://aisellerlab.com/) is run by Karamat Ali. It has 31 free tools and hands-on tests for people who sell on Shopify, Amazon, Etsy and eBay, and there is no sign-up. Each tool page shows when its facts were last checked and what it could not test. The site says it is paid for by ads and a few labelled affiliate links." },
        { t: "proscons", pros: ["Says “inconclusive” when it cannot tell", "Links each rule to the official page", "Covers fees and listings too, not only AI"], cons: ["Can raise false alarms on custom-built stores", "Checks if you are readable, not if you are recommended", "One check at a time, with no history"] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How do I get my Shopify store on ChatGPT?", a: "Products come through Shopify Catalog, so there is no feed to build. Sell to US customers, fill in your three policies, accept Shopify's agentic storefront terms and make sure your products are eligible. Then check the Agentic settings in your Shopify admin." },
          { q: "Does blocking GPTBot remove my store from ChatGPT?", a: "No. GPTBot is for training. OAI-SearchBot is the one used for ChatGPT search. OpenAI treats the two settings separately." },
          { q: "Do I need a paid AI visibility tool for my store?", a: "Not at first. Do these five checks. Pay only if you want the same questions asked again and again, with a record of what changed. Our guide to [tools for small businesses](/blog/ai-visibility-tools-for-small-businesses) says who should skip them." },
          { q: "Will passing these checks get my products recommended?", a: "No one can promise that. They remove reasons for being left out. Reviews, useful product pages and mentions on other sites still matter." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "OpenAI: overview of its crawlers", href: "https://developers.openai.com/api/docs/bots", note: `Read ${READ}` },
    { label: "OpenAI: ChatGPT for merchants", href: "https://chatgpt.com/merchants", note: `Read ${READ}` },
    { label: "Shopify Help: ChatGPT", href: "https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt", note: `Read ${READ}` },
    { label: "Google: merchant listing structured data", href: "https://developers.google.com/search/docs/appearance/structured-data/merchant-listing", note: `Read ${READ}` },
    { label: "AI Seller Lab: how it tests", href: "https://aisellerlab.com/editorial-policy/", note: `Read ${READ}` },
  ],
  related: ["claim-your-business-on-chatgpt", "ai-visibility-tools-for-small-businesses", "how-ai-picks-brands"],
};
