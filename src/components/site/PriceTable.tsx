"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { TIERS, formatMoney, yearlySaving, type Currency, type Period, type Tier } from "@/lib/billing/tiers";
import { planCtaHref } from "@/lib/next-path";

export default function PriceTable({ currency, signedIn }: { currency: Currency; signedIn: boolean }) {
  const [period, setPeriod] = useState<Period>("yearly");
  const tiers = Object.keys(TIERS) as Tier[];

  return (
    <div>
      <div role="group" aria-label="Billing" className="mb-6 inline-flex rounded-full bg-gray-100 p-1.5">
        {(["yearly", "monthly"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === period}
            onClick={() => setPeriod(p)}
            className={`rounded-full px-5 py-2.5 font-bold ${p === period ? "bg-white text-brand-800 shadow-soft" : "text-gray-600 hover:text-ink"}`}
          >
            {p === "yearly" ? "Pay yearly" : "Pay monthly"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((key) => {
          const t = TIERS[key];
          const price = t.prices[currency];
          const free = key === "free";
          return (
            <div key={key} className={`card flex flex-col p-6 ${key === "starter" ? "ring-2 ring-brand-500" : ""}`}>
              <h3 className="text-xl font-bold">{t.name}</h3>
              <p className="text-gray-600">{t.tagline}</p>
              <p className="mt-4">
                <span className="sign-type text-4xl">{formatMoney(price[period], currency)}</span>
                {!free && <span className="text-gray-600"> a {period === "yearly" ? "year" : "month"}</span>}
              </p>
              <p className="min-h-6 text-sm text-brand-700">
                {free
                  ? "No card needed"
                  : period === "yearly"
                    ? `${yearlySaving(key, currency)}% less than paying monthly`
                    : "Cancel any time"}
              </p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-brand-500" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={planCtaHref(key, signedIn, period)} className={`mt-6 ${key === "starter" ? "btn" : "btn-soft"}`}>
                {free ? "Start free" : `Get ${t.name}`}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
