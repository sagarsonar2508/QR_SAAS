import { Tag } from "lucide-react";
import { OFFER, TIERS, formatMoney, priceFor, type Currency, type Period, type Tier } from "@/lib/billing/tiers";

/** One plan's price, with the normal price crossed out while the offer runs. */
export function Price({ tier, currency, period, offer, className = "text-4xl" }: {
  tier: Tier; currency: Currency; period: Period; offer: boolean; className?: string;
}) {
  const now = priceFor(tier, currency, period, offer);
  const normal = TIERS[tier].prices[currency][period];
  return (
    <>
      {now < normal && (
        <span className="mb-1 flex items-center gap-2">
          <s className="text-lg text-gray-600">
            <span className="sr-only">Normally </span>
            {formatMoney(normal, currency)}
          </s>
          <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-sm font-bold text-brand-800">
            {Math.floor((1 - now / normal) * 100)}% off
          </span>
        </span>
      )}
      <span className={`sign-type ${className}`}>{formatMoney(now, currency)}</span>
      {tier !== "free" && <span className="text-gray-600"> a {period === "yearly" ? "year" : "month"}</span>}
    </>
  );
}

export function OfferNote() {
  return (
    <p className="mb-6 flex items-start gap-3 rounded-2xl bg-mint px-5 py-4 text-lg">
      <Tag aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
      <span>
        <strong>{OFFER.name}, until {OFFER.lastDay}.</strong> Join now and keep this price for as long as you stay on the plan.
      </span>
    </p>
  );
}

export function PeriodPicker({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    <div role="group" aria-label="Billing" className="mb-6 inline-flex rounded-full bg-gray-100 p-1.5">
      {(["yearly", "monthly"] as const).map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={p === period}
          onClick={() => onChange(p)}
          className={`cursor-pointer rounded-full px-5 py-2.5 font-bold ${p === period ? "bg-white text-brand-800 shadow-soft" : "text-gray-600 hover:text-ink"}`}
        >
          {p === "yearly" ? "Pay yearly" : "Pay monthly"}
        </button>
      ))}
    </div>
  );
}
