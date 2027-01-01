/* ── Drafts: what the agent writes for each move ──────────────────────
   Written from the move's evidence and brand facts. */

import { findContact, outreachPage } from "./contact";
import { editsWorkOrder, suggestEdits } from "./improve";
import { identityGaps } from "./verify";
import { writeReply } from "./reply";
import { reviewHome } from "./rules";
import { aiNames, DRAFT_VERSION, factsKey, type BrandFacts, type Move, type MoveDraft } from "./types";

const ROBOTS: Record<string, string> = {
  "ChatGPT search": "OAI-SearchBot",
  ChatGPT: "ChatGPT-User",
  "Claude search": "Claude-SearchBot",
  Claude: "Claude-User",
  Perplexity: "PerplexityBot",
  "Google AI Overviews": "Googlebot",
  "Copilot (Bing)": "Bingbot",
};

/** A page title short enough for a subject line: whole words, no "(2026)". */
function shortTitle(title: string): string {
  const t = title.replace(/\s*[([][^)\]]*[)\]]\s*$/, "").trim();
  return t.length <= 60 ? t : `${t.slice(0, 60).replace(/\s+\S*$/, "").replace(/[\s:,(|–-]+$/, "")}…`;
}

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
    f.notes && `Other facts:\n${f.notes}`,
  ]
    .filter(Boolean)
    .join("\n") || `${brand} (add your facts under Recommendations → Fix AI's mistakes for a sharper draft)`;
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
      contactHint: to ? null : contact.blocked ? "Their site blocks automated reading. Open their contact page and paste the address here." : contact.emailPage ? "Their email is on the page below (hidden from bots). Open it and paste the address here." : contact.contactPage ? "No public email found. Try the contact page below." : "No public email found. You can enter an address if you have one.",
      contactSource: contact.source ?? draft.contactSource ?? null,
      contactCheckedAt: new Date().toISOString(),
    },
    link: !to && contact.emailPage ? { label: "Open the page with their email", url: contact.emailPage } : { label: contact.contactPage ? "Open their contact page" : "Open the source page", url: contact.contactPage ?? url },
    /* no public email: the other ways in, so the move never dead-ends */
    channels: to ? [] : [...(contact.contactPage && contact.contactPage !== contact.emailPage ? [{ label: "Contact page", url: contact.contactPage }] : []), ...(contact.socials ?? [])],
    selfListed: contact.selfListed ?? null,
  };
}

/* A list on a rival's own site won't add you: say so before the founder
   spends time on the pitch (18 Dec, step 6). */
function rivalOwner(m: Move): string | null {
  const page = m.evidence.page;
  if (!page) return null;
  const label = page.domain.toLowerCase().replace(/^www\./, "").split(".").slice(-2, -1)[0] ?? "";
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const r of m.evidence.rivals) {
    const rl = r.domain?.toLowerCase().replace(/^www\./, "").split(".").slice(-2, -1)[0];
    if ((rl && rl === label) || (key(r.name).length >= 4 && label === key(r.name))) return r.name;
  }
  return null;
}

function outreachDraft(url: string, subject: string, message: string, sender: string) {
  return resolveOutreachContact(url, { to: null, subject, body: `Hi there,\n\n${message}\n\nThanks,\n${sender}`, contactHint: null });
}

/* Ticks before shipping anything that states a price or a fact
   (Trakkr's "Check before shipping"): the draft can be out of date. */
const FACT_CHECKS = ["Every price and plan matches your live pricing page today.", "Every feature and integration named is one you really have.", "Nothing claims to be #1 or best unless it's true and checkable."];

export async function writeDraft(m: Move, brand: string, domain: string, f: BrandFacts): Promise<MoveDraft> {
  /* a saved price that left your pricing page never goes into a draft */
  const old = f.check?.oldPrices ?? [];
  const has = (t: string) => old.some((p) => t.replace(/\s/g, "").includes(p));
  const safe = old.length ? { ...f, price: has(f.price) ? "" : f.price, plans: f.plans.split("\n").filter((l) => !has(l)).join("\n") } : f;
  return { ...(await compose(m, brand, domain, safe)), v: DRAFT_VERSION, factsKey: factsKey(f) };
}

async function compose(m: Move, brand: string, domain: string, f: BrandFacts): Promise<MoveDraft> {
  const now = new Date().toISOString();
  const sender = f.sender || `The ${brand} team`;
  const target = m.evidence.targets[0]?.question ?? "";

  /* ── SaaS kinds (12 Dec) ── */
  switch (m.evidence.kind) {
    case "conversation": {
      const r = await writeReply(m, brand, f, m.draft?.reply?.post);
      return { reply: { text: r.text, ...(m.draft?.reply?.post ? { post: m.draft.reply.post } : {}) }, writtenBy: r.by, writtenAt: now };
    }
    case "cited_not_named":
    case "improve_page": {
      const page = m.evidence.page!;
      const { edits, by } = await suggestEdits(m, brand, f);
      const order = editsWorkOrder(page.url, edits);
      return {
        edits,
        workOrder:
          order ||
          `Edit my page ${page.url} so it answers ${m.evidence.targets.length > 1 ? "these questions" : "this question"} directly:\n${m.evidence.targets.map((t) => `- ${t.question}`).join("\n")}\n\n1. Keep one clear H1 about the page's topic. Never call ${brand} "the best".\n2. Answer in the first 2–3 sentences and name ${brand} there.\n3. Say "${brand}" instead of "we" where the page states its key fact.\n4. Add one short FAQ entry per question, and a visible "Last updated ${month()}" line.\nFacts (don't invent others):\n${factsBlock(brand, f)}\nShow me the diff before applying.`,
        link: { label: "Open your page", url: page.url },
        steps: [
          "Accept the blue edits, answer the orange ones (once: we save the answer to your facts).",
          "Copy the fix for Cursor / Claude Code, or paste the text in your CMS.",
          "Publish, then press \"It's live\": we check your name is near the top.",
        ],
        writtenBy: by,
        writtenAt: now,
      };
    }
    case "identity": {
      const other = m.evidence.page?.domain ?? "another site";
      /* what your homepage already does is left out of the work order */
      const gaps = await identityGaps(domain, brand);
      const priceWrong = m.evidence.alsoWrong?.some((i) => i.topic === "pricing" || i.topic === "plans" || i.topic === "free_plan");
      const todo = [
        gaps.intro && `Homepage: near the top, in the HTML the server sends, one plain sentence that says "${brand} (${domain}) is …" using the facts below.`,
        gaps.schema && `Homepage: add Organization structured data (JSON-LD): name "${brand}", url "https://${domain}", logo, and sameAs links to our official profiles (only ones that exist: LinkedIn, X, GitHub, G2, Product Hunt, Crunchbase).`,
        gaps.profiles && `Homepage: add sameAs links to our official profiles in the Organization JSON-LD (only ones that exist).`,
        gaps.footer && `Footer: "© ${brand} · ${domain}".`,
        `About page: say plainly that ${brand} is the company at ${domain}, and what it sells.`,
        `FAQ: one entry, "Is ${brand} the same as ${other}?" "No. ${brand} (${domain}) is …"${priceWrong ? " and state our real price there" : ""}. Stay neutral: say nothing about the other company except that it is separate.`,
      ].filter(Boolean);
      const done = [!gaps.intro && "name and website together near the top", !gaps.schema && !gaps.profiles && "structured data with your profiles", !gaps.footer && "website in the footer"].filter(Boolean);
      return {
        workOrder:
          `ChatGPT mixes up my company ${brand} (${domain}) with ${other}, a different company. Make it clear who we are:\n` +
          `${todo.map((t, i) => `${i + 1}. ${t}`).join("\n")}\n` +
          `Facts (don't invent others):\n${factsBlock(brand, f)}\nShow me the diff before applying.`,
        ...(gaps.schema
          ? {
              snippet: {
                label: "Organization JSON-LD for your homepage <head> (fill in your real profiles)",
                text: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: brand, url: `https://${domain}`, logo: `https://${domain}/logo.png`, sameAs: ["https://www.linkedin.com/company/…", "https://x.com/…"] }, null, 2),
              },
            }
          : {}),
        steps: [
          ...(done.length ? [`Already done on your homepage: ${done.join(", ")}.`] : []),
          "Give the work order to Cursor, Claude Code or your developer.",
          `On LinkedIn, X, G2 and Product Hunt, start the description with “${brand} (${domain})”.`,
          "Press \"I fixed it\": we check your homepage says who you are.",
        ],
        writtenBy: "template",
        writtenAt: now,
      };
    }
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
      const owner = rivalOwner(m);
      /* offer first: why their page matters (our real tracking data), what
         we can give them, then the ask. No flattery, no fake urgency. */
      const asked = m.evidence.targets.map((t) => t.question);
      const example = asked.find((x) => /^(what|which|how|is|are|who)\b/i.test(x)) ?? target;
      const times = `${page.cited} ${page.cited === 1 ? "time" : "times"}`;
      const readers = page.readers?.length ? aiNames(page.readers) : "AI";
      const uses = `${readers} ${(page.readers?.length ?? 1) > 1 ? "use" : "uses"}`;
      const why = example
        ? `${uses} your page "${page.title}" as a source. In our tracking it read it ${times}${asked.length > 1 ? `, across ${asked.length} buyer questions like` : " for the question"} “${example}”`
        : `${uses} your page "${page.title}" as a source. In our tracking it read it ${times}`;
      /* the entry is in the email: the editor can paste it, no round trip */
      const entry = [f.what || `${brand}.`, f.who && `Best for: ${f.who}.`, f.price && `Price: ${f.price}.`, f.freePlan && `Try it: ${f.freePlan.replace(/\.$/, "")}.`, f.proof && `Proof: ${f.proof}.`].filter(Boolean).join("\n");
      const message =
        `${why}${/[?!.]$/.test(example) ? "" : "."}\n\n` +
        `I'm with ${brand}, which isn't on the page yet. If it fits, here is an entry you can paste or edit:\n\n` +
        `${brand} (https://${domain})\n${entry}\n\n` +
        `Please check it yourself before adding it. I'm happy to answer questions or correct anything.`;
      const { selfListed, ...pitch } = source ? await outreachDraft(source, `${brand} for your "${shortTitle(page.title)}" page`, message, sender) : { selfListed: null };
      const vendor = owner ?? selfListed;
      return {
        ...pitch,
        ...(vendor
          ? { warning: `${vendor} wrote this list and features its own product or service in it, so they may not add a rival. Try once with a short, friendly note, but put neutral pages first, or publish your own dated comparison.` }
          : {}),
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
        steps: ["Press Write the page. AI studies what ChatGPT reads and writes it.", "Check it and publish it on your site.", "Paste its link below."],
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
          "Each week, copy the mentions and clicks numbers into the Business Hub log under Get listed (OpenAI keeps only 28 days).",
        ],
        writtenBy: "template",
        writtenAt: now,
      };
  }
}
