/* ── Drafts: what the agent writes for each move ──────────────────────
   Written when a move is first opened, from the move's evidence and the
   brand facts. The founder ships every one of them: we never publish,
   never send, never post (00-plan §7). Each type gets:

     unblock      robots.txt lines + a work order for the site builder
     cited_page   a short pitch to the page's author (found on the page:
                  mailto, author, contact page), sent from the founder's
                  own mail; the email is AI-written, the template is the
                  fallback
     answer_page  a work order for Claude/ChatGPT/Cursor/Lovable/v0 + the
                  Content writer for the full page
     fix_fact     a correction request to the source + a correction line
                  for your own page (the fact itself only you know)
     reviews      the profile text + a review request to real customers
     hub          the Business Hub steps + the description to paste
   ───────────────────────────────────────────────────────────────────── */

import * as cheerio from "cheerio";
import { ungroundedQuery } from "@/lib/gemini";
import { safeFetch } from "@/lib/net-guard";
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

/* ── Finding who to write to, on the page itself ───────────────────── */

interface Contact {
  email: string | null;
  author: string | null;
  contactPage: string | null;
}

export async function findContact(url: string): Promise<Contact> {
  const out: Contact = { email: null, author: null, contactPage: null };
  try {
    const res = await safeFetch(url, { timeoutMs: 9000, maxBytes: 1_500_000 });
    if (!res.ok) return out;
    const $ = cheerio.load(res.body);
    const mail = $('a[href^="mailto:"]')
      .map((_, a) => ($(a).attr("href") || "").replace(/^mailto:/i, "").split("?")[0].trim())
      .get()
      .find((e) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e) && !/example|sentry|wixpress|domain\.com/i.test(e));
    out.email = mail ?? null;
    const author =
      $('meta[name="author"]').attr("content") ||
      $('[rel="author"]').first().text() ||
      $('[itemprop="author"] [itemprop="name"]').first().text() ||
      $(".author-name, .author a, .byline a, .byline").first().text();
    const a = (author || "").replace(/\s+/g, " ").replace(/^by\s+/i, "").trim();
    out.author = a && a.length <= 60 && !/http|\/|@/.test(a) ? a : null;
    const contact = $("a[href]")
      .map((_, el) => ({ href: $(el).attr("href") || "", text: $(el).text().toLowerCase() }))
      .get()
      .find((l) => /contact|write-for-us|submit|advertis|get-listed|suggest/i.test(l.href) || /^contact|suggest a tool|submit a tool|get listed/.test(l.text.trim()));
    if (contact) {
      try {
        out.contactPage = new URL(contact.href, res.finalUrl || url).toString();
      } catch {
        /* a broken href is no contact */
      }
    }
  } catch {
    /* a page we can't read just means no contact found */
  }
  return out;
}

/* ── AI writing with a template fallback ──────────────────────────── */

async function aiEmail(prompt: string): Promise<{ subject: string; body: string } | null> {
  try {
    const raw = await ungroundedQuery(prompt, { maxTokens: 700, temperature: 0.4, timeoutMs: 25_000, maxAttempts: 2 });
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
    const p = JSON.parse(json) as { subject?: string; body?: string };
    if (!p.subject || !p.body || p.body.length < 80) return null;
    return { subject: p.subject.slice(0, 120), body: p.body.trim() };
  } catch {
    return null;
  }
}

const RULES = `Rules: plain, friendly English; under 140 words; no hype words (revolutionary, game-changing, cutting-edge); no invented facts, numbers, customers or awards: use only the facts given; never ask for a paid link or offer money; one clear ask; sign with the sender name given. Return JSON only: {"subject": "...", "body": "..."}.`;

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
      const src = c.source && !c.source.domain.endsWith(domain.replace(/^www\./, "")) ? c.source : null;
      const ai = src
        ? await aiEmail(
            `Write a short, polite email to the editor of ${src.url} asking them to correct what their page says about ${brand}. ChatGPT repeats this from their page: “${c.aiSays}”. The truth: ${c.truth}. Facts about ${brand}:\n${factsBlock(brand, f)}\nSender name: ${sender}.\n${RULES}`,
          )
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
        ...(src
          ? {
              email: {
                to: null,
                subject: ai?.subject ?? `A correction about ${brand}`,
                body: ai?.body ?? `Hi there,\n\nChatGPT keeps telling buyers “${c.aiSays}” about ${brand}, and it cites your page for it. The current fact: ${c.truth}\n\nCould you update it? Happy to send anything you need to check it.\n\nThanks,\n${sender}\n${domain}`,
                contactHint: `ChatGPT cited ${src.domain} next to the wrong fact. Find its contact page or the author.`,
              },
              link: { label: `Open the page on ${src.domain}`, url: src.url },
            }
          : {}),
        steps: [
          "Fix it on your own site first (give the work order to Cursor, Claude Code or your site builder).",
          src ? `Ask ${src.domain} to update their page.` : "Update the same fact on G2, Capterra and your app listings.",
          "Paste the page you corrected and press \"Mark live\". Search answers usually update in about a week.",
        ],
        checks: FACT_CHECKS.slice(0, 2),
        writtenBy: ai ? "ai" : "template",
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
      const contact = await findContact(page.url);
      const ai = await aiEmail(
        `Write a short email to the author of the article "${page.title}" (${page.url}) asking them to consider adding ${brand} (${domain}) to it. ` +
          `Mention that people ask ChatGPT "${target}" and ChatGPT reads their page for it, so being complete helps their readers. ` +
          `It currently lists ${rivalsText(m)}. Facts about ${brand}:\n${factsBlock(brand, f)}\n` +
          `${contact.author ? `Address the author as ${contact.author.split(" ")[0]}.` : "Start with \"Hi there,\"."} Offer a free account or screenshots so they can check it themselves. Sender name: ${sender}.\n${RULES}`,
      );
      const hello = contact.author ? `Hi ${contact.author.split(" ")[0]},` : "Hi there,";
      const body =
        ai?.body ??
        `${hello}\n\nI read “${page.title}”. It's one of the pages ChatGPT reads when people ask “${target}”, so it's helping a lot of buyers.\n\n${[f.what, f.who && `It's built for ${f.who}.`, f.differentiators[0], f.price].filter(Boolean).join(" ") || `${brand} (${domain}) is a tool in this category.`}\n\nWould you consider adding ${brand} next to ${rivalsText(m)}? I'm happy to give you a free account or send screenshots, so you can check it yourself.${f.proof ? `\n\n${f.proof}` : ""}\n\nThanks for the guide,\n${sender}\n${domain}`;
      return {
        email: {
          to: contact.email,
          subject: ai?.subject ?? `A suggestion for “${page.title.slice(0, 60)}”`,
          body,
          contactHint: contact.email
            ? `Found on the page: ${contact.email}`
            : contact.contactPage
              ? `No email on the page. Try their contact page: ${contact.contactPage}`
              : contact.author
                ? `Written by ${contact.author}. Find them on LinkedIn or X and send this as a message.`
                : "No email on the page. Look for the site's contact page, or the author on LinkedIn.",
        },
        ...(contact.contactPage ? { link: { label: "Their contact page", url: contact.contactPage } } : { link: { label: "Open the page", url: page.url } }),
        steps: ["Check the page and the email (make it yours).", "Send it from your own inbox.", "Press \"I did it\". Each week we check whether the page names you, then whether ChatGPT does."],
        writtenBy: ai ? "ai" : "template",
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
      const source = ph?.source ?? null;
      const ai = source
        ? await aiEmail(
            `Write a short, polite email to the editor of ${source} asking them to correct or update what their page says about ${brand}: AI answers repeat “${ph?.text}”. ` +
              `Ask them to check the current facts. Facts about ${brand}:\n${factsBlock(brand, f)}\nLeave a clear placeholder [the correct fact] where the founder must write the true fact. Sender name: ${sender}.\n${RULES}`,
          )
        : null;
      return {
        snippet: {
          label: "Add to your own page (a short, dated line)",
          text: `Updated ${month()}: [the correct fact about ${ph?.theme?.toLowerCase() ?? "this"}]. ${brand} ${f.what ? f.what.replace(/^[^ ]+ is /, "is ") : ""}`.trim(),
        },
        ...(source
          ? {
              email: {
                to: null,
                subject: ai?.subject ?? `A correction about ${brand}`,
                body:
                  ai?.body ??
                  `Hi there,\n\nAI answers about ${brand} keep repeating “${ph?.text}”, and they seem to take it from your page. It's out of date: [the correct fact].\n\nCould you update it? Happy to send anything you need to check it.\n\nThanks,\n${sender}\n${domain}`,
                contactHint: `The source most answers cited: ${source}. Find its contact page or the author.`,
              },
            }
          : {}),
        steps: ["Write the correct fact on your own site (pricing, features or FAQ page).", source ? `Ask ${source} to update their page.` : "Ask the sites that repeat it to update their page.", "Press \"I did it\"."],
        writtenBy: ai ? "ai" : "template",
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
