import { DOCS } from "@/lib/marketing/docs-content";
import { POSTS } from "@/lib/marketing/blog-content";
import { TOOLS } from "@/lib/marketing/tools-content";
import { USES } from "@/lib/marketing/uses-content";
import { PAID_TIERS, TIERS, formatMoney } from "@/lib/billing/tiers";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** Plain summary for AI assistants (llmstxt.org). Built from the same data as
 *  the pages, so prices and links can't drift. */
export function GET() {
  const base = siteUrl();
  const list = (items: { title: string; path: string; text: string }[]) =>
    items.map((i) => `- [${i.title}](${base}${i.path}): ${i.text}`).join("\n");

  const body = `# QRVeda

> QR code maker at ${base}. Free fixed codes with no account, and editable (dynamic) codes whose link can be changed after printing.

## Facts

- Free makers: no account, no watermark, no expiry. The code holds the user's own link or details.
- Editable codes: the link can be changed after printing, scans are counted, and rules can switch the link by day, time or type of phone.
- Free plan: ${TIERS.free.qrLimit} editable codes, unlimited scans, no time limit, no card.
- If a customer cancels, existing codes keep working and can still be edited. New codes above the free limit can't be added.
- Business sets: one code per table, room or counter for restaurants, hotels, salons, shops, events, gyms and property, all opening one document that can be swapped at once.
- Business page: a hosted page with a business name and buttons (menu, WhatsApp, phone, directions, booking, reviews), for businesses without a website.
- Many codes: paste a spreadsheet to make up to 500 at once, group them with labels, print signs and stickers, download codes as SVG and scans as CSV.
- App download codes open the App Store on iPhones and Google Play on Android.
- UPI, WiFi and contact card codes are fixed. They can't be edited after printing and scans aren't counted.
- Not available: custom domains, white-label, an API, or logins for clients.
- Available worldwide. Payment is by PayPal in US dollars. Customers in India pay in rupees through Razorpay.

## Prices

${PAID_TIERS.map((t) => {
  const { name, qrLimit, prices } = TIERS[t];
  return `- ${name}: ${qrLimit.toLocaleString("en-US")} editable codes. ${formatMoney(prices.USD.monthly, "USD")} a month or ${formatMoney(prices.USD.yearly, "USD")} a year. In India ${formatMoney(prices.INR.monthly, "INR")} a month or ${formatMoney(prices.INR.yearly, "INR")} a year.`;
}).join("\n")}

## Free makers

${list(TOOLS.map((t) => ({ title: t.name, path: `/tools/${t.slug}`, text: t.description })))}

## Uses

${list(USES.map((u) => ({ title: u.name, path: `/uses/${u.slug}`, text: u.description })))}

## Guides

${list(POSTS.map((p) => ({ title: p.title, path: `/blog/${p.slug}`, text: p.excerpt })))}

## Help

${list(DOCS.map((d) => ({ title: d.title, path: `/docs/${d.slug}`, text: d.description })))}

## Company

${list([
  { title: "Pricing", path: "/pricing", text: "All plans." },
  { title: "Contact", path: "/contact", text: "Support by email." },
  { title: "Refunds", path: "/refund", text: "Cancellation and refund policy." },
])}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
