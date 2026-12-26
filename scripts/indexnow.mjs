/* Tell Bing (and other IndexNow engines) about new or changed public pages.
   The key is public by design: it is served at /<key>.txt so the engine can
   check that we own the site. It is not a secret.

   Usage, after a deploy is live:
     node scripts/indexnow.mjs                 # every URL in the live sitemap
     node scripts/indexnow.mjs /blog/x /compare/y   # only these paths
*/
const HOST = "prominelle.com";
const ORIGIN = `https://${HOST}`;
const KEY = "e9c56e90f0a0baac91e472d727a34746";

async function sitemapUrls() {
  const res = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const args = process.argv.slice(2);
const urlList = args.length ? args.map((p) => (p.startsWith("http") ? p : `${ORIGIN}${p}`)) : await sitemapUrls();

const keyCheck = await fetch(`${ORIGIN}/${KEY}.txt`);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) {
  console.error(`Key file ${ORIGIN}/${KEY}.txt is not live or does not match. Deploy first.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (res.status >= 300) {
  console.log(await res.text());
  process.exit(1);
}
