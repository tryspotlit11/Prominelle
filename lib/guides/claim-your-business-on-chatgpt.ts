import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "December 31, 2026";
const HELP = "https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt";

export const guide: Guide = {
  slug: "claim-your-business-on-chatgpt",
  title: "How to claim your business on ChatGPT (Business Hub, step by step)",
  seoTitle: "Claim Your Business on ChatGPT: Business Hub Guide (2026)",
  description: "Claim your business in ChatGPT's Business Hub: who can, the five ways to verify, what goes wrong, and what the insights show and hide. From OpenAI's own rules.",
  excerpt: "ChatGPT now has business profiles, and yours may already exist. Here is how to claim it, which way of verifying is quickest, and what the numbers inside really mean.",
  category: "How-to",
  cover: "answer",
  published: "2026-12-31",
  author: AUTHOR,
  basis: `The steps come from OpenAI's help page and Business Hub page, read ${READ}. We have started our own claim and are waiting on the identity check, so we have not seen the insights screen of an approved profile. Where that matters, we say so.`,
  verdict: [
    { label: "Where", text: "ChatGPT on the web, then **Business Hub** in the sidebar." },
    { label: "Cost", text: "You do not need to buy ads or an Enterprise plan to claim." },
    { label: "Quickest way in", text: "A code to your business email or phone, if ChatGPT offers it. If not, a DNS record on your domain." },
    { label: "What you get", text: "Correct details, a blue check, and counts of mentions and website clicks." },
    { label: "What you do not get", text: "A better place in answers. OpenAI says claiming does not guarantee it." },
  ],
  sections: [
    {
      id: "should-you",
      title: "Is it worth ten minutes?",
      blocks: [
        shot("openai-business-hub", "OpenAI's page inviting owners to claim their business in ChatGPT", `OpenAI's Business Hub page, ${READ}.`),
        { t: "p", text: "Yes, for almost every business that is allowed in. Your profile is what ChatGPT can show about you, and somebody should make sure it is right. It is also the only place that shows numbers from OpenAI itself." },
        { t: "p", text: "Just do not expect it to make ChatGPT recommend you. That still depends on [how AI picks brands](/blog/how-ai-picks-brands). Not sure if the hub is enough? We compared [Business Hub with an AI visibility tool](/compare/chatgpt-business-hub)." },
      ],
    },
    {
      id: "who",
      title: "Who can claim",
      blocks: [
        { t: "list", items: [
          "You **own the business**, or the owner has allowed you to act for it.",
          "Online shops and online services can claim too, not only places with a street address.",
          "It works outside the United States, where ChatGPT and a way to verify are both available.",
          "What you see depends on your country, type of business and the ways to verify it offers you.",
        ] },
      ],
    },
    {
      id: "steps",
      title: "Claim it, step by step",
      time: "about 10 minutes, plus the wait",
      blocks: [
        { t: "steps", items: [
          { title: "Sign in on the web", body: "Use the account that should own the profile for years. A shared company login is better than a freelancer's." },
          { title: "Open Business Hub", body: "It is in the ChatGPT sidebar. You can also start from [OpenAI's page](https://openai.com/business/businesses-in-chatgpt/)." },
          { title: "Search for your business", body: "Look before you add. A profile may already be there, and a second one only causes trouble." },
          { title: "Confirm the website", body: "Pick your business and check that the website is really yours. Use the name customers know." },
          { title: "Choose how to verify", body: "ChatGPT shows only the ways that work for you. The next section compares them." },
          { title: "Wait for the email", body: "OpenAI reviews the claim and emails you. Read which step was approved. Some features ask for a separate identity check later." },
        ] },
      ],
    },
    {
      id: "verify",
      title: "Which way to verify?",
      blocks: [
        { t: "table", head: ["Way", "What you do", "Pick it if"], rows: [
          ["Business email", "Type the code sent to your business address", "You can open that inbox now"],
          ["Business phone", "Get a code by text, WhatsApp or call", "The listed number is right and near you"],
          ["DNS record", "Add the TXT record at your domain company", "You run an online business and can edit DNS"],
          ["Tag or file on your site", "Add a meta tag to the homepage, or upload one HTML file", "You can edit the site but not the domain"],
          ["Shopify", "Connect the store", "Your shop is on Shopify"],
        ] },
        shot("openai-business-hub-verify", "OpenAI help page with steps to verify by business email and website domain", `OpenAI's instructions for email and domain, ${READ}.`),
        { t: "callout", tone: "tip", title: "Someone else runs your website?", text: "Choose **Someone else updates it** if you see it. You get instructions to forward to them. Never forward a verification code." },
      ],
    },
    {
      id: "problems",
      title: "When it does not work",
      blocks: [
        { t: "table", head: ["What you see", "What OpenAI says to do"], rows: [
          ["“Verification cannot be started”", "Leave your DNS alone. Contact OpenAI Support with your website and the time you tried."],
          ["The DNS record is in, but it still fails", "Compare name and value letter by letter, then give it time. DNS changes are not instant."],
          ["A profile was already submitted for this website", "Someone used another account. Sign in with that one and continue there."],
          ["The wrong person controls it", "Ask them to add you as admin. If you cannot, use **Dispute ownership** in the ••• menu."],
          ["It asks for an ID", "This check is done by a company called Persona. Use your own ID, and the legal name from your registration papers."],
          ["You see another person's details in the ID check", "Stop. Do not add your ID. Check which account you are in, then contact Support."],
        ] },
        { t: "p", text: "Our own claim is at the ID step. If you are a small company, have your registration papers ready before you start. It saves you a second try." },
      ],
    },
    {
      id: "insights",
      title: "What the insights show, and what they hide",
      blocks: [
        { t: "p", text: "After approval, open your profile and choose **Insights**, if you have it. You can switch between 7 and 28 days." },
        { t: "table", head: ["Number", "What it means", "What it does not tell you"], rows: [
          ["Mentions", "For an online business: ChatGPT linked to or cited your site, or showed your offer in shopping", "Times you were named without a link. Those are **not counted**."],
          ["Website clicks", "People who clicked through to your site", "Who they were, or if they bought"],
          ["Discovery topics", "Common themes in answers where you appeared", "The real questions. OpenAI never shares them."],
          ["A blank box", "Too little data, or not ready yet", "It does not mean zero"],
        ] },
        { t: "p", text: "There is one more gap, and it is a big one. The hub shows the answers you were in. It cannot show you the questions where a rival was named and you were missing. For that you have to ask those questions yourself, [by hand](/blog/check-if-chatgpt-recommends-your-saas) or [with a tool](/tools/chatgpt-visibility-checker)." },
      ],
    },
    {
      id: "after",
      title: "What to do once you are in",
      blocks: [
        { t: "list", ordered: true, items: [
          "Fix the name, description, website and contact details.",
          "Add a second admin, so you are not locked out if one person leaves. Admins can do everything, because there is no view-only role.",
          "Selling products? Connect a product feed.",
          "Look at the business agent, but test it well before you publish. It will answer customers in your name.",
          "Write down your mentions and clicks today. In a month you will want something to compare with.",
        ] },
      ],
    },
    {
      id: "questions",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is it free to claim a business on ChatGPT?", a: "OpenAI says you can claim, manage your details and use available insights without buying ads. Its page lists no price for claiming." },
          { q: "Will claiming make ChatGPT recommend me more often?", a: "OpenAI says claiming does not guarantee higher placement or sales." },
          { q: "How long does approval take?", a: "OpenAI gives no fixed time. It emails you when it decides or needs more from you." },
          { q: "Can I export the insights?", a: "Not now. There is no export and no API for them. Note the numbers yourself once a week." },
          { q: "Can I see what people asked about my business?", a: "No. You see themes only. OpenAI does not share people's questions or chats with businesses." },
          { q: "I am in ChatGPT answers but my mentions are blank. Why?", a: "Your name without a link does not count, and small numbers may be hidden. A blank box is not a zero." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "OpenAI Help: setting up your business on ChatGPT", href: HELP, note: `read ${READ}` },
    { label: "OpenAI: Businesses in ChatGPT", href: "https://openai.com/business/businesses-in-chatgpt/", note: `read ${READ}` },
  ],
  related: ["mentions-vs-citations", "fix-wrong-chatgpt-facts", "check-if-chatgpt-recommends-your-saas"],
};
