/* Domain tools. Registration data comes from the registry itself: RDAP (the
   official successor of WHOIS) first, then the registry's WHOIS server for
   endings that have no RDAP yet. */

import { connect } from "node:net";
import { isPrivateAddress } from "@/lib/net-guard";
import { ToolInputError, getJson, loadPage, load, pool, rootDomain, toHost } from "./http";
import type { Block, CheckItem, ToolResult } from "./types";

/* DNS is asked over HTTPS, from public resolvers: the machine's own resolver
   often refuses MX, NS and TXT questions. null = nobody answered, which is not
   the same as "no record". */
const DNS_TYPE: Record<string, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, CAA: 257 };
async function dns(name: string, type: string): Promise<string[] | null> {
  for (const base of ["https://dns.google/resolve", "https://cloudflare-dns.com/dns-query"]) {
    try {
      const res = await fetch(`${base}?name=${encodeURIComponent(name)}&type=${type}`, { headers: { Accept: "application/dns-json" }, signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;
      const d = (await res.json()) as { Status: number; Answer?: { type: number; data: string }[] };
      if (d.Status !== 0 && d.Status !== 3) continue;
      const own = (d.Answer ?? []).filter((a) => a.type === DNS_TYPE[type]).map((a) => a.data);
      if (type === "TXT") return own.map((x) => (x.startsWith('"') ? [...x.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join("") : x));
      return own.map((x) => x.replace(/\.$/, ""));
    } catch {}
  }
  return null;
}

type Entity = { roles?: string[]; vcardArray?: [string, [string, unknown, string, unknown][]]; entities?: Entity[]; handle?: string };
type Rdap = { ldhName?: string; status?: string[]; events?: { eventAction: string; eventDate: string }[]; nameservers?: { ldhName?: string }[]; entities?: Entity[]; secureDNS?: { delegationSigned?: boolean }; name?: string; country?: string; startAddress?: string; endAddress?: string; handle?: string };

export type Registration = { domain: string; registrar: string; created: Date | null; updated: Date | null; expires: Date | null; status: string[]; nameservers: string[]; dnssec: boolean | null; source: "RDAP" | "WHOIS" };

const cardName = (e?: Entity) => String(e?.vcardArray?.[1]?.find((x) => x[0] === "fn")?.[3] ?? "");
const when = (s?: string) => {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(+d) ? null : d;
};

function whois(server: string, query: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const s = connect({ host: server, port: 43 });
    let out = "";
    s.setTimeout(7000, () => s.destroy(new Error("timeout")));
    s.on("connect", () => s.write(`${query}\r\n`));
    s.on("data", (d) => {
      out += d.toString("utf8");
      if (out.length > 60_000) s.destroy();
    });
    s.on("close", () => resolve(out));
    s.on("error", reject);
  });
}

async function viaWhois(domain: string): Promise<Registration | null> {
  try {
    const tld = domain.split(".").pop()!;
    const server = (await whois("whois.iana.org", tld)).match(/^(?:refer|whois):\s*(\S+)/im)?.[1];
    if (!server || !/^[a-z0-9.-]+$/i.test(server)) return null;
    const text = await whois(server, server === "whois.denic.de" ? `-T dn,ace ${domain}` : domain);
    if (/no match|not found|no entries|no data found|status:\s*(free|available)/i.test(text.slice(0, 600)) && !/creation|registered|created/i.test(text)) return null;
    const get = (...names: string[]) => {
      for (const n of names) {
        const m = text.match(new RegExp(`^\\s*${n}[ \\t]*\\.*[ \\t]*:[ \\t]*(\\S.*)$`, "im"));
        if (m) return m[1].trim();
      }
      return "";
    };
    const all = (re: RegExp) => [...new Set([...text.matchAll(re)].map((m) => m[1].toLowerCase().replace(/\.$/, "")))];
    const r: Registration = {
      domain,
      registrar: get("Registrar Name", "Registrar", "Sponsoring Registrar", "registrar"),
      created: when(get("Creation Date", "Created On", "Created Date", "created", "Registered on", "Registration Time", "registered")),
      updated: when(get("Updated Date", "Last Updated On", "last-update", "Changed", "modified")),
      expires: when(get("Registry Expiry Date", "Registrar Registration Expiration Date", "Expiry Date", "Expiration Date", "Expiration Time", "expires", "paid-till")),
      status: all(/^\s*(?:Domain )?Status:\s*([A-Za-z]+)/gim),
      nameservers: all(/^\s*(?:Name Server|Nserver|nserver|Name Servers?)\s*:\s*(\S+)/gim),
      dnssec: null,
      source: "WHOIS",
    };
    return r.created || r.expires || r.registrar || r.nameservers.length ? r : null;
  } catch {
    return null;
  }
}

/* IANA's list of which registry answers for which ending. Asking the registry
   itself avoids the limits of the shared rdap.org service, our second choice. */
let bootstrap: { at: number; map: Map<string, string> } | null = null;
async function registryFor(tld: string): Promise<string> {
  if (!bootstrap || Date.now() - bootstrap.at > DAY) {
    const d = await getJson<{ services: [string[], string[]][] }>("https://data.iana.org/rdap/dns.json", 6000);
    if (d) bootstrap = { at: Date.now(), map: new Map(d.services.flatMap(([tlds, urls]) => tlds.map((t) => [t, urls.find((u) => u.startsWith("https:")) ?? ""] as [string, string]))) };
  }
  return bootstrap?.map.get(tld) ?? "";
}

async function rdapDomain(domain: string): Promise<Rdap | null> {
  const own = await registryFor(domain.split(".").pop()!);
  const name = encodeURIComponent(domain);
  return (own ? await getJson<Rdap>(`${own.replace(/\/?$/, "/")}domain/${name}`, 8000) : null) ?? (await getJson<Rdap>(`https://rdap.org/domain/${name}`));
}

export async function registration(input: string): Promise<Registration> {
  const domain = rootDomain(toHost(input));
  const d = await rdapDomain(domain);
  if (d?.ldhName || d?.events) {
    const ev = (a: string) => when(d.events?.find((e) => e.eventAction === a)?.eventDate);
    return {
      domain,
      registrar: cardName(d.entities?.find((e) => e.roles?.includes("registrar"))),
      created: ev("registration"),
      updated: ev("last changed"),
      expires: ev("expiration"),
      status: d.status ?? [],
      nameservers: (d.nameservers ?? []).flatMap((n) => (n.ldhName ? [n.ldhName.toLowerCase()] : [])),
      dnssec: d.secureDNS?.delegationSigned ?? null,
      source: "RDAP",
    };
  }
  const w = await viaWhois(domain);
  if (w) return w;
  throw new ToolInputError(`No public record found for ${domain}. It may be unregistered, or its registry may not share records.`);
}

const day = (d: Date | null) => (d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "Not shared");
const DAY = 86_400_000;
/** a full stop, unless the name ends in one ("Cloudflare, Inc.") */
const dot = (x: string) => (x.endsWith(".") ? x : `${x}.`);

function span(from: Date, to: Date): string {
  let y = to.getUTCFullYear() - from.getUTCFullYear();
  let m = to.getUTCMonth() - from.getUTCMonth();
  if (to.getUTCDate() < from.getUTCDate()) m--;
  if (m < 0) { y--; m += 12; }
  const part = (n: number, w: string) => (n ? `${n} ${w}${n > 1 ? "s" : ""}` : "");
  const s = [part(y, "year"), part(m, "month")].filter(Boolean).join(" and ");
  return s || `${Math.max(0, Math.round((+to - +from) / DAY))} days`;
}

const record = (r: Registration): Block => ({
  kind: "table",
  title: "Registration record",
  note: `Read live from the registry (${r.source}).`,
  columns: ["", ""],
  rows: [
    ["Domain", r.domain],
    ["Registrar", r.registrar || "Not shared"],
    ["Registered", day(r.created)],
    ["Last changed", day(r.updated)],
    ["Expires", day(r.expires)],
    ["Name servers", r.nameservers.join(", ") || "Not shared"],
    ["Status", r.status.join(", ") || "Not shared"],
    ["DNSSEC", r.dnssec === null ? "Not shared" : r.dnssec ? "Signed" : "Not signed"],
  ],
});

export async function whoisLookup(v: Record<string, string>): Promise<ToolResult> {
  const r = await registration(v.domain);
  return {
    headline: `${r.domain} is registered`,
    sub: r.registrar ? `Managed by ${dot(r.registrar)}` : undefined,
    stats: [...(r.created ? [{ label: "Age", value: span(r.created, new Date()) }] : []), ...(r.expires ? [{ label: "Expires in", value: +r.expires > Date.now() ? span(new Date(), r.expires) : "Expired" }] : [])],
    blocks: [record(r), { kind: "note", tone: "info", text: "Owner names are usually hidden. Privacy law and registrar privacy services keep them out of public records." }],
  };
}

export async function domainAge(v: Record<string, string>): Promise<ToolResult> {
  const lines = v.domains.split(/[\s,]+/).filter(Boolean).slice(0, 10);
  if (!lines.length) throw new ToolInputError("Enter at least one domain.");
  if (lines.length === 1) {
    const r = await registration(lines[0]);
    if (!r.created) throw new ToolInputError(`The registry for ${r.domain} does not share the registration date.`);
    const first = await getJson<[string[], string[]?]>(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(r.domain)}&output=json&limit=1&fl=timestamp`, 9000);
    const ts = first?.[1]?.[0];
    const seen = ts ? new Date(`${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}T00:00:00Z`) : null;
    const odd = seen && +seen < +r.created - 60 * DAY;
    return {
      headline: `${r.domain} is ${span(r.created, new Date())} old`,
      sub: `Registered on ${day(r.created)}.`,
      stats: [{ label: "Days", value: Math.floor((Date.now() - +r.created) / DAY).toLocaleString("en-US") }, { label: "First saved copy", value: seen ? day(seen) : "None found" }],
      blocks: [...(odd ? [{ kind: "note" as const, tone: "warn" as const, text: "The Internet Archive saw a website here before this registration date. The domain was probably dropped once and registered again, so look at its old pages before you buy it." }] : []), record(r)],
    };
  }
  const got = await pool(lines, 4, async (d) => registration(d).catch((e) => ({ domain: d, error: e instanceof Error ? e.message : "No record" })));
  return {
    headline: `${got.length} domains checked`,
    blocks: [{ kind: "table", title: "Ages", columns: ["Domain", "Age", "Registered", "Expires"], rows: got.map((r) => ("error" in r ? [r.domain, "No record", "-", "-"] : [r.domain, r.created ? span(r.created, new Date()) : "Not shared", day(r.created), day(r.expires)])), csv: "domain-ages.csv" }],
  };
}

export async function domainExpiry(v: Record<string, string>): Promise<ToolResult> {
  const r = await registration(v.domain);
  if (!r.expires) throw new ToolInputError(`The registry for ${r.domain} does not share an expiry date. Only the owner can see it, at the registrar.`);
  const left = Math.ceil((+r.expires - Date.now()) / DAY);
  const day2 = (n: number) => day(new Date(+r.expires! + n * DAY));
  const items: CheckItem[] = [
    left < 0 ? { tone: "fail", label: `Expired ${-left} days ago`, fix: "If it is yours, renew it today." } : left < 30 ? { tone: "fail", label: `Only ${left} days left`, fix: "If it is yours, renew it now." } : left < 90 ? { tone: "warn", label: `${left} days left`, fix: "If it is yours, check that automatic renewal and the card on file still work." } : { tone: "pass", label: `${left.toLocaleString("en-US")} days left` },
  ];
  const held = r.status.filter((s) => /hold|redemption|pending ?delete/i.test(s));
  if (held.length) items.push({ tone: "warn", label: "The registry has put it on hold", detail: held.join(", ") });
  return {
    headline: left < 0 ? `${r.domain} has expired` : `${r.domain} expires on ${day(r.expires)}`,
    sub: left < 0 ? undefined : `That is ${span(new Date(), r.expires)} from today.`,
    blocks: [
      { kind: "checks", title: "Status", items },
      { kind: "table", title: "What usually happens if nobody renews it", note: "Typical for .com and similar endings. Country endings have their own rules, and most owners do renew.", columns: ["Stage", "About when"], rows: [["Owner can still renew", `until about ${day2(45)}`], ["Owner can buy it back for an extra fee", `until about ${day2(75)}`], ["Deleted, anyone can register it", `about ${day2(80)}`]] },
      record(r),
    ],
  };
}

const TYPES = ["A", "AAAA", "CNAME", "MX", "NS", "TXT", "SOA", "CAA"] as const;

async function dnsAll(host: string) {
  const got = await Promise.all(TYPES.map(async (t) => [t, await dns(host, t)] as const));
  const failed = new Set<string>(got.filter(([, x]) => x === null).map(([t]) => t));
  const out = Object.fromEntries(got.map(([t, x]) => [t, x ?? []])) as Record<(typeof TYPES)[number], string[]>;
  out.MX.sort((x, y) => parseInt(x) - parseInt(y));
  return { ...out, failed };
}

export async function dnsLookup(v: Record<string, string>): Promise<ToolResult> {
  const host = toHost(v.domain);
  const d = await dnsAll(host);
  const rows = TYPES.flatMap((t) => d[t].map((x) => [t, x]));
  if (d.failed.size === TYPES.length) throw new ToolInputError("The public DNS servers did not answer. Try again in a minute.");
  if (!rows.length) throw new ToolInputError(`No DNS records found for ${host}. Check the spelling.`);
  const dmarcAll = await dns(`_dmarc.${rootDomain(host)}`, "TXT");
  const dmarc = dmarcAll?.find((y) => /^v=DMARC1/i.test(y)) ?? "";
  const spf = d.TXT.filter((t) => /^v=spf1/i.test(t));
  const items: CheckItem[] = [
    d.A.length || d.AAAA.length || d.CNAME.length ? { tone: "pass", label: "The name points to a server" } : { tone: "warn", label: "No website address (A, AAAA or CNAME)", fix: "Add an A record if a website should open here." },
    d.AAAA.length ? { tone: "pass", label: "Works on IPv6" } : { tone: "info", label: "No IPv6 address" },
  ];
  if (host === rootDomain(host)) {
    items.push(d.failed.has("MX") ? { tone: "info", label: "We could not read the mail records" } : d.MX.length && d.MX[0] !== "0" ? { tone: "pass", label: "Can receive email" } : { tone: "info", label: "No mail server" });
    if (!d.failed.has("TXT") && dmarcAll && (d.MX.length || spf.length))
      items.push(
        spf.length === 1 ? { tone: "pass", label: "SPF is set" } : spf.length ? { tone: "fail", label: `${spf.length} SPF records`, fix: "Keep one. Two SPF records make the check fail." } : { tone: "warn", label: "No SPF record", fix: "Add one, so others can't easily send mail in your name." },
        dmarc ? { tone: /p=none/i.test(dmarc) ? "warn" : "pass", label: /p=none/i.test(dmarc) ? "DMARC only watches, it does not block" : "DMARC is set", detail: dmarc, fix: "Move to p=quarantine once your own mail passes." } : { tone: "warn", label: "No DMARC record", fix: "Add a TXT record at _dmarc. Gmail and Yahoo ask for it from bulk senders." },
      );
  }
  return {
    headline: `${rows.length} DNS record${rows.length > 1 ? "s" : ""} for ${host}`,
    blocks: [{ kind: "checks", title: "Quick reading", items }, { kind: "table", title: "Records", columns: ["Type", "Value"], rows, csv: `${host}-dns.csv` }],
  };
}

type IpInfo = { owner: string; network: string; range: string; country: string };
async function ipInfo(ip: string): Promise<IpInfo> {
  /* ARIN sends us on to the right registry for the other continents */
  const d = (await getJson<Rdap>(`https://rdap.arin.net/registry/ip/${encodeURIComponent(ip)}`)) ?? (await getJson<Rdap>(`https://rdap.org/ip/${encodeURIComponent(ip)}`));
  if (!d) return { owner: "Could not be read", network: "", range: "Could not be read", country: "" };
  /* RIPE also lists "maintainers", which are accounts and not companies */
  const named = (d?.entities ?? []).filter((e) => cardName(e) && !/(^|-)(MNT|MAINT)\b/i.test(cardName(e)));
  const org = named.find((e) => e.roles?.includes("registrant")) ?? named[0];
  return { owner: cardName(org) || d?.name || "Not shared", network: d.name ?? "Not shared", range: d?.startAddress ? `${d.startAddress} to ${d.endAddress}` : "Not shared", country: d?.country ?? "" };
}

const isIp = (s: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) || (/^[0-9a-f:]+$/i.test(s) && s.includes("::")) || /^([0-9a-f]{1,4}:){7}[0-9a-f]{1,4}$/i.test(s);

async function addresses(host: string): Promise<string[]> {
  const [a, b] = await Promise.all([dns(host, "A"), dns(host, "AAAA")]);
  return [...(a ?? []), ...(b ?? [])];
}

/** 8.8.8.8 → 8.8.8.8.in-addr.arpa. IPv6 names are rarely set, so we skip them. */
const serverName = async (ip: string) => (ip.includes(":") ? "-" : ((await dns(`${ip.split(".").reverse().join(".")}.in-addr.arpa`, "PTR"))?.[0] ?? "-"));

const PROXY = /cloudflare|fastly|akamai|sucuri|imperva|incapsula|bunny/i;

export async function ipLookup(v: Record<string, string>): Promise<ToolResult> {
  const raw = v.domain.trim();
  const direct = isIp(raw);
  const ips = direct ? [raw] : await addresses(toHost(raw));
  if (!ips.length) throw new ToolInputError("No IP address found for that domain. Check the spelling.");
  if (ips.some(isPrivateAddress)) throw new ToolInputError("That is a private address. It belongs to a local network, so there is no public record.");
  const list = ips.slice(0, 8);
  const info = await pool(list, 4, ipInfo);
  const names = await pool(list, 4, serverName);
  const proxied = !direct && info.some((i) => PROXY.test(i.owner));
  return {
    headline: direct ? info[0].network ? `${raw} belongs to ${info[0].owner}` : `We could not read who owns ${raw}` : `${toHost(raw)} uses ${ips.length} IP address${ips.length > 1 ? "es" : ""}`,
    sub: direct || info.every((i) => i.owner === "Could not be read") ? undefined : `The network belongs to ${[...new Set(info.map((i) => i.owner))].join(", ").replace(/\.$/, "")}.`,
    blocks: [
      ...(proxied ? [{ kind: "note" as const, tone: "info" as const, text: "This site sits behind a delivery network. The addresses are the network's, and the real server stays hidden." }] : []),
      { kind: "table", title: "Addresses", columns: ["IP address", "Owner", "Network range", "Country", "Name of the server"], rows: list.map((ip, i) => [ip, info[i].owner, info[i].range, info[i].country || "Not shared", names[i]]) },
    ],
  };
}

export async function hostingChecker(v: Record<string, string>): Promise<ToolResult> {
  const host = toHost(v.domain);
  const [ips, d, page] = await Promise.all([addresses(host), dnsAll(rootDomain(host)), load(`https://${host}`, { max: 200_000, timeoutMs: 9000 }).catch(() => null)]);
  if (!ips.length) throw new ToolInputError(`${host} does not point to a server. Check the spelling.`);
  const info = await ipInfo(ips[0]);
  const cname = (await dns(host, "CNAME"))?.[0] ?? "";
  const h = page?.headers ?? {};
  const clues: [RegExp, string][] = [[/vercel/i, "Vercel"], [/netlify/i, "Netlify"], [/shopify/i, "Shopify"], [/wixsite|wix\.com|x-wix/i, "Wix"], [/squarespace/i, "Squarespace"], [/webflow/i, "Webflow"], [/github\.io|github\.com/i, "GitHub Pages"], [/wpengine|wp engine/i, "WP Engine"], [/kinsta/i, "Kinsta"], [/pantheon/i, "Pantheon"], [/fly\.io|fly-request/i, "Fly.io"], [/onrender|x-render/i, "Render"], [/railway/i, "Railway"], [/herokuapp|heroku/i, "Heroku"], [/cloudfront/i, "Amazon CloudFront"], [/framer/i, "Framer"], [/hostinger|hcdn/i, "Hostinger"], [/siteground/i, "SiteGround"]];
  const bag = `${cname} ${Object.entries(h).filter(([k]) => !/content-security|link|report-to|set-cookie|location/.test(k)).map(([k, x]) => `${k}:${x}`).join(" ")}`;
  const platform = clues.find(([re]) => re.test(bag))?.[1];
  const proxied = PROXY.test(info.owner);
  const mail = d.MX.join(" ");
  const mailBy = /google|googlemail/i.test(mail) ? "Google Workspace" : /outlook|microsoft/i.test(mail) ? "Microsoft 365" : /zoho/i.test(mail) ? "Zoho" : /protonmail/i.test(mail) ? "Proton" : d.failed.has("MX") ? "Could not be read" : d.MX[0]?.split(" ")[1] || "No mail server";
  return {
    headline: platform ? `${host} runs on ${platform}` : proxied ? `${host} is behind ${info.owner}` : info.network ? `${host} is hosted by ${info.owner}` : `We could not read who hosts ${host}`,
    sub: platform ? (info.network ? `The network belongs to ${dot(info.owner)}` : undefined) : proxied ? "A delivery network stands in front, so the real host is hidden." : undefined,
    blocks: [
      {
        kind: "table",
        title: "What we found",
        columns: ["", ""],
        rows: [
          ["Platform", platform ?? "No clear sign"],
          ["Network owner", info.owner],
          ["IP address", ips.slice(0, 4).join(", ")],
          ["Country of the network", info.country || "Not shared"],
          ["Web server", h.server ?? "Not shared"],
          ["DNS run by", [...new Set(d.NS.map((n) => rootDomain(n)))].join(", ") || "Not found"],
          ["Email run by", mailBy],
        ],
      },
      { kind: "note", tone: "info", text: "The network's country is where the company registered its addresses. The machine itself can stand somewhere else." },
    ],
  };
}

export async function subdomainFinder(v: Record<string, string>): Promise<ToolResult> {
  const domain = rootDomain(toHost(v.domain));
  const [cert, crt] = await Promise.all([
    getJson<{ dns_names: string[] }[]>(`https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&include_subdomains=true&expand=dns_names`, 15_000),
    getJson<{ name_value: string }[]>(`https://crt.sh/?q=${encodeURIComponent(domain)}&output=json&exclude=expired`, 20_000),
  ]);
  if (!cert && !crt) throw new ToolInputError("The public certificate logs did not answer. Try again in a minute.");
  const names = new Set<string>();
  const wild = new Set<string>();
  for (const n of [...(cert ?? []).flatMap((c) => c.dns_names), ...(crt ?? []).flatMap((c) => c.name_value.split("\n"))]) {
    const x = n.toLowerCase().trim();
    if (x !== domain && !x.endsWith(`.${domain}`)) continue;
    if (x.startsWith("*.")) wild.add(x);
    else if (x !== domain) names.add(x);
  }
  for (const c of ["www", "blog", "app", "api", "docs", "help", "support", "status", "shop", "mail", "dev", "staging", "cdn", "go", "my"]) names.add(`${c}.${domain}`);
  const list = [...names].sort().slice(0, 200);
  const random = await addresses(`zz-${Math.random().toString(36).slice(2, 10)}.${domain}`);
  const got = await pool(list, 20, async (n) => ({ n, ip: (await addresses(n))[0] ?? "" }));
  const known = new Set([...(cert ?? []).flatMap((c) => c.dns_names), ...(crt ?? []).flatMap((c) => c.name_value.split("\n"))].map((x) => x.toLowerCase().trim()));
  /* a catch-all DNS record answers for any name, so a guess proves nothing */
  const live = got.filter((g) => g.ip && (known.has(g.n) || !random.length || !random.includes(g.ip)));
  const old = got.filter((g) => !g.ip && known.has(g.n));
  return {
    headline: `${live.length} live subdomain${live.length === 1 ? "" : "s"} of ${domain}`,
    sub: "From public certificate logs, then checked in DNS.",
    stats: [{ label: "Live", value: String(live.length) }, { label: "Seen, now off", value: String(old.length) }, { label: "Wildcards", value: String(wild.size) }],
    blocks: [
      ...(!cert || !crt ? [{ kind: "note" as const, tone: "warn" as const, text: "One of the two certificate logs did not answer, so some names may be missing." }] : []),
      ...(live.length ? [{ kind: "table" as const, title: "Live now", columns: ["Subdomain", "IP address"], rows: live.map((g) => [g.n, g.ip]), csv: `${domain}-subdomains.csv` }] : []),
      ...(old.length ? [{ kind: "list" as const, title: "Seen in certificates, no address now", items: old.map((g) => g.n) }] : []),
      ...(wild.size ? [{ kind: "list" as const, title: "Wildcard certificates", note: "These cover any name, so more subdomains may exist.", items: [...wild] }] : []),
    ],
  };
}

const CMS: [string, string, RegExp][] = [
  ["CMS", "WordPress", /\/wp-content\/|\/wp-includes\/|content=["']WordPress/i], ["Store", "WooCommerce", /woocommerce/i], ["Store", "Shopify", /cdn\.shopify\.com|myshopify\.com|Shopify\.theme/i],
  ["CMS", "Wix", /static\.wixstatic\.com|content=["']Wix\.com/i], ["CMS", "Squarespace", /static1?\.squarespace\.com|squarespace-cdn/i], ["CMS", "Webflow", /data-wf-(page|site)|assets\.website-files\.com|content=["']Webflow/i],
  ["CMS", "Framer", /framerusercontent\.com|content=["']Framer/i], ["CMS", "Ghost", /content=["']Ghost|ghost\.(min\.)?js|\/ghost\/api/i], ["CMS", "Drupal", /drupal-settings-json|\/sites\/default\/files|content=["']Drupal/i],
  ["CMS", "Joomla", /content=["']Joomla|\/media\/jui\//i], ["CMS", "HubSpot CMS", /content=["']HubSpot|hs-sites\.com|hubspotusercontent/i], ["Store", "BigCommerce", /cdn\d*\.bigcommerce\.com/i], ["Store", "Magento", /Magento_|\/static\/version\d+\/frontend/i],
  ["Store", "PrestaShop", /prestashop/i], ["CMS", "Contentful", /images\.ctfassets\.net/i], ["CMS", "Sanity", /cdn\.sanity\.io/i], ["CMS", "Prismic", /images\.prismic\.io|\.cdn\.prismic\.io/i], ["CMS", "Weebly", /editmysite\.com/i], ["CMS", "Duda", /irp\.cdn-website\.com|dudaone/i], ["CMS", "Carrd", /carrd\.co/i], ["CMS", "TYPO3", /typo3(conf|temp)|content=["']TYPO3/i],
  ["Framework", "Next.js", /\/_next\/static|__NEXT_DATA__/i], ["Framework", "Nuxt", /\/_nuxt\/|__NUXT__/i], ["Framework", "Gatsby", /___gatsby|content=["']Gatsby/i], ["Framework", "Astro", /content=["']Astro|astro-island/i], ["Framework", "React", /data-reactroot|react-dom/i], ["Framework", "Vue", /data-v-[0-9a-f]{8}|vue(\.runtime)?(\.global)?(\.prod)?\.js/i], ["Framework", "Angular", /ng-version=/i], ["Framework", "SvelteKit", /_app\/immutable|data-sveltekit/i], ["Framework", "Remix", /__remixContext/i], ["Framework", "Laravel Livewire", /livewire/i], ["Framework", "Ruby on Rails", /csrf-param["'] content=["']authenticity_token/i],
  ["Analytics", "Google Analytics", /gtag\/js\?id=G-|google-analytics\.com/i], ["Analytics", "Google Tag Manager", /googletagmanager\.com\/gtm/i], ["Analytics", "Microsoft Clarity", /clarity\.ms/i], ["Analytics", "Hotjar", /static\.hotjar\.com/i], ["Analytics", "Plausible", /plausible\.io/i], ["Analytics", "PostHog", /posthog\.com|posthog\.init/i], ["Analytics", "Segment", /cdn\.segment\.com/i], ["Analytics", "Vercel Analytics", /_vercel\/insights/i],
  ["Marketing", "HubSpot", /js\.hs-scripts\.com|hsforms/i], ["Marketing", "Klaviyo", /(static|a)\.klaviyo\.com|klaviyo\.com\/onsite/i], ["Marketing", "Mailchimp", /list-manage\.com|chimpstatic/i], ["Marketing", "Meta Pixel", /connect\.facebook\.net\/[^"']+\/fbevents/i], ["Chat", "Intercom", /widget\.intercom\.io|intercomSettings/i], ["Chat", "Crisp", /client\.crisp\.chat/i], ["Chat", "Zendesk", /static\.zdassets\.com/i], ["Chat", "Drift", /js\.driftt\.com/i], ["Chat", "Tawk.to", /embed\.tawk\.to/i],
  ["Payments", "Stripe", /js\.stripe\.com/i], ["Payments", "PayPal", /paypal\.com\/sdk/i], ["SEO plugin", "Yoast SEO", /yoast seo/i], ["SEO plugin", "Rank Math", /rank math/i], ["SEO plugin", "All in One SEO", /all in one seo/i], ["Page builder", "Elementor", /elementor/i], ["Page builder", "Divi", /et_pb_|\/Divi\//], ["Styles", "Tailwind CSS", /--tw-|tailwind/i], ["Styles", "Bootstrap", /bootstrap(\.bundle)?(\.min)?\.(css|js)/i], ["Library", "jQuery", /jquery[.-][\d.]*(min\.)?js|jquery\.min\.js/i], ["Consent", "OneTrust", /onetrust|cookielaw\.org/i], ["Consent", "Cookiebot", /cookiebot/i],
];

export async function cmsDetector(v: Record<string, string>): Promise<ToolResult> {
  const page = await loadPage(v.url);
  const head = Object.entries(page.headers).filter(([k]) => !/content-security|report-to/.test(k)).map(([k, x]) => `${k}: ${x}`).join("\n");
  /* only the code, not the words: an article about Shopify is not a Shopify site */
  const code = [...page.html.matchAll(/<(?:script|link|meta|img|html|body|div|style)\b[^>]*>/gi)].map((m) => m[0]).join("\n") + [...page.html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]{0,4000}?)<\/script>/gi)].map((m) => m[1]).join("\n") + [...page.html.matchAll(/<!--[\s\S]{0,300}?-->/g)].map((m) => m[0]).join("\n");
  const own = code.replace(/<(?:img)[^>]+(?:alt|title)=["'][^"']*["']/gi, "");
  const found = CMS.filter(([, , re]) => re.test(own));
  const gen = page.html.match(/<meta[^>]+name=["']generator["'][^>]*content=["']([^"']+)/i)?.[1];
  const server: string[][] = [["server", "Web server"], ["x-powered-by", "Powered by"], ["via", "Passes through"], ["cf-ray", "Delivery network"]].flatMap(([k, l]) => (page.headers[k] ? [[l, k === "cf-ray" ? "Cloudflare" : page.headers[k]]] : []));
  const main = found.find(([t]) => t === "Store" && found.some(([x]) => x === "CMS")) ?? found.find(([t]) => t === "CMS" || t === "Store");
  const cms = found.find(([t]) => t === "CMS") ?? main;
  const host = new URL(page.url).hostname;
  const fw = found.find(([t]) => t === "Framework");
  return {
    headline: cms ? `${host} is built with ${cms[1]}` : fw ? `${host} is built with ${fw[1]}, no common CMS found` : `No common CMS found on ${host}`,
    sub: gen ? `The page names its generator: ${gen}.` : cms || fw ? "Found from the code of the page." : "It may be built by hand, or it hides its system.",
    blocks: [
      ...(found.length ? [{ kind: "table" as const, title: "Tools found in the page", columns: ["Type", "Name"], rows: found.map(([t, n]) => [t, n]), csv: `${host}-technology.csv` }] : []),
      ...(server.length ? [{ kind: "table" as const, title: "Said by the server", columns: ["", ""], rows: server }] : []),
      ...(!found.length && !head ? [] : [{ kind: "note" as const, tone: "info" as const, text: "We read one page and do not run its scripts, so tools that load later can be missing." }]),
    ],
  };
}
