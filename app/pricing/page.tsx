import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { availableCurrencies, billingCurrency } from "@/lib/billing";
import CurrencySwitcher from "@/components/billing/CurrencySwitcher";
import PriceTable from "@/components/site/PriceTable";
import { Faqs, JsonLd, SitePage, faqLd } from "@/components/site/parts";

export const metadata: Metadata = {
  title: "Pricing: 3 editable QR codes free, more from $5 a month",
  description:
    "QRVeda prices. 3 editable QR codes free with no time limit and unlimited scans. Codes keep working if you cancel. In India, plans start at ₹149 a month.",
  alternates: { canonical: "/pricing" },
};

const FAQS = [
  { q: "Do my codes stop if I cancel?", a: "No. Your plan runs to the end of the time you paid for, then your account becomes free. Every code keeps working and you can still change its link. You can't add codes above the free limit." },
  { q: "Is there a free trial?", a: "There is no trial and nothing to remember to cancel. The free plan has 3 editable codes for as long as you want." },
  { q: "What counts as a code?", a: "Every code saved in your account. Codes you download from the free makers without an account don't count." },
  { q: "Do I need a card for the free plan?", a: "No." },
  { q: "Does it renew by itself?", a: "Yes, monthly or yearly, until you cancel on the Billing page." },
  { q: "Can I get a refund?", a: "Normally no, so try the free plan first. The exceptions are in the [refund policy](/refund)." },
];

export default async function PricingPage() {
  const [user, currency] = await Promise.all([getSessionUser(), billingCurrency()]);
  return (
    <SitePage>
      <JsonLd data={faqLd(FAQS)} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="sign-type text-4xl sm:text-5xl">Prices</h1>
            <p className="mb-7 mt-3 max-w-xl text-lg">Three editable codes are free. Unlimited scans on every plan.</p>
          </div>
          <CurrencySwitcher currency={currency} options={availableCurrencies()} />
        </div>
        <PriceTable currency={currency} signedIn={Boolean(user)} />
        <div className="mt-16 max-w-3xl">
          <h2 className="sign-type mb-5 text-3xl">Questions</h2>
          <Faqs faqs={FAQS} />
        </div>
      </div>
    </SitePage>
  );
}
