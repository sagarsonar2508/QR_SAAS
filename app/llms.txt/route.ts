import { DOCS } from "@/lib/marketing/docs-content";
import { POSTS } from "@/lib/marketing/blog-content";
import { TOOLS } from "@/lib/marketing/tools-content";
import { USES } from "@/lib/marketing/uses-content";
import { OFFER, PAID_TIERS, TIERS, formatMoney, offerOn, priceFor, type Currency, type Period } from "@/lib/billing/tiers";
import { MAX_BULK } from "@/lib/bulk";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";
// The prices change by themselves when an offer ends.
export const revalidate = 3600;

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
- Many codes: on Business and Agency, an Excel or CSV list makes up to ${MAX_BULK.toLocaleString("en-US")} at once. On every plan, group them with labels, print signs and stickers, download codes as SVG and scans as CSV.
- App download codes open the App Store on iPhones and Google Play on Android.
- UPI, WiFi and contact card codes are fixed. They can't be edited after printing and scans aren't counted.
- Changing plan: upgrades start at once. Downgrades and switches between monthly and yearly start when the paid time ends.
- Not available: custom domains, white-label, an API, or logins for clients.
- Available worldwide. Payment is by PayPal in US dollars. Customers in India pay in rupees through Razorpay.

## Prices

${offerOn() ? `${OFFER.name} until ${OFFER.lastDay} 2027. The normal price is in brackets. People who join during the offer keep the price while they stay on the plan.\n\n` : ""}${PAID_TIERS.map((t) => {
  const { name, qrLimit, prices } = TIERS[t];
  const price = (currency: Currency, period: Period) => {
    const now = priceFor(t, currency, period);
    const normal = prices[currency][period];
    return `${formatMoney(now, currency)}${now < normal ? ` (${formatMoney(normal, currency)})` : ""}`;
  };
  return `- ${name}: ${qrLimit.toLocaleString("en-US")} editable codes. ${price("USD", "monthly")} a month or ${price("USD", "yearly")} a year. In India ${price("INR", "monthly")} a month or ${price("INR", "yearly")} a year.`;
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
