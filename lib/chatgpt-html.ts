import * as cheerio from "cheerio";
import type { AnyNode, Element } from "domhandler";
import type { AnswerBlock, AnswerLink, SourceChip } from "./answer-blocks";

/* Turns the ChatGPT answer HTML that Bright Data captures
   (`answer_section_html`) into AnswerBlocks, so the report can show the
   answer the way ChatGPT showed it: headings, product cards with their
   picture, "Dupple +1" source chips, tables, lists and site links.

   Written against a live capture on 11 Oct 2026. ChatGPT marks its parts
   with data-d-component ("title", "text", "badge", "box", "table",
   "list"…); the walk keys mostly off plain tags so a renamed component
   degrades to plain paragraphs instead of vanishing. The quiz ChatGPT
   sometimes appends ("Let me narrow it down", radio buttons) is dropped:
   it is UI, not answer. */

const SKIP_TAGS = new Set(["button", "input", "label", "svg", "style", "script", "noscript", "textarea", "select"]);
const FAVICON = /google\.com\/s2\/favicons/;

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

function hostOf(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/* ChatGPT tags outbound links with utm_source=chatgpt.com */
function cleanHref(raw: string): string {
  try {
    const u = new URL(raw);
    for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k);
    return u.toString();
  } catch {
    return raw;
  }
}

export interface ParsedAnswer {
  blocks: AnswerBlock[];
  links: AnswerLink[];
  chips: SourceChip[];
}

export function parseAnswerHtml(html: string): ParsedAnswer | null {
  if (!html || html.length < 50) return null;
  const $ = cheerio.load(html);

  /* the quiz block and its heading are interface, not answer */
  $('[data-d-component="radio-group"]').each((_, el) => {
    const box = $(el).closest('[data-d-component="box"]');
    (box.length ? box : $(el)).remove();
  });

  const root = $("[data-assistant-markdown]").first().length
    ? $("[data-assistant-markdown]").first()
    : $("section").first().length
      ? $("section").first()
      : $.root();

  const links: AnswerLink[] = [];
  const chips: SourceChip[] = [];

  const isContentImg = (el: Element) => {
    const src = $(el).attr("src") ?? "";
    return /^https:\/\//.test(src) && !FAVICON.test(src);
  };

  const chipOf = (el: Element): SourceChip | null => {
    const fav = $(el).find("img").filter((_, i) => FAVICON.test($(i).attr("src") ?? "")).first();
    if (!fav.length) return null;
    let domain = "";
    try {
      const target = new URL(fav.attr("src") ?? "").searchParams.get("domain") ?? "";
      domain = hostOf(target.startsWith("http") ? target : `https://${target}`);
    } catch {
      /* no domain: not a chip we can use */
    }
    if (!domain) return null;
    const text = squash($(el).text());
    const m = text.match(/^(.*?)\s*\+(\d+)$/);
    return { domain, name: (m ? m[1] : text) || domain, more: m ? Number(m[2]) : 0 };
  };

  /** text of an element without its chips */
  const textOf = (el: Element) => {
    const c = $(el).clone();
    c.find('[data-d-component="badge"]').remove();
    c.find(SKIP_TAGS.size ? [...SKIP_TAGS].join(",") : "").remove();
    return squash(c.text());
  };

  const chipsIn = (el: Element): SourceChip[] =>
    $(el)
      .find('[data-d-component="badge"]')
      .map((_, b) => chipOf(b as Element))
      .get()
      .filter((c): c is SourceChip => c !== null);

  /* attach chips to the paragraph before them, the way ChatGPT shows them
     trailing the sentence they support */
  const pushChips = (out: AnswerBlock[], found: SourceChip[]) => {
    if (!found.length) return;
    chips.push(...found);
    const last = out[out.length - 1];
    if (last && last.t === "p") last.chips = [...(last.chips ?? []), ...found];
    else out.push({ t: "chips", chips: found });
  };

  const walk = (el: Element, out: AnswerBlock[]) => {
    for (const node of $(el).contents().toArray() as AnyNode[]) {
      if (node.type === "text") {
        const t = squash((node as unknown as { data: string }).data);
        if (t.length > 1) out.push({ t: "p", text: t });
        continue;
      }
      if (node.type !== "tag") continue;
      const e = node as Element;
      const tag = e.tagName.toLowerCase();
      const comp = $(e).attr("data-d-component") ?? "";
      if (SKIP_TAGS.has(tag) || comp === "loading-block") continue;

      if (/^h[1-6]$/.test(tag)) {
        const text = textOf(e);
        if (text) out.push({ t: "h", level: tag === "h1" ? 1 : tag === "h2" ? 2 : 3, text });
        continue;
      }
      if (comp === "badge") {
        const chip = chipOf(e);
        if (chip) pushChips(out, [chip]);
        else {
          const text = squash($(e).text());
          if (text) out.push({ t: "tag", text });
        }
        continue;
      }
      if (tag === "p") {
        const text = textOf(e);
        const anchors = $(e).find("a[href]");
        anchors.each((_, a) => {
          const href = cleanHref($(a).attr("href") ?? "");
          if (/^https?:/.test(href)) links.push({ text: squash($(a).text()), url: href });
        });
        /* "Peec AI website" — a paragraph that is only a link */
        const only = anchors.length === 1 ? cleanHref(anchors.first().attr("href") ?? "") : "";
        if (only && /^https?:/.test(only) && squash(anchors.first().text()) === text) {
          out.push({ t: "link", text: text || hostOf(only), href: only });
        } else if (text) out.push({ t: "p", text });
        pushChips(out, chipsIn(e));
        continue;
      }
      if (tag === "ul" || tag === "ol") {
        const items = $(e)
          .children("li")
          .map((_, li) => textOf(li as Element))
          .get()
          .filter(Boolean);
        if (items.length) out.push({ t: "list", ordered: tag === "ol", items });
        pushChips(out, chipsIn(e));
        continue;
      }
      if (tag === "table") {
        const rows = $(e)
          .find("tr")
          .map((_, tr) => [
            $(tr)
              .children("th,td")
              .map((__, c) => textOf(c as Element))
              .get(),
          ])
          .get() as string[][];
        const headRow = $(e).find("tr").first().children("th").length ? rows.shift() : undefined;
        if (rows.length) out.push({ t: "table", head: headRow ?? [], rows });
        continue;
      }
      if (tag === "img") {
        if (isContentImg(e)) out.push({ t: "img", src: $(e).attr("src")!, alt: squash($(e).attr("alt") ?? "") });
        continue;
      }
      if (tag === "a") {
        const href = cleanHref($(e).attr("href") ?? "");
        const text = squash($(e).text());
        if (/^https?:/.test(href)) {
          links.push({ text, url: href });
          out.push({ t: "link", text: text || hostOf(href), href });
        }
        continue;
      }

      /* a product card: exactly one picture and one heading inside */
      const imgs = $(e).find("img").filter((_, i) => isContentImg(i as Element));
      const heads = $(e).find("h1,h2,h3,h4,h5,h6");
      if (imgs.length === 1 && heads.length === 1 && $(e).find("table").length === 0) {
        const img = imgs.first();
        const title = textOf(heads.first()[0] as Element);
        const inner: AnswerBlock[] = [];
        const body = $(e).clone();
        body.find("img").filter((_, i) => isContentImg(i as Element)).remove();
        body.find("h1,h2,h3,h4,h5,h6").remove();
        walk(body[0] as Element, inner);
        out.push({
          t: "card",
          img: { src: img.attr("src")!, alt: squash(img.attr("alt") ?? "") },
          title,
          blocks: inner,
        });
        continue;
      }

      /* a text leaf ChatGPT renders as a div/span (labels, prices) */
      if (comp === "text" && $(e).find("p,h1,h2,h3,h4,ul,ol,table,img").length === 0) {
        const text = textOf(e);
        if (text) out.push({ t: "p", text });
        continue;
      }
      walk(e, out);
    }
  };

  const blocks: AnswerBlock[] = [];
  walk(root[0] as Element, blocks);

  /* a heading with nothing under it (left behind by the dropped quiz) */
  while (blocks.length && blocks[blocks.length - 1].t === "h") blocks.pop();

  const seen = new Set<string>();
  const uniqueLinks = links.filter((l) => (seen.has(l.url) ? false : (seen.add(l.url), true)));
  return blocks.length >= 2 ? { blocks, links: uniqueLinks, chips } : null;
}
