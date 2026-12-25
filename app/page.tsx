import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { TIERS, billingCurrency } from "@/lib/billing";
import { MORE_USES, USES } from "@/lib/marketing/uses-content";
import { siteUrl } from "@/lib/site";
import PriceTable from "@/components/site/PriceTable";
import QrMaker from "@/components/site/QrMaker";
import { ChangeTable, Faqs, JsonLd, SitePage, Sticker, faqLd } from "@/components/site/parts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FAQS = [
  {
    q: "Is it really free?",
    a: "Yes. The maker above needs no account and has no watermark. A free account adds 3 editable codes with no time limit.",
  },
  {
    q: "What is an editable code?",
    a: "It holds a short qrveda.com link instead of your own. When someone scans it, we send them to the page you chose. You can change that page at any time and the printed code stays the same.",
  },
  {
    q: "What happens to my codes if I stop paying?",
    a: "They keep working, and you can still change where they go. You can't add new codes above the free limit.",
  },
  {
    q: "Is there a limit on scans?",
    a: "No. Every plan has unlimited scans, including the free one.",
  },
  {
    q: "What do the scan reports show?",
    a: "How many scans each code had per day, with the type of phone and the rough location. We don't show who scanned.",
  },
  {
    q: "How do I pay?",
    a: "In India, by UPI, card or netbanking through Razorpay. Everywhere else, in US dollars through PayPal. You can cancel from the Billing page.",
  },
];

export default async function HomePage() {
  const [user, currency] = await Promise.all([getSessionUser(), billingCurrency()]);
  const signedIn = Boolean(user);
  const base = siteUrl();

  return (
    <SitePage>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Organization", name: "QRVeda", url: base, logo: `${base}/icon-512.png` },
          { "@context": "https://schema.org", "@type": "WebSite", name: "QRVeda", url: base },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "QRVeda",
            url: base,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any",
            description:
              "QR code maker. Free fixed codes without an account, and editable codes whose link can be changed after printing.",
            offers: Object.values(TIERS).map((t) => ({
              "@type": "Offer",
              name: t.name,
              price: (t.prices[currency].monthly / 100).toFixed(2),
              priceCurrency: currency,
            })),
          },
          faqLd(FAQS),
        ]}
      />

      <section className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:pt-12">
        <h1 className="sign-type max-w-4xl text-[2.1rem] sm:text-6xl">
          Print the QR code once. Change the link any time.
        </h1>
        <p className="mb-6 mt-3 max-w-xl text-lg sm:mb-8 sm:mt-5 sm:text-xl">
          Make one here for free. No account needed.
        </p>
        <QrMaker signedIn={signedIn} />
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-6 px-4 py-16 md:grid-cols-2 md:py-20">
          <h2 className="sign-type text-4xl sm:text-5xl">
            Stop paying and your printed codes <span className="text-sign">still work.</span>
          </h2>
          <div className="space-y-4 text-lg leading-8">
            <p>
              Some QR tools give you a free trial, wait until you have printed your signs, and then switch the codes off.
            </p>
            <p>
              We have no trial. If you cancel, every code you made still opens and you can still change its link. You just
              can&apos;t add more than the free plan allows.
            </p>
            <p>
              <Link href="/blog/do-qr-codes-expire" className="font-semibold text-sign underline underline-offset-4">
                How to check any QR code before you print it
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <h2 className="sign-type max-w-2xl text-3xl sm:text-4xl">One sticker on the door, all year</h2>
        <div className="mt-8 grid items-center gap-10 md:grid-cols-[230px_1fr] md:gap-16">
          <Sticker words="Scan for today" className="mx-auto w-48 -rotate-2 md:w-full" />
          <div>
            <ChangeTable
              rows={[
                { when: "On weekdays", opens: "The lunch menu" },
                { when: "On Friday night", opens: "Who is playing, and at what time" },
                { when: "In the holidays", opens: "Your opening hours" },
                { when: "When you are full", opens: "The WhatsApp waiting list" },
              ]}
            />
            <p className="mt-5 leading-7">
              Change the link from your phone, or set it to{" "}
              <Link href="/docs/smart-redirects" className="font-semibold underline underline-offset-4">
                switch by day and time
              </Link>
              . You also see how many people scanned.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-sign">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_300px] md:gap-16 md:py-20">
          <div>
            <h2 className="sign-type max-w-xl text-3xl sm:text-4xl">No website? Your code can open a page we make for you</h2>
            <p className="mt-4 max-w-xl text-lg leading-8">
              Type in your phone number, add a price list and your address. Customers get a page with big buttons, and you
              get a sign to print.
            </p>
            <Link
              href={signedIn ? "/qrcodes/new?type=page" : "/signup?next=%2Fqrcodes%2Fnew%3Ftype%3Dpage"}
              className="mt-6 inline-block bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black"
            >
              Make a page, free
            </Link>
            <Link href="/uses/shops-without-a-website" className="ml-5 inline-block py-3 font-semibold underline underline-offset-4">
              See how it works
            </Link>
          </div>
          <div aria-hidden="true" className="mx-auto w-full max-w-72 border-2 border-ink bg-[#f4f2e8] p-5">
            <p className="sign-type text-center text-xl">Asha Tailors</p>
            <p className="mb-4 mt-1 text-center text-sm">Open every day, 10 to 8</p>
            {["Price list", "WhatsApp us", "Get directions", "Review us on Google"].map((t) => (
              <p key={t} className="mt-2 border-2 border-ink bg-white px-3 py-2.5 text-sm font-semibold">{t}</p>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <h2 className="sign-type text-3xl sm:text-4xl">What people print them on</h2>
          <ul className="mt-8 grid gap-x-12 border-t-2 border-ink md:grid-cols-2">
            {[...USES.map((u) => ({ name: u.name, href: `/uses/${u.slug}`, line: u.line })), ...MORE_USES].map((u) => (
              <li key={u.href} className="border-b border-[#d9d6c8]">
                <Link href={u.href} className="block py-4 hover:bg-sign">
                  <span className="block text-lg font-bold underline-offset-4">{u.name}</span>
                  <span className="text-[#44423a]">{u.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className="border-t-2 border-ink bg-[#f4f2e8]">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <h2 className="sign-type mb-2 text-3xl sm:text-4xl">Prices</h2>
          <p className="mb-7 max-w-xl text-lg">Three editable codes are free. Pay only when you need more.</p>
          <PriceTable currency={currency} signedIn={signedIn} />
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 md:py-20">
        <h2 className="sign-type mb-6 text-3xl sm:text-4xl">Questions</h2>
        <Faqs faqs={FAQS} />
      </section>
    </SitePage>
  );
}
