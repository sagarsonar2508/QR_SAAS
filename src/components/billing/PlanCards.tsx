"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

import { formatMoney, type Currency } from "@/lib/billing/tiers";

type TierInfo = {
  key: string;
  name: string;
  tagline: string;
  features: string[];
  // Minor units of the active currency.
  monthly: number;
  yearly: number;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

// Mirrors CheckoutSession in @/lib/billing/provider.
type CheckoutSession =
  | { kind: "razorpay"; subscriptionId: string; keyId: string }
  | { kind: "redirect"; url: string };

function loadRazorpayCheckout(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Razorpay checkout"));
    document.body.appendChild(s);
  });
}

export default function PlanCards({
  tiers,
  currency,
  currentPlan,
  configured,
  email,
  name,
  autoStart,
  autoPeriod,
}: {
  tiers: TierInfo[];
  currency: Currency;
  currentPlan: string;
  configured: boolean;
  email: string;
  name: string;
  /** Plan the visitor chose on the pricing page, to open checkout for on arrival. */
  autoStart?: string | null;
  autoPeriod?: "monthly" | "yearly";
}) {
  const router = useRouter();
  const [period, setPeriod] = useState<"monthly" | "yearly">(autoPeriod ?? "monthly");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  async function subscribe(tierKey: string) {
    setError(null);
    setBusy(tierKey);
    try {
      const res = await fetch("/api/billing/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: tierKey, period }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start checkout");

      const session = data.session as CheckoutSession;
      // Hosted checkout (PayPal): hand the browser over and let the return URL
      // bring them back. Keep `busy` set — the page is navigating away.
      if (session.kind === "redirect") {
        window.location.href = session.url;
        return;
      }

      await loadRazorpayCheckout();
      new window.Razorpay!({
        key: session.keyId,
        subscription_id: session.subscriptionId,
        name: "QRVeda",
        description: `${tierKey} plan (${period})`,
        prefill: { email, name },
        theme: { color: "#1f7556" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...resp, provider: "razorpay" }),
          });
          if (v.ok) {
            router.refresh();
          } else {
            const vd = await v.json().catch(() => ({}));
            setError(vd.error ?? "Payment verification failed — contact support.");
          }
        },
      }).open();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  // Someone who clicked "Get started" on the pricing page arrives here having
  // already chosen — open checkout for them instead of making them pick twice.
  // Guarded by a ref so a re-render can never open a second checkout.
  useEffect(() => {
    if (!autoStart || started.current) return;
    if (!configured || autoStart === currentPlan) return;
    if (!tiers.some((t) => t.key === autoStart)) return;
    started.current = true;
    subscribe(autoStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return (
    <div>
      <div role="group" aria-label="Billing" className="mb-6 inline-flex rounded-full bg-gray-100 p-1.5">
        {(["yearly", "monthly"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={`cursor-pointer rounded-full px-5 py-2.5 font-bold ${period === p ? "bg-white text-brand-800 shadow-soft" : "text-gray-600"}`}
          >
            {p === "yearly" ? "Pay yearly" : "Pay monthly"}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 text-red-800 px-4 py-3 font-semibold">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiers.map((t) => {
          const price = period === "monthly" ? t.monthly : t.yearly;
          const isCurrent = currentPlan === t.key;
          const isFree = t.key === "free";
          return (
            <div
              key={t.key}
              className={`card flex flex-col p-6 ${
                isCurrent ? "ring-2 ring-brand-500" : ""
              }`}
            >
              <p className="text-xl font-bold">{t.name}</p>
              <p className="text-gray-600">{t.tagline}</p>
              <p className="mt-3">
                <span className="sign-type text-3xl">
                  {formatMoney(price, currency)}
                </span>
                <span className="text-sm text-gray-500">
                  {isFree ? "" : period === "monthly" ? " a month" : " a year"}
                </span>
              </p>
              <ul className="mt-4 space-y-2 flex-1">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-brand-500 mt-1 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <span className="mt-6 rounded-full bg-brand-50 py-3 text-center font-bold text-brand-800">
                  Your plan now
                </span>
              ) : isFree ? null : (
                <button
                  onClick={() => subscribe(t.key)}
                  disabled={!configured || busy !== null}
                  title={
                    configured ? undefined : "Payments not configured yet (pilot mode)"
                  }
                  className="btn mt-6"
                >
                  {busy === t.key && <Loader2 className="w-4 h-4 animate-spin" />}
                  Choose {t.name}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
