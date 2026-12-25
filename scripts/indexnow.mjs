/**
 * IndexNow (https://www.indexnow.org): tell Bing, Yandex and the other IndexNow engines that the
 * public pages changed, so they recrawl within hours instead of waiting. Run it
 * after a deploy that changes public pages.
 *
 *   node scripts/indexnow.mjs            # ping every URL in the live sitemap
 *   node scripts/indexnow.mjs --dry-run  # list them, send nothing
 *
 * The key is public by design: the engines verify it at https://qrveda.com/<key>.txt
 * (public/<key>.txt). Change both together.
 */
const HOST = 'qrveda.com';
const KEY = '15ffa36af0565062f865769f1a4898d6';
const DRY = process.argv.includes('--dry-run');

// Right after a deploy the app is still warming up (the first deploy run read an empty sitemap), so
// retry for up to ~a minute before giving up.
async function sitemapUrls() {
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      const res = await fetch(`https://${HOST}/sitemap.xml`, { signal: AbortSignal.timeout(20_000), cache: 'no-store' });
      const urls = res.ok ? [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => new URL(u).host === HOST) : [];
      if (urls.length) return urls;
    } catch {}
    await new Promise((r) => setTimeout(r, 8_000));
  }
  return [];
}
const urlList = await sitemapUrls();
if (!urlList.length) {
  console.error('IndexNow: no URLs found in the sitemap — nothing sent.');
  process.exit(1);
}
if (DRY) {
  console.log(`IndexNow (dry run): would submit ${urlList.length} URLs`);
  for (const u of urlList) console.log('  ' + u);
  process.exit(0);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  signal: AbortSignal.timeout(20_000),
});
// 200 = accepted, 202 = accepted, key check pending. Anything else is worth a look.
console.log(`IndexNow: submitted ${urlList.length} URLs → HTTP ${res.status}${res.ok ? '' : ' ' + (await res.text()).slice(0, 200)}`);
process.exit(res.ok ? 0 : 1);
