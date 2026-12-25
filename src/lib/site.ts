/**
 * The public address used for everything search engines and AI tools read:
 * sitemap, robots.txt, canonical links, structured data, llms.txt.
 *
 * Those pages are rendered at BUILD time, and builds happen on a laptop whose
 * .env says APP_URL=http://localhost:3003. Reading APP_URL directly shipped a
 * sitemap full of localhost links to production (July–December 2026), so a
 * local address is never accepted here.
 *
 * Do NOT use this for QR content or redirects: those must follow the running
 * server, so they use appUrl() in ./qr-image.
 */
const PUBLIC_URL = "https://qrveda.com";

export function siteUrl(): string {
  const url = process.env.APP_URL?.replace(/\/+$/, "");
  return url && !/\/\/(localhost|127\.|0\.0\.0\.0|\[)/.test(url) ? url : PUBLIC_URL;
}
