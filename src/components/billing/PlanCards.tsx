"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { OfferNote, PeriodPicker, Price } from "@/components/site/Price";
import { TIERS, TIER_RANK, formatMoney, priceFor, yearlySaving, type Currency, type Period, type Tier } from "@/lib/billing/tiers";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

// Mirrors CheckoutSession in @/lib/billing/provider.
type CheckoutSession =
  | { kind: "razorpay"; subscriptionId: string; keyId: string }
  | { kind: "redirect"; url: string };

export type OwnPlan = {
  tier: Tier;
  period: Period;
  /** Still being charged for. False once cancelled. */
  renews: boolean;
  /** A payment failed, so there is no paid time left to wait for. */
  unpaid: boolean;
  /** "25 January 2027", when we know it. */
  paidUntil: string | null;
};

function loadRazorpayCheckout(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("The payment window didn't load. Check your internet and try again."));
    document.body.appendChild(s);
  });
}

export default function PlanCards({
  currency, offer, own, next, used, configured, email, name, autoStart, autoPeriod,
}: {
  currency: Currency;
  offer: boolean;
  own: OwnPlan | null;
  /** Already bought, starts later. */
  next: { tier: Tier; period: Period } | null;
  used: number;
  configured: boolean;
  email: string;
  name: string;
  /** Plan the visitor chose on the pricing page. */
  autoStart: Exclude<Tier, "free"> | null;
  autoPeriod: Period | null;
}) {
  const router = useRouter();
  const [period, setPeriod] = useState<Period>(autoPeriod ?? own?.period ?? "yearly");
  const [asking, setAsking] = useState<Exclude<Tier, "free"> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const panel = useRef<HTMLDivElement>(null);

  // Mirrors startFor() in lib/billing/change, which decides for real.
  const isOwn = (t: Tier, p: Period) =>
    next ? next.tier === t && next.period === p : !!own?.renews && own.tier === t && own.period === p;
  const startsNow = (t: Tier) => !own || own.unpaid || TIER_RANK[t] > TIER_RANK[own.tier];

  async function pay(tier: Exclude<Tier, "free">, p: Period) {
    setError(null);
    setBusy(tier);
    try {
      const res = await fetch("/api/billing/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, period: p }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The payment didn't start. Try again in a minute.");

      const session = data.session as CheckoutSession;
      if (session.kind === "redirect") {
        window.location.href = session.url;
        return;
      }

      await loadRazorpayCheckout();
      new window.Razorpay!({
        key: session.keyId,
        subscription_id: session.subscriptionId,
        name: "QRVeda",
        description: `${TIERS[tier].name} plan, paid ${p}`,
        prefill: { email, name },
        theme: { color: "#1f7556" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...resp, provider: "razorpay" }),
          }).catch(() => null);
          // The payment went through either way. If this call failed, the
          // provider tells our server itself within a minute.
          setAsking(null);
          router.replace(v?.ok ? "/billing?checkout=done" : "/billing?checkout=complete");
          router.refresh();
        },
      }).open();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(null);
  }

  /** Someone already paying sees what the change means before any payment. */
  function choose(tier: Exclude<Tier, "free">, p: Period = period) {
    setError(null);
    setPeriod(p);
    if (own) setAsking(tier);
    else pay(tier, p);
  }

  useEffect(() => {
    if (asking) panel.current?.scrollIntoView({ block: "center" });
  }, [asking]);

  // Someone who picked a plan on the pricing page arrives here having already
  // chosen. Guarded by a ref so a re-render can never open a second checkout.
  useEffect(() => {
    if (!autoStart || started.current || !configured) return;
    started.current = true;
    if (!isOwn(autoStart, period)) choose(autoStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  function label(key: Tier) {
    const t = TIERS[key].name;
    if (!own) return `Choose ${t}`;
    if (own.tier === key) return own.period === period ? `Keep ${t}` : `Switch to paying ${period}`;
    return TIER_RANK[key] > TIER_RANK[own.tier] ? `Upgrade to ${t}` : `Switch to ${t}`;
  }

  const saveTier = own && own.tier !== "free" && own.period === "monthly" && own.renews && !next ? own.tier : null;
  const ask = asking && own ? { t: TIERS[asking], price: formatMoney(priceFor(asking, currency, period, offer), currency), now: startsNow(asking) } : null;

  return (
    <div>
      {offer && <OfferNote />}

      {saveTier && !asking && (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="text-lg">
            <strong>Pay yearly and save {yearlySaving(saveTier, currency, offer)}%.</strong>{" "}
            {TIERS[saveTier].name} is {formatMoney(priceFor(saveTier, currency, "yearly", offer), currency)} for a whole year.
          </p>
          <button type="button" className="btn" disabled={busy !== null} onClick={() => choose(saveTier as Exclude<Tier, "free">, "yearly")}>
            Switch to yearly
          </button>
        </div>
      )}

      {ask && asking && own && (
        <div ref={panel} role="region" aria-label="Change plan" className="card mb-6 p-5 ring-2 ring-brand-500 sm:p-6">
          <h2 className="text-xl font-extrabold">
            {ask.t.name}, paid {period}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            {ask.now ? (
              <>
                <li>You pay <strong>{ask.price} today</strong> and it starts straight away.</li>
                {!own.unpaid && (
                  <li>
                    {TIERS[own.tier].name} stops today and won&apos;t charge you again. Days left on it aren&apos;t refunded.
                  </li>
                )}
              </>
            ) : (
              <>
                <li>
                  Your first payment of <strong>{ask.price}</strong> is {own.paidUntil ? <>on <strong>{own.paidUntil}</strong></> : "when the time you paid for ends"}.
                </li>
                {currency === "INR" && <li>Your bank may take a small amount today to check the payment, and give it back.</li>}
                <li>Until then you keep {TIERS[own.tier].name}. You never pay twice for the same days.</li>
              </>
            )}
            {used > ask.t.qrLimit && (
              <li>
                You have {used.toLocaleString("en-US")} codes and this plan holds {ask.t.qrLimit.toLocaleString("en-US")}. They all keep working, but you can&apos;t add more.
              </li>
            )}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn" disabled={busy !== null} onClick={() => pay(asking, period)}>
              {busy && <Loader2 className="h-5 w-5 animate-spin" />} {ask.now ? `Pay ${ask.price}` : "Confirm the change"}
            </button>
            <button type="button" className="btn-soft" disabled={busy !== null} onClick={() => setAsking(null)}>
              Go back
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">
          {error}
        </p>
      )}

      <PeriodPicker period={period} onChange={(p) => { setPeriod(p); setAsking(null); }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(TIERS) as Tier[]).map((key) => {
          const t = TIERS[key];
          const mine = key === "free" ? !own : isOwn(key, period);
          return (
            <div key={key} className={`card flex flex-col p-6 ${mine ? "ring-2 ring-brand-500" : ""}`}>
              <h2 className="text-xl font-bold">{t.name}</h2>
              <p className="text-gray-600 lg:min-h-13">{t.tagline}</p>
              <p className="mt-3"><Price tier={key} currency={currency} period={period} offer={offer} className="text-3xl" /></p>
              {key !== "free" && period === "yearly" && (
                <p className="text-sm text-brand-700">{yearlySaving(key, currency, offer)}% less than paying monthly</p>
              )}
              <ul className="mt-4 flex-1 space-y-2">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-500" /> {f}
                  </li>
                ))}
              </ul>
              {mine ? (
                <span className="mt-6 rounded-full bg-brand-50 py-3 text-center font-bold text-brand-800">
                  {next ? "Starts next" : "Your plan now"}
                </span>
              ) : key === "free" ? null : (
                <button
                  type="button"
                  onClick={() => choose(key)}
                  disabled={!configured || busy !== null}
                  className={`mt-6 px-3 ${own && TIER_RANK[key] < TIER_RANK[own.tier] ? "btn-soft" : "btn"}`}
                >
                  {busy === key && !asking && <Loader2 className="h-4 w-4 animate-spin" />}
                  {label(key)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
