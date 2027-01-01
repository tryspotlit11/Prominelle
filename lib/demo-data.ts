import type { ScanData } from "./store";

/* The one example behind every small drawing on the site: Tally (tally.so), a
   public form builder we scanned twice with Prominelle on 1 Jan 2027 (UTC).
   Real questions, real ChatGPT answers (shortened, never reworded), real pages
   and counts, the same numbers as the app pictures in lib/shots.ts and the
   homepage dashboard (lib/demo-report.ts). Tally is not a customer.

   Until 2 Jan 2027 this was a made-up brand, "Acme Email". Do not put made-up
   numbers back in here: anything invented belongs under an "Example" label. */
const DOMAINS: Record<string, string> = {
  Tally: "tally.so",
  Jotform: "jotform.com",
  Fillout: "fillout.com",
  "Google Forms": "forms.google.com",
  Typeform: "typeform.com",
  "Cognito Forms": "cognitoforms.com",
  Formstack: "formstack.com",
  Paperform: "paperform.co",
  HeyForm: "heyform.net",
  Formester: "formester.com",
};
export const brandDomain = (name: string) => DOMAINS[name] ?? `${name.toLowerCase().replace(/\s+/g, "")}.com`;
/** Every rival an example answer names. */
export const RIVAL_NAMES = Object.keys(DOMAINS).filter((n) => n !== "Tally");
/** Points of visibility since the scan before. */
export const VISIBILITY_CHANGE: Record<string, number> = { Tally: 6, Jotform: 15, Fillout: -5, "Google Forms": 0, Typeform: 9 };

const src = (domain: string, citationCount: number, title: string, brandPresent = false) => ({
  domain,
  urls: [`https://${domain}`],
  titles: [title],
  citationCount,
  brandPresent,
});

export const DEMO_SCAN: ScanData & { id: string } = {
  id: "tally",
  domain: "tally.so",
  brandName: "Tally",
  category: "online form builder",
  competitors: ["Jotform", "Fillout", "Google Forms", "Typeform"],
  /* visibility rate over both scans: share of ChatGPT answers naming it */
  score: 76,
  competitorScores: { Jotform: 72, Fillout: 61, "Google Forms": 50, Typeform: 41 },
  rank: 1,
  totalInCategory: 16,
  /* times cited across both scans */
  sourceList: [
    src("tally.so", 73, "Tally", true),
    src("jotform.com", 39, "Jotform"),
    src("fillout.com", 28, "Fillout"),
    src("typeform.com", 23, "Typeform"),
    src("forms.google.com", 22, "Google Forms"),
    src("zapier.com", 15, "The 11 best online form builder apps in 2026"),
    src("paperform.co", 8, "Paperform"),
    src("hackceleration.com", 4, "hackceleration.com"),
  ],
  gaps: [src("zapier.com", 15, "The 11 best online form builder apps in 2026"), src("hackceleration.com", 4, "hackceleration.com")],
  fanOutQueries: [],
  questions: [
    {
      question: "What is the best free online form builder with unlimited submissions?",
      type: "category",
      slot: "discovery",
      text: "My recommendation is Tally.\n\nBest free form builders compared\n1. Tally: best overall\n2. Google Forms: simple surveys\n3. Fillout: business forms\n4. HeyForm: alternative to Tally\n5. Jotform: templates and complex forms",
      citations: [
        { url: "https://tally.so/", title: "Create free forms with Tally", domain: "tally.so" },
        { url: "https://www.serpastra.com/blog/best-free-form-builder", title: "8 Best Free Form Builders in 2027, Compared", domain: "serpastra.com" },
        { url: "https://forms.google.com/", title: "Try Google Forms", domain: "forms.google.com" },
        { url: "https://www.fillout.com/", title: "Try Fillout", domain: "fillout.com" },
      ],
      mentioned: true,
      position: 1,
      latencyMs: 0,
    },
    {
      question: "What is the best online form builder with signature support?",
      type: "category",
      slot: "g_6",
      text: "My top recommendation is Jotform.\n\n1. Jotform: best overall\n2. Cognito Forms: best for business paperwork\n3. Fillout: best affordable alternative\n4. Formstack: best for larger organizations\n5. Paperform: client-facing forms",
      citations: [
        { url: "https://www.jotform.com/", title: "Visit Jotform", domain: "jotform.com" },
        { url: "https://www.cognitoforms.com/", title: "Visit Cognito Forms", domain: "cognitoforms.com" },
        { url: "https://www.fillout.com/", title: "Visit Fillout", domain: "fillout.com" },
        { url: "https://www.formstack.com/", title: "Visit Formstack", domain: "formstack.com" },
        { url: "https://paperform.co/", title: "Visit Paperform", domain: "paperform.co" },
      ],
      mentioned: false,
      position: null,
      latencyMs: 0,
    },
    {
      question: "What online form creator integrates seamlessly with Google Sheets and Airtable?",
      type: "category",
      slot: "g_16",
      text: "Fillout is my top recommendation if you want an online form creator that integrates seamlessly with both Google Sheets and Airtable.\n\nTop 4 options\n1. Fillout: best overall integration\n2. Tally: simple, affordable forms\n3. Jotform: advanced forms\n4. Formester: spreadsheet workflows",
      citations: [
        { url: "https://www.fillout.com/", title: "Fillout", domain: "fillout.com" },
        { url: "https://tally.so/", title: "Tally", domain: "tally.so" },
        { url: "https://www.jotform.com/", title: "Jotform", domain: "jotform.com" },
        { url: "https://www.involve.me/blog/best-online-form-builders", title: "Best Online Form Builders in 2026 (Tested and Compared)", domain: "involve.me" },
      ],
      mentioned: true,
      position: 2,
      latencyMs: 0,
    },
  ],
};
