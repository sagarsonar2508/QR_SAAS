export type Tier = "free" | "starter" | "business" | "agency";
export type Period = "monthly" | "yearly";

/** Billing currencies. Adding one here makes TypeScript demand a price for
 *  every tier below, so a half-filled currency can't ship.
 *
 *  TWO, deliberately. EUR/GBP/AUD/CAD were priced here but no configured
 *  provider could settle them, so visitors in those countries were quoted a
 *  fallback currency anyway. They are gone rather than left as dead prices:
 *  the PayPal account holds USD, and a subscription charged in a currency the
 *  account does not hold lands PENDING with
 *  `RECEIVING_PREFERENCE_MANDATES_MANUAL_ACTION` unless auto-convert is on —
 *  which is how every EUR sale on the sibling site silently failed. One foreign
 *  currency is also one pricing decision to get right instead of five. */
export type Currency = "INR" | "USD";

export const CURRENCIES: Currency[] = ["INR", "USD"];

/** Used for visitors we can't place, and for every country without its own
 *  entry in COUNTRY_CURRENCY (see ./currency). */
export const DEFAULT_CURRENCY: Currency = "USD";

/** Prices are in each currency's minor unit — paise, cents. Every currency we
 *  support today has 100 minor units; a zero-decimal one (JPY) would need
 *  formatMoney and the provider adapters revisited.
 *
 *  These are priced per market, NOT FX-converted: ₹149 and $5 are both "the
 *  entry plan", they are not the same amount of money. Set the non-INR numbers
 *  deliberately before going live — they're a pricing decision, not a lookup.
 *
 *  qrLimit is the number of QR codes a plan may hold. */
export const TIERS: Record<
  Tier,
  {
    name: string;
    tagline: string;
    qrLimit: number;
    /** Can make codes from an Excel or CSV list. */
    bulk: boolean;
    /** The normal prices. `offer` is charged instead while OFFER runs. */
    prices: Record<Currency, Record<Period, number>>;
    offer?: Record<Currency, Record<Period, number>>;
    features: string[];
  }
> = {
  free: {
    name: "Free",
    tagline: "For trying it out",
    qrLimit: 2,
    bulk: false,
    prices: {
      INR: { monthly: 0, yearly: 0 },
      USD: { monthly: 0, yearly: 0 },
    },
    features: ["2 editable QR codes", "Unlimited scans", "Scan reports", "PNG and SVG downloads"],
  },
  starter: {
    name: "Starter",
    tagline: "For one shop or side business",
    qrLimit: 10,
    bulk: false,
    prices: {
      INR: { monthly: 14900, yearly: 99900 },
      USD: { monthly: 500, yearly: 3900 },
    },
    offer: {
      INR: { monthly: 9900, yearly: 69900 },
      USD: { monthly: 400, yearly: 2900 },
    },
    features: [
      "10 editable QR codes",
      "Unlimited scans",
      "Scan reports by day, device and city",
      "No QRVeda line on your pages",
      "Email support, answered first",
    ],
  },
  business: {
    name: "Business",
    tagline: "For busy places and several branches",
    qrLimit: 50,
    bulk: true,
    prices: {
      INR: { monthly: 39900, yearly: 299900 },
      USD: { monthly: 1200, yearly: 9900 },
    },
    offer: {
      INR: { monthly: 24900, yearly: 199900 },
      USD: { monthly: 900, yearly: 6900 },
    },
    features: [
      "50 editable QR codes",
      "Make them all at once from an Excel or CSV list",
      "Everything in Starter",
    ],
  },
  agency: {
    name: "Agency",
    tagline: "For agencies and print shops",
    qrLimit: 1000,
    bulk: true,
    prices: {
      INR: { monthly: 149900, yearly: 1199900 },
      USD: { monthly: 3900, yearly: 34900 },
    },
    offer: {
      INR: { monthly: 99900, yearly: 799900 },
      USD: { monthly: 2900, yearly: 24900 },
    },
    features: [
      "1,000 editable QR codes",
      "A group for each client, with its own scan report",
      "Everything in Business",
    ],
  },
};

export const PAID_TIERS: Exclude<Tier, "free">[] = ["starter", "business", "agency"];

/** Ordering used to pick the best plan when a user has more than one live
 *  subscription (mid-upgrade, or a stale row not yet cancelled). */
export const TIER_RANK: Record<Tier, number> = {
  free: 0,
  starter: 1,
  business: 2,
  agency: 3,
};

export function isTier(value: string | undefined | null): value is Tier {
  return !!value && value in TIERS;
}

export function qrLimitFor(plan: string): number {
  return TIERS[(plan as Tier) in TIERS ? (plan as Tier) : "free"].qrLimit;
}

/** A real offer with a real end: the prices go back by themselves. Whoever
 *  subscribes during it keeps the price, because a subscription's amount is
 *  fixed at the payment provider when it is created.
 *
 *  `endsAt` is when 31 January is over everywhere in the world. */
export const OFFER = {
  name: "New Year offer",
  lastDay: "31 January",
  endsAt: Date.parse("2027-02-01T12:00:00Z"),
};

export function offerOn(now = Date.now()): boolean {
  return now < OFFER.endsAt;
}

/** What a plan costs right now. Pass `offer` where the answer must match what
 *  the server already showed. */
export function priceFor(tier: Tier, currency: Currency, period: Period, offer = offerOn()): number {
  const t = TIERS[tier];
  return ((offer && t.offer) || t.prices)[currency][period];
}

/** Whole-percent saving of a year paid upfront over twelve monthly payments. */
export function yearlySaving(tier: Tier, currency: Currency, offer = offerOn()): number {
  const monthly = priceFor(tier, currency, "monthly", offer);
  return monthly ? Math.floor((1 - priceFor(tier, currency, "yearly", offer) / (monthly * 12)) * 100) : 0;
}

const LOCALES: Record<Currency, string> = {
  INR: "en-IN",
  USD: "en-US",
};

/** Formats a minor-unit amount for display. Safe in client components — this
 *  module has no server-only imports. */
export function formatMoney(minorUnits: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(minorUnits / 100);
}
