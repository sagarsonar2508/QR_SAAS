import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { OFFER, TIERS, availableCurrencies, billingCurrency, formatMoney, offerOn, priceFor } from "@/lib/billing";
import { MAX_BULK } from "@/lib/bulk";
import CurrencySwitcher from "@/components/billing/CurrencySwitcher";
import PriceTable from "@/components/site/PriceTable";
import { Faqs, JsonLd, SitePage, faqLd } from "@/components/site/parts";

const FREE = TIERS.free.qrLimit;

/** Asked for on each visit, so the price in Google's result follows the offer. */
export function generateMetadata(): Metadata {
  const from = formatMoney(priceFor("starter", "USD", "monthly"), "USD");
  return {
    title: `Pricing: ${FREE} editable QR codes free, more from ${from} a month`,
    description: `QRVeda prices. ${FREE} editable QR codes free with no time limit and unlimited scans. Codes keep working if you cancel. Paid plans from ${from} a month.`,
    alternates: { canonical: "/pricing" },
  };
}

const FAQS = [
  { q: "Do my codes stop if I cancel?", a: "No. Your plan runs to the end of the time you paid for, then your account becomes free. Every code keeps working and you can still change its link. You can't add codes above the free limit." },
  { q: "Is there a free trial?", a: `There is no trial and nothing to remember to cancel. The free plan has ${FREE} editable codes for as long as you want.` },
  { q: "What counts as a code?", a: "Every code saved in your account. Codes you download from the free makers without an account don't count." },
  { q: "Do I need a card for the free plan?", a: "No." },
  { q: "Does it renew by itself?", a: "Yes, monthly or yearly, until you cancel on the Plan page." },
  { q: "Can I change my plan later?", a: "Yes, on the Plan page. A bigger plan starts and is paid for straight away, and the old one stops. A smaller plan, or a switch between monthly and yearly, starts when the time you already paid for ends." },
  { q: "Can I make many codes from Excel?", a: `Yes, on Business and Agency. Fill in our Excel or CSV file with names and links, and you get a code for every row, up to ${MAX_BULK.toLocaleString("en-US")} at once.` },
  { q: "Can I get a refund?", a: "Normally no, so try the free plan first. The exceptions are in the [refund policy](/refund)." },
];

export default async function PricingPage() {
  const offer = offerOn();
  const faqs = offer
    ? [
        {
          q: `What happens to my price after ${OFFER.lastDay}?`,
          a: "It stays the same for as long as you stay on the plan. The normal prices are for people who join later. If you cancel or change plan after the offer, you pay the price shown at that time.",
        },
        ...FAQS,
      ]
    : FAQS;
  const [user, currency] = await Promise.all([getSessionUser(), billingCurrency()]);
  return (
    <SitePage>
      <JsonLd data={faqLd(faqs)} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="sign-type text-3xl sm:text-5xl">Prices</h1>
            <p className="mt-3 max-w-xl text-lg">{FREE} editable codes are free. Unlimited scans on every plan.</p>
          </div>
          <CurrencySwitcher currency={currency} options={availableCurrencies()} />
        </div>
        <PriceTable currency={currency} signedIn={Boolean(user)} offer={offer} />
        <div className="mt-16 max-w-3xl">
          <h2 className="sign-type mb-5 text-3xl">Questions</h2>
          <Faqs faqs={faqs} />
        </div>
      </div>
    </SitePage>
  );
}
