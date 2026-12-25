import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { TIERS, billingCurrency, offerOn, priceFor, type Tier } from "@/lib/billing";
import { MORE_USES, USES } from "@/lib/marketing/uses-content";
import { siteUrl } from "@/lib/site";
import PriceTable from "@/components/site/PriceTable";
import QrMaker from "@/components/site/QrMaker";
import { useLook } from "@/components/site/looks";
import { ChangeTable, Faqs, JsonLd, LinkCards, SitePage, Sticker, faqLd } from "@/components/site/parts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FAQS = [
  {
    q: "Is it really free?",
    a: `Yes. The maker above needs no account and has no watermark. A free account adds ${TIERS.free.qrLimit} editable codes with no time limit.`,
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
];

const STEPS = [
  { title: "Make it", text: "Type your link, your WiFi name or your phone number. The code appears straight away." },
  { title: "Print it", text: "Print a sign or stickers at home, or send the file to a print shop." },
  { title: "Change it later", text: "New menu, new offer, new website? Change where the code goes. The print stays the same." },
];

const PAY = {
  USD: "In US dollars through PayPal, by the month or by the year. You can cancel from the Plan page.",
  INR: "In rupees through Razorpay, by UPI, card or netbanking. You can cancel from the Plan page.",
};

export default async function HomePage() {
  const [user, currency] = await Promise.all([getSessionUser(), billingCurrency()]);
  const signedIn = Boolean(user);
  const base = siteUrl();
  const faqs = [...FAQS, { q: "How do I pay?", a: PAY[currency] }];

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
            offers: (Object.keys(TIERS) as Tier[]).map((t) => ({
              "@type": "Offer",
              name: TIERS[t].name,
              price: (priceFor(t, currency, "monthly") / 100).toFixed(2),
              priceCurrency: currency,
            })),
          },
          faqLd(faqs),
        ]}
      />

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-14">
        <div className="mb-6 sm:mb-10 sm:text-center">
          <h1 className="sign-type mx-auto max-w-3xl text-3xl sm:text-5xl">
            Print the QR code once. Change the link any time.
          </h1>
          <p className="mt-3 text-lg text-gray-600 sm:mt-4 sm:text-xl">Make one here for free. No account needed.</p>
        </div>
        {/* UPI only exists in India, so nobody else is offered it here. */}
        <QrMaker signedIn={signedIn} hide={currency === "INR" ? [] : ["upi"]} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="sign-type mb-8 text-3xl sm:text-center sm:text-4xl">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-lg font-extrabold text-brand-800">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-1 text-gray-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="sign-type max-w-2xl text-3xl sm:text-4xl">One sticker on the door, all year</h2>
        <div className="mt-8 grid items-center gap-10 md:grid-cols-[230px_1fr] md:gap-14">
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
              <Link href="/docs/smart-redirects" className="link">
                switch by day and time
              </Link>
              . You also see how many people scanned.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-x-14 gap-y-5 rounded-3xl bg-brand-800 px-6 py-10 text-white sm:px-12 sm:py-14 md:grid-cols-2">
          <h2 className="sign-type text-3xl sm:text-4xl">Stop paying and your printed codes still work</h2>
          <div className="space-y-4 text-lg leading-8 text-brand-50">
            <p>
              Some QR tools give you a free trial, wait until you have printed your signs, and then switch the codes off.
            </p>
            <p>
              We have no trial. If you cancel, every code you made still opens and you can still change its link. You just
              can&apos;t add more than the free plan allows.
            </p>
            <p>
              <Link href="/blog/do-qr-codes-expire" className="font-bold underline underline-offset-4">
                How to check any QR code before you print it
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="sign-type mb-2 text-3xl sm:text-4xl">What people use them for</h2>
        <p className="mb-8 text-lg text-gray-600">Pick the one closest to you.</p>
        <LinkCards
          cols={3}
          items={[...USES.map((u) => ({ name: u.name, href: `/uses/${u.slug}`, line: u.line })), ...MORE_USES].map((u) => ({
            href: u.href, title: u.name, text: u.line, ...useLook(u.href),
          }))}
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid items-center gap-10 rounded-3xl bg-mint px-6 py-10 sm:px-12 sm:py-14 md:grid-cols-[1fr_300px] md:gap-14">
          <div>
            <h2 className="sign-type max-w-xl text-3xl sm:text-4xl">No website? Your code can open a page we make for you</h2>
            <p className="mt-4 max-w-xl text-lg leading-8">
              Type in your phone number, add a price list and your address. Customers get a page with big buttons, and you
              get a sign to print.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href={signedIn ? "/qrcodes/new?type=page" : "/signup?next=%2Fqrcodes%2Fnew%3Ftype%3Dpage"}
                className="btn"
              >
                Make a page, free
              </Link>
              <Link href="/uses/shops-without-a-website" className="link">
                See how it works
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="mx-auto w-full max-w-72 rounded-3xl bg-white p-6 shadow-lift">
            <p className="sign-type text-center text-xl">Hill Street Tailors</p>
            <p className="mb-4 mt-1 text-center text-sm text-gray-600">Open every day, 10 to 8</p>
            {["Price list", "WhatsApp us", "Get directions", "Review us on Google"].map((t) => (
              <p key={t} className="mt-2.5 rounded-xl bg-brand-50 px-4 py-2.5 text-center text-base font-bold text-brand-800">{t}</p>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20">
        <h2 className="sign-type mb-2 text-3xl sm:text-4xl">Prices</h2>
        <p className="mb-7 max-w-xl text-lg text-gray-600">{TIERS.free.qrLimit} editable codes are free. Pay only when you need more.</p>
        <PriceTable currency={currency} signedIn={signedIn} offer={offerOn()} />
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16">
        <h2 className="sign-type mb-6 text-3xl sm:text-4xl">Questions</h2>
        <Faqs faqs={faqs} />
      </section>
    </SitePage>
  );
}
