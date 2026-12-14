/* ── Drafts: what the agent writes for each move ──────────────────────
   Written from the move's evidence and brand facts. */

import { findContact, outreachPage } from "./contact";
import { reviewHome } from "./rules";
import type { BrandFacts, Move, MoveDraft } from "./types";

const ROBOTS: Record<string, string> = {
  "ChatGPT search": "OAI-SearchBot",
  ChatGPT: "ChatGPT-User",
  "Claude search": "Claude-SearchBot",
  Claude: "Claude-User",
  Perplexity: "PerplexityBot",
  "Google AI Overviews": "Googlebot",
  "Copilot (Bing)": "Bingbot",
};

function month(): string {
  return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

function factsBlock(brand: string, f: BrandFacts): string {
  return [
    f.what && `What it is: ${f.what}`,
    f.who && `Who it's for: ${f.who}`,
    f.price && `Price: ${f.price}`,
    f.plans && `Plans: ${f.plans}`,
    f.freePlan && `Free plan / trial: ${f.freePlan}`,
    f.integrations && `Integrations: ${f.integrations}`,
    f.security && `Security: ${f.security}`,
    f.differentiators.length ? `Why pick it: ${f.differentiators.join("; ")}` : "",
    f.proof && `Proof: ${f.proof}`,
  ]
    .filter(Boolean)
    .join("\n") || `${brand} (add your brand facts on This week for a sharper draft)`;
}

function rivalsText(m: Move): string {
  const n = m.evidence.rivals.map((r) => r.name).slice(0, 3);
  return n.length ? n.join(", ") : "the other tools";
}

export async function resolveOutreachContact(url: string, draft: NonNullable<MoveDraft["email"]>) {
  const contact = await findContact(url);
  const to = contact.email ?? draft.to;
  return {
    email: {
      ...draft,
      to,
      body: contact.name ? draft.body.replace(/^Hi there,/, `Hi ${contact.name},`) : draft.body,
      contactHint: to ? null : contact.contactPage ? "No public email found. Try the contact page below." : "No public email found. You can enter an address if you have one.",
      contactSource: contact.source ?? draft.contactSource ?? null,
      contactCheckedAt: new Date().toISOString(),
    },
    link: { label: contact.contactPage ? "Open their contact page" : "Open the source page", url: contact.contactPage ?? url },
  };
}

function outreachDraft(url: string, subject: string, message: string, sender: string) {
  return resolveOutreachContact(url, { to: null, subject, body: `Hi there,\n\n${message}\n\nThanks,\n${sender}`, contactHint: null });
}

/* Ticks before shipping anything that states a price or a fact
   (Trakkr's "Check before shipping"): the draft can be out of date. */
const FACT_CHECKS = ["Every price and plan matches your live pricing page today.", "Every feature and integration named is one you really have.", "Nothing claims to be #1 or best unless it's true and checkable."];

export async function writeDraft(m: Move, brand: string, domain: string, f: BrandFacts): Promise<MoveDraft> {
  const now = new Date().toISOString();
  const sender = f.sender || `The ${brand} team`;
  const target = m.evidence.targets[0]?.question ?? "";

  /* ── SaaS kinds (12 Dec) ── */
  switch (m.evidence.kind) {
    case "wrong_fact": {
      const c = m.evidence.claim!;
      const source = outreachPage(m);
      const outreach = source
        ? await outreachDraft(source, "Quick correction about " + brand,
          "Could you check the details about " + brand + " on this page? " + source +
          "\n\nThe current information is: " + c.truth + "\nOur site is https://" + domain + ".",
          sender)
        : null;
      return {
        workOrder:
          `On my website ${domain}, make this fact impossible for AI to get wrong: ${c.truth}\n\n` +
          `ChatGPT currently says: “${c.aiSays}”.\n\nPlease:\n` +
          `1. Update the page where this belongs (${c.topic === "pricing" || c.topic === "plans" || c.topic === "free_plan" ? "the pricing page" : "the product or FAQ page"}) so it states the correct fact in plain text, in the HTML the server sends (not only via JavaScript).\n` +
          `2. If it's about pricing or plans, use a simple HTML table: plan name, price, billing period, main limits, free plan or trial.\n` +
          `3. Add a visible "Last updated ${month()}" line near it.\n` +
          `4. Add one FAQ entry that asks the question directly and answers with the correct fact.\n` +
          `Don't change anything else. Show me the diff before applying.`,
        ...outreach,
        steps: ["Update the fact on your own site.", "Mark the correction live when the page has been updated."],
        checks: FACT_CHECKS.slice(0, 2),
        writtenBy: "template",
        writtenAt: now,
      };
    }
    case "facts_page":
      return {
        workOrder:
          `My website is ${domain}. AI assistants can't read my pricing: ${m.title.toLowerCase().includes("publish") ? "there is no pricing page" : "the prices load with JavaScript, so they aren't in the HTML"}.\n\n` +
          `Please ${m.title.toLowerCase().includes("publish") ? "create a /pricing page" : "make the /pricing page render its prices on the server"}:\n` +
          `- An H1 like "${brand} pricing" and one sentence that sums up the plans.\n` +
          `- A plain HTML table: plan, price, billing period, who it's for, main limits.\n` +
          `- Free plan or trial, stated in one line.\n` +
          `- A short FAQ: "How much does ${brand} cost?", "Is there a free plan?", "Can I cancel any time?".\n` +
          `- A visible "Last updated ${month()}" line.\n` +
          `- All text in the HTML the server sends. Link the page from the header and footer.\n` +
          `Facts to use (don't invent others):\n${factsBlock(brand, f)}\nShow me the page before publishing.`,
        steps: ["Give the work order to Cursor, Claude Code, Lovable or your developer.", "Publish the page.", "Press \"Mark live\": we check the prices are in the HTML."],
        checks: FACT_CHECKS.slice(0, 2),
        writtenBy: "template",
        writtenAt: now,
      };
    case "compare":
    case "alternatives": {
      const rival = m.evidence.rival ?? rivalsText(m);
      const compare = m.evidence.kind === "compare";
      return {
        workOrder:
          (compare
            ? `Add a page to my website ${domain} titled "${brand} vs ${rival}" (URL /compare/${rival.toLowerCase().replace(/[^a-z0-9]+/g, "-")} or /vs/…).\n\n`
            : `Add a page to my website ${domain} titled "${rival} alternatives (${month()})" (URL /alternatives/${rival.toLowerCase().replace(/[^a-z0-9]+/g, "-")}).\n\n`) +
          `Rules:\n` +
          `- The first paragraph answers the question in 2–3 plain sentences: who should pick which.\n` +
          (compare
            ? `- A comparison table: price, free plan, main features, integrations, who it's for. Use ${rival}'s current public prices and say the date you checked.\n- A section "Where ${rival} is better" that is honest.\n`
            : `- List 4–6 real alternatives, ${brand} among them (not always first), each with who it suits, price, and one honest limit.\n`) +
          `- Show "Last updated ${month()}" near the top. No fake reviews, stats or quotes.\n` +
          `- Text in the HTML the server sends. Link it from the footer and one related page.\n` +
          `Facts about ${brand} (don't invent others):\n${factsBlock(brand, f)}\nShow me the page before publishing.`,
        steps: ["Write it in Content, or give the work order to Cursor, Claude Code or your site builder.", "Check every price and claim about the rival.", "Publish, paste the live link, and press \"Mark live\"."],
        checks: [...FACT_CHECKS, `${rival}'s prices and features are current (checked on their site today).`],
        writtenBy: "template",
        writtenAt: now,
      };
    }
    case "cited_not_named": {
      const page = m.evidence.page!;
      return {
        workOrder:
          `ChatGPT reads my page ${page.url} when people ask “${target}”, but it names other tools instead of ${brand}. Edit that page (small changes only):\n` +
          `1. In the first 2–3 sentences, answer “${target}” directly and name ${brand} in that answer.\n` +
          `2. Wherever the page states a key fact or step, say "${brand}" instead of "we", "our tool" or "the app".\n` +
          `3. Add one line that says what only ${brand} does, and who it's for.\n` +
          `4. Keep the text in the HTML the server sends. Update the "Last updated" date.\n` +
          `Facts (don't invent others):\n${factsBlock(brand, f)}\nShow me the diff before applying.`,
        link: { label: "Open your page", url: page.url },
        steps: ["Give the work order to Cursor, Claude Code or your site builder (or edit it yourself).", "Publish the change.", "Press \"Mark live\": we check your name is near the top."],
        writtenBy: "template",
        writtenAt: now,
      };
    }
  }

  switch (m.type) {
    case "unblock": {
      const bots = (m.evidence.bots ?? []).map((b) => ROBOTS[b] ?? b);
      const lines = [...new Set(bots)].map((b) => `User-agent: ${b}\nAllow: /`).join("\n\n");
      return {
        snippet: { label: "Add to robots.txt (above any Disallow lines)", text: lines },
        workOrder: `My website is ${domain}. AI search crawlers (${bots.join(", ")}) are blocked, so ChatGPT and other AI answers can't read my pages.\n\nPlease fix it:\n1. In robots.txt, allow these crawlers with:\n${lines}\n2. Check the firewall/CDN (Cloudflare "Block AI bots", bot fight mode) is not blocking them; allow them there too.\n3. Make sure the main text of each page is in the HTML the server sends, not only loaded by JavaScript.\nDon't change anything else. Show me the diff before applying.`,
        steps: ["Paste the lines into robots.txt (or give the work order to your site builder).", "Turn off any \"block AI bots\" switch in Cloudflare or your host.", "Press \"I did it\": we re-run Site check to confirm."],
        writtenBy: "template",
        writtenAt: now,
      };
    }

    case "cited_page": {
      const page = m.evidence.page!;
      const source = outreachPage(m);
      const description = f.what ? "\n" + f.what.trim() : "";
      return {
        ...(source ? await outreachDraft(source, `A suggestion for your ${page.domain} page`,
          `Would you consider adding ${brand} to this page? ${source}\n\nHere's our site: https://${domain}${description}`,
          sender) : {}),
        writtenBy: "template",
        writtenAt: now,
      };
    }

    case "answer_page": {
      const rivals = rivalsText(m);
      const format = m.evidence.format ? ` Use the format the pages ChatGPT reads use most: ${m.evidence.format}.` : "";
      return {
        workOrder:
          `Add a new page to my website ${domain} that answers this exact question: “${target}”.${format}\n\n` +
          `Facts to use (don't invent others):\n${factsBlock(brand, f)}\n\n` +
          `Rules:\n` +
          `- The H1 is the question (or very close), and the first paragraph answers it directly in 2–3 plain sentences.\n` +
          `- One question per page. Use short sections with clear headings, a comparison table if it helps, and the real price.\n` +
          `- Compare honestly with ${rivals}: say who each is best for. Don't claim to be #1 unless it's true and checkable.\n` +
          `- Show "Last updated ${month()}" near the top.\n` +
          `- The text must be in the HTML the server sends (not only rendered by JavaScript).\n` +
          `- Link to it from the navigation or footer, and from one related page.\n` +
          `- No fake reviews, stats or testimonials.\n` +
          `Show me the page before publishing.`,
        steps: ["Write it in Content (we study the pages ChatGPT reads), or give the work order to your site builder.", "Publish it on your site.", "Paste the live link and press \"I did it\"."],
        writtenBy: "template",
        writtenAt: now,
      };
    }

    case "fix_fact": {
      const ph = m.evidence.phrases?.[0];
      const source = outreachPage(m);
      const outreach = source
        ? await outreachDraft(source, "Quick correction about " + brand,
          "Could you update what this page says about " + brand + "? " + source +
          "\n\nThe current information is: [the correct fact].\nOur site is https://" + domain + ".",
          sender)
        : null;
      return {
        snippet: {
          label: "Add to your own page (a short, dated line)",
          text: `Updated ${month()}: [the correct fact about ${ph?.theme?.toLowerCase() ?? "this"}]. ${brand} ${f.what ? f.what.replace(/^[^ ]+ is /, "is ") : ""}`.trim(),
        },
        ...outreach,
        steps: ["Update the fact on your own site.", "Mark the correction live when the page has been updated."],
        writtenBy: "template",
        writtenAt: now,
      };
    }

    case "reviews": {
      const site = reviewHome(m.evidence.page?.domain ?? "");
      return {
        snippet: {
          label: `Profile description for ${site.name}`,
          text: [f.what || `${brand} (${domain}).`, f.who && `Built for ${f.who}.`, f.differentiators.length ? `Why teams pick it: ${f.differentiators.join("; ")}.` : "", f.price && `Pricing: ${f.price}.`]
            .filter(Boolean)
            .join(" "),
        },
        email: {
          to: null,
          subject: `Could you review ${brand} on ${site.name}?`,
          body: `Hi [name],\n\nThanks for using ${brand}. Would you share an honest review on ${site.name}? It takes about 3 minutes and helps others decide.\n\n[link to your ${site.name} review page]\n\nGood or bad, every review helps us improve.\n\nThanks,\n${sender}`,
          contactHint: "Send this to real customers only. Never pay for or write reviews yourself (illegal under the US FTC rule).",
        },
        link: { label: `Create your ${site.name} profile`, url: site.url },
        steps: [`Create or claim your profile on ${site.name} with the description.`, "Ask 3–5 real customers for an honest review.", "Paste your profile link and press \"I did it\"."],
        writtenBy: "template",
        writtenAt: now,
      };
    }

    case "hub":
    default:
      return {
        snippet: {
          label: "Business description to paste",
          text: [f.what || `${brand} (${domain}).`, f.who && `For ${f.who}.`, f.differentiators.length ? f.differentiators.join(". ") + "." : "", f.price && `Pricing: ${f.price}.`].filter(Boolean).join(" "),
        },
        link: { label: "OpenAI: Businesses in ChatGPT", url: "https://openai.com/index/introducing-businesses-chatgpt/" },
        steps: [
          "Open Business Hub and claim your business (verify by business email, phone, DNS record or Shopify, then an ID check).",
          "Fill in website, description, category and logo. OpenAI reviews each change.",
          "Each week, copy the mentions and clicks numbers into the Business Hub log on This week (OpenAI keeps only 28 days).",
        ],
        writtenBy: "template",
        writtenAt: now,
      };
  }
}
